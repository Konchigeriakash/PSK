import React, { useContext, useState } from 'react';
import { ProductVisual } from '@/components/story/ProductVisual';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Minus, Plus, Trash2, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { CartContext } from '@/context/CartContext';
import { formatINR } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/input';
import { PixelClickSpark } from '@/components/pixel/PixelClickSpark';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, loading } = useContext(CartContext);
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');

  const handleQtyChange = async (itemId, currentQty, newQty, maxStock) => {
    if (newQty <= 0) {
      await removeFromCart(itemId);
      return;
    }
    if (newQty > maxStock) {
      setErrorMsg(`Cannot set quantity. Only ${maxStock} items left in stock.`);
      setTimeout(() => setErrorMsg(''), 3200);
      return;
    }
    await updateQuantity(itemId, newQty);
  };

  const handleCheckout = () => {
    const outOfStock = cart.items.some((item) => item.quantity > item.stockQuantity);
    if (outOfStock) {
      setErrorMsg('Some items in your cart exceed available stock. Please adjust quantities.');
      return;
    }
    navigate('/checkout');
  };

  if (loading && cart.items.length === 0) {
    return (
      <div className="psk-container py-12 space-y-6">
        <Skeleton className="h-9 w-56" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
          <Skeleton className="lg:col-span-4 h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  const totalItems = cart.items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="psk-container py-10 md:py-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <p className="font-code text-xs uppercase tracking-wider text-accent">ORDER BAG</p>
          <h1 className="font-heading text-3xl sm:text-4xl font-normal text-primary">
            Your Shopping Cart
          </h1>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </Link>
      </div>

      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            role="alert"
            className="flex items-center gap-2.5 rounded-lg border border-error/30 bg-error-muted px-4 py-3 text-sm font-medium text-status-error"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {cart.items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-14 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-muted text-secondary">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h2 className="font-heading text-2xl font-normal text-primary">Your cart is empty</h2>
            <p className="text-sm text-secondary max-w-md mx-auto">
              Add groundnut, coconut, sesame, or mustard cold-pressed oils from our catalog.
            </p>
          </div>
          <Button variant="amber" size="lg" asChild>
            <Link to="/">Browse Cold-Pressed Oils</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {cart.items.map((item) => (
                <motion.div
                  layout
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -24, transition: { duration: 0.18 } }}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-border bg-surface p-4 shadow-xs"
                >
                  <ProductVisual
                  category={item.category}
                    src={item.productImageUrl}
                    alt={item.productName}
                    className="h-24 w-24 shrink-0 rounded-lg object-cover border border-border"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <Badge variant="secondary" className="font-code text-[11px]">
                      {item.category}
                    </Badge>
                    <Link
                      to={`/products/${item.productId}`}
                      className="block font-heading text-lg font-medium text-primary hover:text-accent transition-colors truncate"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-sm text-secondary tabular-nums">
                      {formatINR(item.productPrice)} / {item.productUnit}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0">
                    <div className="inline-flex items-center rounded-lg border border-border bg-body">
                      <button
                        type="button"
                        onClick={() =>
                          handleQtyChange(item.id, item.quantity, item.quantity - 1, item.stockQuantity)
                        }
                        aria-label="Decrease quantity"
                        className="flex h-9 w-9 items-center justify-center text-secondary hover:text-primary cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center font-code text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleQtyChange(item.id, item.quantity, item.quantity + 1, item.stockQuantity)
                        }
                        aria-label="Increase quantity"
                        className="flex h-9 w-9 items-center justify-center text-secondary hover:text-primary cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[92px]">
                      <p className="font-heading text-lg font-semibold text-primary tabular-nums">
                        {formatINR(item.productPrice * item.quantity)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.productName}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md text-secondary hover:bg-error-muted hover:text-status-error transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary Card */}
          <Card className="lg:col-span-4 lg:sticky lg:top-24 psk-pixel-border">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-secondary">
                  <span>Items Count</span>
                  <span className="font-code font-medium text-primary tabular-nums">{totalItems}</span>
                </div>
                <div className="flex justify-between text-secondary">
                  <span>Subtotal</span>
                  <span className="font-code font-medium text-primary tabular-nums">
                    {formatINR(cart.totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-secondary">
                  <span>Delivery Charge</span>
                  <span className="font-medium text-status-success">FREE</span>
                </div>
              </div>

              <div className="border-t border-border pt-4 flex items-baseline justify-between">
                <span className="text-base font-semibold text-primary">Grand Total</span>
                <span className="font-heading text-2xl font-semibold text-primary tabular-nums">
                  {formatINR(cart.totalAmount)}
                </span>
              </div>

              <PixelClickSpark className="w-full">
                <Button variant="amber" size="lg" onClick={handleCheckout} className="w-full">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </PixelClickSpark>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Cart;
