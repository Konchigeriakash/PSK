import React, { useState, useContext, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import API from '@/services/api';
import { CartContext } from '@/context/CartContext';
import { AuthContext } from '@/context/AuthContext';
import { STORE_INFO, formatINR } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Label } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PixelCard } from '@/components/pixel/PixelCanvas';
import { PixelClickSpark } from '@/components/pixel/PixelClickSpark';

const Checkout = () => {
  const { cart, clearCartState } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [paymentMode, setPaymentMode] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const checkoutAttempt = useRef(null);
  const submitting = useRef(false);

  const whatsappStoreNumber = STORE_INFO.phoneRaw;

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!deliveryAddress.trim() || !phone.trim()) {
      setErrorMsg('Please fill in both the delivery address and contact phone.');
      return;
    }

    if (submitting.current) return;
    const details = { deliveryAddress, phone, paymentMode };
    const fingerprint = JSON.stringify(details);
    if (checkoutAttempt.current?.fingerprint !== fingerprint) {
      checkoutAttempt.current = { fingerprint, key: crypto.randomUUID() };
    }
    submitting.current = true;
    setLoading(true);
    try {
      const response = await API.post('/api/orders', details, {
        headers: { 'Idempotency-Key': checkoutAttempt.current.key },
      });
      checkoutAttempt.current = null;
      setPlacedOrder(response.data);
      clearCartState();
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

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

    return `https://wa.me/${whatsappStoreNumber}?text=${encodeURIComponent(messageText)}`;
  };

  const handleWhatsAppRedirect = async (order) => {
    try {
      await API.put(`/api/orders/${order.id}/whatsapp`);
      setPlacedOrder((prev) => (prev ? { ...prev, whatsappSent: true } : null));
    } catch (error) {
      console.error('Error marking WhatsApp sent:', error);
    }
    window.open(getWhatsAppLink(order), '_blank');
  };

  if (placedOrder) {
    return (
      <div className="psk-container py-14 md:py-20">
        <PixelCard className="mx-auto max-w-xl p-8 sm:p-10 text-center psk-pixel-border" gap={8} speed={35}>
          <div className="space-y-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-success/30 bg-success-muted text-status-success">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div className="space-y-2">
              <span className="inline-block rounded-full border border-border bg-muted px-3 py-1 font-code text-xs font-medium text-primary">
                ORDER ID #{placedOrder.id}
              </span>
              <h1 className="font-heading text-3xl font-normal text-primary">
                Order Placed Successfully
              </h1>
              <p className="text-sm sm:text-base text-secondary">
                Your order of{' '}
                <strong className="font-code text-primary">{formatINR(placedOrder.totalAmount)}</strong>{' '}
                has been registered in our mill ledger.
              </p>
            </div>

            <div className="rounded-xl border border-[#1f7a44]/30 bg-[#1f7a44]/10 p-5 space-y-4 text-left">
              <p className="text-sm leading-relaxed text-primary">
                <strong>Next Step:</strong> Send your pre-filled order summary to our Adur WhatsApp desk to confirm delivery timing.
              </p>

              <PixelClickSpark sparkColor="#25d366" className="w-full">
                <Button
                  variant="whatsapp"
                  size="lg"
                  onClick={() => handleWhatsAppRedirect(placedOrder)}
                  className="w-full"
                >
                  <MessageCircle className="h-4 w-4" />
                  Order on WhatsApp
                </Button>
              </PixelClickSpark>

              {placedOrder.whatsappSent && (
                <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-status-success">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Order summary sent to WhatsApp
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Button variant="outline" asChild>
                <Link to="/orders">View Order History</Link>
              </Button>
              <Button variant="default" asChild>
                <Link to="/">Back to Shop</Link>
              </Button>
            </div>
          </div>
        </PixelCard>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="psk-container py-20 text-center space-y-4">
        <h1 className="font-heading text-3xl text-primary">Your Cart is Empty</h1>
        <p className="text-secondary">Add some cold-pressed oils before checking out.</p>
        <Button variant="amber" asChild>
          <Link to="/">Go to Shop</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="psk-container py-10 md:py-16 space-y-8">
      <div className="space-y-1 border-b border-border pb-6">
        <p className="font-code text-xs uppercase tracking-wider text-accent">STEP 01 · SHIPPING & PAYMENT</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-normal text-primary">
          Checkout Details
        </h1>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-error/30 bg-error-muted px-4 py-3 text-sm font-medium text-status-error"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Shipping & Contact Details</CardTitle>
            <CardDescription>
              Used for Adur mill dispatch and WhatsApp order coordination.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitOrder} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="phone">Contact Phone Number (WhatsApp / Delivery)</Label>
                <Input
                  type="text"
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 919663136842"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Full Delivery Address (with Landmark)</Label>
                <Textarea
                  id="address"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter your complete home or work address for delivery"
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentMode">Payment Mode</Label>
                <Select value={paymentMode} onValueChange={setPaymentMode}>
                  <SelectTrigger id="paymentMode">
                    <SelectValue placeholder="Select payment mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="COD">Cash on Delivery (COD)</SelectItem>
                    <SelectItem value="RAZORPAY">Pay via Razorpay (Online)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <PixelClickSpark className="w-full">
                <Button type="submit" variant="amber" size="lg" disabled={loading} className="w-full">
                  {loading ? 'Processing Order...' : 'Confirm and Place Order'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </PixelClickSpark>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 lg:sticky lg:top-24 psk-pixel-border">
          <CardHeader>
            <CardTitle>Items Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="divide-y divide-border">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-3 text-sm gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-primary truncate">{item.productName}</p>
                    <p className="text-xs text-secondary">
                      {item.productUnit} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-code font-medium tabular-nums text-primary">
                    {formatINR(item.productPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-4 flex items-baseline justify-between">
              <span className="font-semibold text-primary">Total Payable</span>
              <span className="font-heading text-2xl font-semibold text-primary tabular-nums">
                {formatINR(cart.totalAmount)}
              </span>
            </div>

            <div className="rounded-lg border border-border bg-muted/60 p-3 flex items-center gap-2.5 text-xs text-secondary">
              <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
              <span>
                Selected mode: <strong className="text-primary">{paymentMode === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online'}</strong>
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Checkout;
