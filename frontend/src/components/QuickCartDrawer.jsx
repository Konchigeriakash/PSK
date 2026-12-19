import React, { useContext } from 'react';
import { ProductVisual } from '@/components/story/ProductVisual';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { AuthContext } from '@/context/AuthContext';
import { CartContext } from '@/context/CartContext';
import { formatINR } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { PixelClickSpark } from '@/components/pixel/PixelClickSpark';

export function QuickCartDrawer({ open, onOpenChange }) {
  const { cart, loading, errorMessage, fetchCart, updateQuantity, removeFromCart, getCartCount } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const count = getCartCount();

  const handleCheckout = () => {
    onOpenChange(false);
    navigate('/checkout');
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col p-0">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 font-heading">
            <ShoppingBag className="h-5 w-5 text-accent" />
            Shopping Cart
            <span className="ml-1 rounded-full bg-muted px-2 py-0.5 font-code text-xs text-primary">
              {count}
            </span>
          </SheetTitle>
          <SheetDescription>
            Review your cold-pressed oils before WhatsApp & delivery checkout.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {errorMessage && <div role="alert" className="mb-4 rounded-lg border border-error/30 p-3 text-sm text-status-error">{errorMessage} <button type="button" onClick={fetchCart} className="underline">Retry</button></div>}
          {loading ? <p role="status">Loading your cart…</p> : cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-muted text-secondary">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="font-heading text-lg font-medium text-primary">Your cart is empty</p>
                <p className="text-sm text-secondary max-w-[240px]">
                  {user ? "Select any wood-pressed oil from the catalog to start an order." : "Log in to save oils and view your cart."}
                </p>
              </div>
              <Button variant="outline" onClick={() => onOpenChange(false)} asChild>
                <Link to={user ? "/#shop" : "/login"}>{user ? "Browse Catalog" : "Log in"}</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {cart.items.map((item) => (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 24, transition: { duration: 0.18 } }}
                    className="flex gap-3.5 rounded-xl border border-border bg-body p-3"
                  >
                    <ProductVisual
                  category={item.category}
                      src={item.productImageUrl}
                      alt={item.productName}
                      className="h-16 w-16 shrink-0 rounded-lg object-cover border border-border"
                    />
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/products/${item.productId}`}
                          onClick={() => onOpenChange(false)}
                          className="text-sm font-medium text-primary hover:text-accent truncate"
                        >
                          {item.productName}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.productName}`}
                          className="text-secondary hover:text-status-error transition-colors p-1 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center rounded-md border border-border bg-surface">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center text-secondary hover:text-primary cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center font-code text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              item.quantity < item.stockQuantity &&
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.stockQuantity}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center text-secondary hover:text-primary disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="font-code text-sm font-semibold tabular-nums text-primary">
                          {formatINR(item.productPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-border bg-card/50 p-6 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-secondary">
                <span>Delivery</span>
                <span className="font-medium text-status-success">Free local dispatch</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-primary">
                <span>Subtotal</span>
                <span className="font-code tabular-nums">{formatINR(cart.totalAmount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="outline" onClick={() => onOpenChange(false)} asChild>
                <Link to="/cart">Open Cart</Link>
              </Button>
              <PixelClickSpark className="w-full">
                <Button variant="amber" onClick={handleCheckout} className="w-full">
                  Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </PixelClickSpark>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
