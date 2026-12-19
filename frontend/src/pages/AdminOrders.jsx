import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import API from '@/services/api';
import { ORDER_STATUS_META, formatINR, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/input';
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

const ORDER_STATUSES = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const NEXT_STATUSES = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [message, setMessage] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/admin/orders');
      setOrders(response.data || []);
    } catch (error) {
      console.error('Error fetching admin orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await API.patch(`/api/admin/orders/${orderId}/status`, { status: newStatus });
      setMessage({ type: 'success', text: `Order #${orderId} status updated to ${newStatus}.` });
      fetchOrders();
      setTimeout(() => setMessage(null), 3200);
    } catch (error) {
      console.error('Error changing order status:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update order status.' });
      setTimeout(() => setMessage(null), 3200);
    }
  };

  const filteredOrders =
    filterStatus === 'ALL' ? orders : orders.filter((o) => o.status === filterStatus);

  if (loading && orders.length === 0) {
    return (
      <div className="psk-container py-12 space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="psk-container py-10 md:py-16 space-y-8">
      <div className="space-y-1 border-b border-border pb-6">
        <p className="font-code text-xs uppercase tracking-wider text-accent">ORDER FULFILLMENT</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-normal text-primary">
          Manage Customer Orders
        </h1>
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

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {['ALL', ...ORDER_STATUSES].map((status) => {
          const count =
            status === 'ALL' ? orders.length : orders.filter((o) => o.status === status).length;
          const isSelected = filterStatus === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={cn(
                'relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                isSelected
                  ? 'text-on-accent'
                  : 'border border-border bg-surface text-secondary hover:text-primary'
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId="admin-order-filter-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-accent-bg"
                />
              )}
              <span className="relative z-10 font-code">
                {status === 'ALL' ? 'ALL' : status} ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders Table */}
      {filteredOrders.length === 0 ? (
        <Card className="p-12 text-center text-secondary">
          No orders found under this status filter.
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-code font-semibold">#{order.id}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-primary">{order.customerName}</p>
                      <p className="text-xs text-secondary">{order.customerEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell className="font-code text-xs">{order.phone}</TableCell>
                  <TableCell className="text-secondary text-xs">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="font-code font-semibold tabular-nums">
                    {formatINR(order.totalAmount)}
                  </TableCell>
                  <TableCell>
                    {order.whatsappSent ? (
                      <Badge variant="success">Sent</Badge>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-secondary">
                        <Clock className="h-3.5 w-3.5" />
                        Unsent
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="min-w-[150px]">
                    <Select
                      value={order.status}
                      onValueChange={(val) => handleStatusChange(order.id, val)}
                    >
                      <SelectTrigger className="h-8 text-xs font-code">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[order.status, ...(NEXT_STATUSES[order.status] || [])].map((s) => (
                          <SelectItem key={s} value={s} className="font-code text-xs">
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent>
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle>Order #{selectedOrder.id}</DialogTitle>
                <DialogDescription>
                  {selectedOrder.customerName} ({selectedOrder.customerEmail}) ·{' '}
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <div className="rounded-lg border border-border bg-body p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-secondary">Status</span>
                    <Badge variant="amber">
                      {ORDER_STATUS_META[selectedOrder.status]?.label || selectedOrder.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary">Contact Phone</span>
                    <span className="font-code text-primary">{selectedOrder.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary">Payment Mode</span>
                    <span className="font-medium text-primary">
                      {selectedOrder.paymentMode === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online'}
                    </span>
                  </div>
                  <div className="pt-1 border-t border-border">
                    <span className="text-secondary block mb-1">Shipping Address</span>
                    <p className="text-primary">{selectedOrder.deliveryAddress}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-code text-xs uppercase tracking-wider text-secondary">
                    Line Items
                  </h4>
                  <div className="divide-y divide-border rounded-lg border border-border px-4">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between py-2.5">
                        <span>
                          {item.productName} ({item.productUnit}) × {item.quantity}
                        </span>
                        <span className="font-code font-medium tabular-nums">
                          {formatINR(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-baseline justify-between border-t border-border pt-3">
                  <span className="font-semibold text-primary">Total Amount</span>
                  <span className="font-heading text-2xl font-semibold text-primary tabular-nums">
                    {formatINR(selectedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedOrder(null)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOrders;
