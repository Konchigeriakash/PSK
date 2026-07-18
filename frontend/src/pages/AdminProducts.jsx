import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API, { getApiErrorMessage } from '../services/api';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  
  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editProductId, setEditProductId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [unit, setUnit] = useState('1L');
  const [stockQuantity, setStockQuantity] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('GROUNDNUT');

  const categories = [
    { value: 'GROUNDNUT', label: 'Groundnut Oil' },
    { value: 'COCONUT', label: 'Coconut Oil' },
    { value: 'SESAME', label: 'Sesame Oil' },
    { value: 'MUSTARD', label: 'Mustard Oil' },
    { value: 'SUNFLOWER', label: 'Sunflower Oil' },
    { value: 'OTHER', label: 'Other Oils' }
  ];

  const location = useLocation();
  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/products', { params: { page: 0, size: 50 } });
      setProducts(response.data.content);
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
        const prod = products.find(p => p.id === Number(editId));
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
      isActive: true
    };

    try {
      if (editProductId) {
        await API.put(`/api/admin/products/${editProductId}`, productPayload);
        setMessage({ type: 'success', text: 'Product updated successfully' });
      } else {
        await API.post('/api/admin/products', productPayload);
        setMessage({ type: 'success', text: 'Product created successfully' });
      }
      setIsFormOpen(false);
      fetchProducts();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving product:', error);
      setMessage({ type: 'error', text: getApiErrorMessage(error, 'Error saving product.') });
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to deactivate this product? (It will be hidden from the catalog)')) {
      return;
    }

    try {
      await API.delete(`/api/admin/products/${id}`);
      setMessage({ type: 'success', text: 'Product deactivated successfully' });
      fetchProducts();
      setTimeout(() => setMessage(''), 3000);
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
      setMessage({ type: 'success', text: 'Stock level updated' });
      setTimeout(() => setMessage(''), 2000);
    } catch (error) {
      console.error('Error updating stock:', error);
      setMessage({ type: 'error', text: 'Failed to update stock.' });
    }
  };

  if (loading && products.length === 0) {
    return <div className="admin-loading">Loading oil catalog...</div>;
  }

  return (
    <div className="admin-products-container">
      <div className="admin-header-row">
        <h2>Manage Oil Products</h2>
        <button onClick={handleOpenAddForm} className="btn-add-product">
          ➕ Add New Oil
        </button>
      </div>

      {message && (
        <div className={`notification ${message.type === 'success' ? 'notif-success' : 'notif-error'}`}>
          {message.text}
        </div>
      )}

      {products.length === 0 ? (
        <p>No products in inventory yet.</p>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Thumbnail</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price / Unit</th>
                <th>Stock Quantity</th>
                <th>Quick Restock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod) => (
                <tr key={prod.id}>
                  <td>{prod.id}</td>
                  <td>
                    <img src={prod.imageUrl} alt={prod.name} className="admin-thumb" />
                  </td>
                  <td>
                    <div>
                      <strong>{prod.name}</strong>
                      <div className="text-muted" style={{ fontSize: '0.85rem' }}>Unit: {prod.unit}</div>
                    </div>
                  </td>
                  <td>{prod.category}</td>
                  <td>₹{prod.pricePerUnit.toFixed(2)}</td>
                  <td>
                    <span className={prod.stockQuantity < 10 ? 'text-danger fw-bold' : ''}>
                      {prod.stockQuantity} Units
                    </span>
                  </td>
                  <td>
                    <div className="quick-stock-actions">
                      <button 
                        onClick={() => handleDirectStockUpdate(prod.id, prod.stockQuantity - 5)} 
                        disabled={prod.stockQuantity < 5}
                        className="btn-stock-min"
                      >
                        -5
                      </button>
                      <button 
                        onClick={() => handleDirectStockUpdate(prod.id, prod.stockQuantity + 10)}
                        className="btn-stock-plus"
                      >
                        +10
                      </button>
                    </div>
                  </td>
                  <td className="actions-cell">
                    <button onClick={() => handleOpenEditForm(prod)} className="btn-edit">
                      ✏️ Edit
                    </button>
                    <button onClick={() => handleDeleteProduct(prod.id)} className="btn-delete">
                      Deactivate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isFormOpen && (
        <div className="modal-overlay" onClick={() => setIsFormOpen(false)}>
          <div className="product-form-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editProductId ? 'Edit Oil Product' : 'Add New Oil Product'}</h3>
              <button className="close-btn" onClick={() => setIsFormOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleFormSubmit} className="modal-form">
              <div className="form-group">
                <label>Product Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Wood-Pressed Groundnut Oil"
                  required
                />
              </div>

              <div className="form-group-row">
                <div className="form-group">
                  <label>Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label>Unit (e.g. 1L, 500ml, 5L can)</label>
                  <input 
                    type="text" 
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. 1L"
                    required
                  />
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group">
                  <label>Price Per Unit (₹)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={pricePerUnit}
                    onChange={(e) => setPricePerUnit(e.target.value)}
                    placeholder="280.00"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Stock Quantity</label>
                  <input 
                    type="number" 
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    placeholder="50"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input 
                  type="url" 
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details about extraction process, seeds used, and cooking benefits..."
                  rows="4"
                  required
                />
              </div>

              <div className="modal-footer">
                <button type="submit" className="btn-submit-form">
                  {editProductId ? 'Save Changes' : 'Create Product'}
                </button>
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn-cancel-form">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
