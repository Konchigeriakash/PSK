import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Pencil, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Badge as AstryxBadge } from '@astryxdesign/core/Badge';
import API, { getApiErrorMessage } from '@/services/api';
import { OIL_CATEGORIES, formatINR, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Label, Skeleton } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

const HistoryDialog = ({ product, onClose }) => {
  const [page, setPage] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let current = true;
    API.get(`/api/admin/products/${product.id}/inventory`, { params: { page, size: 10 } })
      .then(({ data }) => { if (current) setResult({ page, data }); })
      .catch(() => { if (current) setResult({ page, error: true }); });
    return () => { current = false; };
  }, [product.id, page]);

  const data = result?.page === page ? result.data : null;
  const error = result?.page === page && result.error;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Inventory history</DialogTitle>
          <DialogDescription>{product.name}</DialogDescription>
        </DialogHeader>
        {error ? <p>Unable to load inventory history.</p> : !data ? <p>Loading history…</p> : (
          <>
            <div className="max-h-[50vh] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Reason</TableHead><TableHead>Stock</TableHead><TableHead>Order</TableHead><TableHead>Time</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {data.content.map((movement) => (
                    <TableRow key={movement.id}>
                      <TableCell>{movement.reason.replaceAll('_', ' ')}</TableCell>
                      <TableCell>{movement.stockBefore} → {movement.stockAfter}</TableCell>
                      <TableCell>{movement.orderId ? `#${movement.orderId}` : '—'}</TableCell>
                      <TableCell>{new Date(`${movement.createdAt}Z`).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {data.content.length === 0 && <p>No inventory movements recorded.</p>}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={data.last} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [historyProduct, setHistoryProduct] = useState(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editProductId, setEditProductId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [unit, setUnit] = useState('1L');
  const [stockQuantity, setStockQuantity] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('GROUNDNUT');

  const location = useLocation();
  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/products', { params: { page: 0, size: 50 } });
      setProducts(response.data.content || []);
    } catch (error) {
      console.error('Error fetching admin products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      const params = new URLSearchParams(location.search);
      const editId = params.get('edit');
      if (editId) {
        const prod = products.find((p) => p.id === Number(editId));
        if (prod) {
          handleOpenEditForm(prod);
          navigate('/admin/products', { replace: true });
        }
      }
    }
  }, [location, products]);

  const handleOpenAddForm = () => {
    setEditProductId(null);
    setName('');
    setDescription('');
    setPricePerUnit('');
    setUnit('1L');
    setStockQuantity('');
    setImageUrl('');
    setCategory('GROUNDNUT');
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (prod) => {
    setEditProductId(prod.id);
    setName(prod.name);
    setDescription(prod.description);
    setPricePerUnit(prod.pricePerUnit);
    setUnit(prod.unit);
    setStockQuantity(prod.stockQuantity);
    setImageUrl(prod.imageUrl);
    setCategory(prod.category);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const productPayload = {
      name,
      description,
      pricePerUnit: Number(pricePerUnit),
      unit,
      stockQuantity: Number(stockQuantity),
      imageUrl,
      category,
      isActive: true,
    };

    try {
      if (editProductId) {
        await API.put(`/api/admin/products/${editProductId}`, productPayload);
        setMessage({ type: 'success', text: 'Product updated successfully.' });
      } else {
        await API.post('/api/admin/products', productPayload);
        setMessage({ type: 'success', text: 'Product created successfully.' });
      }
      setIsFormOpen(false);
      fetchProducts();
      setTimeout(() => setMessage(null), 3200);
    } catch (error) {
      console.error('Error saving product:', error);
      setMessage({ type: 'error', text: getApiErrorMessage(error, 'Error saving product.') });
    }
  };

  const handleDeleteProduct = async (id) => {
    if (
      !window.confirm(
        'Are you sure you want to deactivate this product? (It will be hidden from the catalog)'
      )
    ) {
      return;
    }

    try {
      await API.delete(`/api/admin/products/${id}`);
      setMessage({ type: 'success', text: 'Product deactivated successfully.' });
      fetchProducts();
      setTimeout(() => setMessage(null), 3200);
    } catch (error) {
      console.error('Error deactivating product:', error);
      setMessage({ type: 'error', text: 'Failed to deactivate product.' });
    }
  };

  const handleDirectStockUpdate = async (id, newStock) => {
    if (newStock < 0) return;
    try {
      await API.patch(`/api/admin/products/${id}/stock`, { stockQuantity: newStock });
      fetchProducts();
      setMessage({ type: 'success', text: 'Stock level updated.' });
      setTimeout(() => setMessage(null), 2200);
    } catch (error) {
      console.error('Error updating stock:', error);
      setMessage({ type: 'error', text: 'Failed to update stock.' });
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="psk-container py-12 space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="psk-container py-10 md:py-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <p className="font-code text-xs uppercase tracking-wider text-accent">CATALOG INVENTORY</p>
          <h1 className="font-heading text-3xl sm:text-4xl font-normal text-primary">
            Manage Oil Products
          </h1>
        </div>
        <Button variant="amber" onClick={handleOpenAddForm}>
          <Plus className="h-4 w-4" />
          Add New Oil
        </Button>
      </div>

      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={cn(
              'flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium',
              message.type === 'success'
                ? 'border-success/30 bg-success-muted text-status-success'
                : 'border-error/30 bg-error-muted text-status-error'
            )}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {products.length === 0 ? (
        <Card className="p-12 text-center text-secondary">No products in inventory yet.</Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price / Unit</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Quick Restock</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((prod) => (
                <TableRow key={prod.id}>
                  <TableCell className="font-code text-xs text-secondary">#{prod.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="h-12 w-12 rounded-lg object-cover border border-border shrink-0"
                      />
                      <div>
                        <p className="font-medium text-primary">{prod.name}</p>
                        <p className="font-code text-xs text-secondary">Unit: {prod.unit}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <AstryxBadge variant="neutral" label={prod.category} />
                  </TableCell>
                  <TableCell className="font-code font-medium tabular-nums">
                    {formatINR(prod.pricePerUnit)}
                  </TableCell>
                  <TableCell>
                    <AstryxBadge
                      variant={prod.stockQuantity < 10 ? 'error' : 'success'}
                      label={`${prod.stockQuantity} units`}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={prod.stockQuantity < 5}
                        onClick={() => handleDirectStockUpdate(prod.id, prod.stockQuantity - 5)}
                      >
                        -5
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleDirectStockUpdate(prod.id, prod.stockQuantity + 10)}
                      >
                        +10
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => setHistoryProduct(prod)}>History</Button>
                      <Button variant="outline" size="sm" onClick={() => handleOpenEditForm(prod)}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteProduct(prod.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Deactivate
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {historyProduct && <HistoryDialog product={historyProduct} onClose={() => setHistoryProduct(null)} />}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editProductId ? 'Edit Oil Product' : 'Add New Oil Product'}</DialogTitle>
            <DialogDescription>
              Changes reflect immediately across the public storefront catalog.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="prod-name">Product Name</Label>
              <Input
                id="prod-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Wood-Pressed Groundnut Oil (1 Litre)"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OIL_CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-unit">Unit (e.g. 1L, 500ml, 5L can)</Label>
                <Input
                  id="prod-unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="1L"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prod-price">Price Per Unit (₹)</Label>
                <Input
                  id="prod-price"
                  type="number"
                  step="0.01"
                  value={pricePerUnit}
                  onChange={(e) => setPricePerUnit(e.target.value)}
                  placeholder="280.00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-stock">Stock Quantity</Label>
                <Input
                  id="prod-stock"
                  type="number"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  placeholder="50"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prod-img">Image URL</Label>
              <Input
                id="prod-img"
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prod-desc">Description</Label>
              <Textarea
                id="prod-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Details about extraction process, seeds used, and cooking benefits..."
                rows={4}
                required
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="amber">
                {editProductId ? 'Save Changes' : 'Create Product'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminProducts;
