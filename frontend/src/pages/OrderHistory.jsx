import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, MessageCircle, Eye, CheckCircle2, Clock } from 'lucide-react';
import API from '@/services/api';
import { ORDER_STATUS_META, STORE_INFO, formatINR } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/input';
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

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      const response = await API.get('/api/orders/my');
      setOrders(response.data || []);
    } catch (error) {
      console.error('Error fetching order history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getWhatsAppLink = (order) => {
    const itemsText = order.items
      .map(
        (item) =>
          `- ${item.productName} (${item.productUnit}) x ${item.quantity} (₹${item.subtotal.toFixed(2)})`
      )
      .join('\n');

    const messageText = `Hello Parvati Shankar Oils, I would like to place an order.

*Order Summary:*
Order ID: #${order.id}
Date: ${new Date(order.createdAt).toLocaleDateString()}

*Items:*
${itemsText}

*Total Amount:* ₹${order.totalAmount.toFixed(2)}
*Payment Mode:* ${order.paymentMode === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online'}

*Delivery Address:*
${order.deliveryAddress}

*Customer Contact:*
${order.phone}

Thank you!`;

    return `https://wa.me/${STORE_INFO.phoneRaw}?text=${encodeURIComponent(messageText)}`;
  };

  const handleWhatsAppRedirect = async (order) => {
    try {
      await API.put(`/api/orders/${order.id}/whatsapp`);
      fetchOrders();
    } catch (error) {
      console.error('Error marking WhatsApp sent:', error);
    }
    window.open(getWhatsAppLink(order), '_blank');
  };

  if (loading) {
    return (
      <div className="psk-container py-12 space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="psk-container py-10 md:py-16 space-y-8">
      <div className="space-y-1 border-b border-border pb-6">
        <p className="font-code text-xs uppercase tracking-wider text-accent">CUSTOMER ORDERS</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-normal text-primary">
          Your Order History
        </h1>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-14 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-muted text-secondary">
            <Package className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h2 className="font-heading text-2xl font-normal text-primary">No orders yet</h2>
            <p className="text-sm text-secondary">
              Your placed orders and WhatsApp confirmation receipts will appear here.
            </p>
          </div>
          <Button variant="amber" asChild>
            <Link to="/">Browse Cold-Pressed Oils</Link>
          </Button>
        </div>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status] || { label: order.status, badgeVariant: 'secondary' };
                const badgeVariant =
                  statusMeta.badgeVariant === 'orange' || statusMeta.badgeVariant === 'teal'
                    ? 'amber'
                    : statusMeta.badgeVariant === 'error'
                      ? 'destructive'
                      : statusMeta.badgeVariant;

                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-code font-semibold">#{order.id}</TableCell>
                    <TableCell className="text-secondary">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-code font-medium tabular-nums">
                      {formatINR(order.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{order.paymentMode}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={badgeVariant}>{statusMeta.label}</Badge>
                    </TableCell>
                    <TableCell>
                      {order.whatsappSent ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-status-success">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Sent
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-secondary">
                          <Clock className="h-3.5 w-3.5" />
                          Pending
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Button>
                        <Button
                          variant="whatsapp"
                          size="sm"
                          onClick={() => handleWhatsAppRedirect(order)}
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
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
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <div className="rounded-lg border border-border bg-body p-4 space-y-2">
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
                    Order Items
                  </h4>
                  <div className="divide-y divide-border rounded-lg border border-border px-4">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between py-2.5">
                        <span className="text-primary">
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
                  <span className="font-semibold text-primary">Grand Total</span>
                  <span className="font-heading text-2xl font-semibold text-primary tabular-nums">
                    {formatINR(selectedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedOrder(null)}>
                  Close
                </Button>
                <Button variant="whatsapp" onClick={() => handleWhatsAppRedirect(selectedOrder)}>
                  <MessageCircle className="h-4 w-4" />
                  Send to WhatsApp
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrderHistory;
