import React, { useState, useEffect, useContext } from 'react';
import { ProductVisual } from '@/components/story/ProductVisual';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ShoppingCart,
  Minus,
  Plus,
  CheckCircle2,
  AlertCircle,
  Droplets,
  Leaf,
  ShieldCheck,
  Repeat,
} from 'lucide-react';
import API from '@/services/api';
import { CartContext } from '@/context/CartContext';
import { AuthContext } from '@/context/AuthContext';
import { OIL_CATEGORIES, formatINR, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/input';
import { PixelTransition } from '@/components/pixel/PixelTransition';
import { PixelClickSpark } from '@/components/pixel/PixelClickSpark';
import { SpotlightCard } from '@/components/bits/ReactBits';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [message, setMessage] = useState(null);
  const [showSpecView, setShowSpecView] = useState(false);

  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const controller = new AbortController();
    const fetchProduct = async () => {
      setLoading(true);
      setProduct(null);
      setFetchError(false);
      setQuantity(1);
      try {
        const response = await API.get(`/api/products/${id}`, { signal: controller.signal, timeout: 70000 });
        if (!controller.signal.aborted) setProduct(response.data);
      } catch (error) {
        if (!controller.signal.aborted && error.response?.status !== 404) setFetchError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchProduct();
    return () => controller.abort();
  }, [id, retry]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login?add=true', { state: { returnTo: `/products/${id}` } });
      return;
    }

    if (user.role === 'ADMIN') {
      setMessage({ type: 'error', text: 'Administrators cannot add items to the cart.' });
      setTimeout(() => setMessage(null), 3200);
      return;
    }

    const response = await addToCart(product.id, quantity);
    if (response.success) {
      setMessage({ type: 'success', text: `${quantity} × ${product.name} added to cart.` });
      setTimeout(() => setMessage(null), 3200);
    } else {
      setMessage({ type: 'error', text: response.message });
      setTimeout(() => setMessage(null), 3200);
    }
  };

  if (loading) {
    return (
      <div className="psk-container py-12 space-y-8">
        <Skeleton className="h-5 w-32" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <Skeleton className="lg:col-span-6 aspect-square rounded-2xl" />
          <div className="lg:col-span-6 space-y-4">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="psk-container py-20 text-center space-y-4">
        <h1 className="font-heading text-3xl text-primary">The catalog is temporarily unavailable</h1>
        <p className="text-secondary">The store service may be starting up. Try loading the product again.</p>
        <Button onClick={() => setRetry(value => value + 1)}>Try again</Button>
        <Link className="block text-sm underline" to="/#shop">Back to Shop</Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="psk-container py-20 text-center space-y-4">
        <h1 className="font-heading text-3xl text-primary">Product Not Found</h1>
        <p className="text-secondary">This oil variety may have been removed or deactivated.</p>
        <Button asChild>
          <Link to="/">Back to Shop</Link>
        </Button>
      </div>
    );
  }

  const categoryMeta = OIL_CATEGORIES.find((c) => c.value === product.category);
  const maxSelectable = Math.max(1, Math.min(product.stockQuantity, 20));
  const isOut = product.stockQuantity <= 0;

  return (
    <div className="psk-container py-10 md:py-16 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catalog
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: PixelTransition Showcase */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-2xl border border-border bg-surface p-3 shadow-sm psk-pixel-border">
            <PixelTransition
              active={showSpecView}
              onToggle={setShowSpecView}
              gridSize={10}
              pixelColor="#261a10"
              className="aspect-[4/4] rounded-xl"
              firstContent={
                <ProductVisual
                  category={product.category}
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              }
              secondContent={
                <div className="flex h-full w-full flex-col justify-between bg-[#1b140d] p-7 text-[#f7f0e4]">
                  <div className="space-y-3">
                    <span className="inline-block rounded-sm border border-[#d49b28]/40 bg-[#d49b28]/15 px-2.5 py-1 font-code text-xs text-[#f0c76e]">
                      EXTRACTION PROFILE
                    </span>
                    <h2 className="font-heading text-2xl text-[#fdf9f2]">{product.name}</h2>
                    <p className="text-sm text-[#cbb9a1] leading-relaxed">
                      {categoryMeta?.method || 'Traditional Wood-Pressed Extraction'}
                    </p>
                  </div>

                  <dl className="divide-y divide-[#3b2c1d] border-t border-[#3b2c1d] text-sm">
                    <div className="flex justify-between py-3">
                      <dt className="text-[#b39d82]">Category</dt>
                      <dd className="font-code text-[#fdf9f2]">{product.category}</dd>
                    </div>
                    <div className="flex justify-between py-3">
                      <dt className="text-[#b39d82]">Pack Size</dt>
                      <dd className="font-code text-[#fdf9f2]">{product.unit}</dd>
                    </div>
                    <div className="flex justify-between py-3">
                      <dt className="text-[#b39d82]">Best Culinary Use</dt>
                      <dd className="text-right text-[#f0c76e]">
                        {categoryMeta?.use || 'Daily home cooking'}
                      </dd>
                    </div>
                    <div className="flex justify-between py-3">
                      <dt className="text-[#b39d82]">Current Stock</dt>
                      <dd className="font-code text-[#fdf9f2]">{product.stockQuantity} units</dd>
                    </div>
                  </dl>
                </div>
              }
            />

            <div className="mt-3 flex items-center justify-between px-1">
              <span className="font-code text-xs text-secondary">
                {showSpecView ? 'PIXEL SPEC MATRIX' : 'HOVER OR TOGGLE FOR EXTRACTION SPEC'}
              </span>
              <button
                type="button"
                onClick={() => setShowSpecView((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-body px-2.5 py-1 font-code text-xs font-medium text-primary hover:bg-muted cursor-pointer"
              >
                <Repeat className="h-3 w-3 text-accent" />
                {showSpecView ? 'Show Photo' : 'Pixel Inspect'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Info & Purchase Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="amber">{product.category}</Badge>
              {isOut ? (
                <Badge variant="destructive">Out of Stock</Badge>
              ) : product.stockQuantity < 10 ? (
                <Badge variant="warning">Low Stock · {product.stockQuantity} left</Badge>
              ) : (
                <Badge variant="success">In Stock ({product.stockQuantity} available)</Badge>
              )}
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl font-normal leading-tight text-primary">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-2 pt-1">
              <span className="font-heading text-3xl font-semibold text-primary tabular-nums">
                {formatINR(product.pricePerUnit)}
              </span>
              <span className="text-sm text-secondary">/ {product.unit}</span>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5 space-y-2">
            <h2 className="font-code text-xs uppercase tracking-wider text-secondary">
              Description
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-primary">
              {product.description}
            </p>
          </div>

          {/* Quantity & Add to Cart */}
          {!isOut && (
            <div className="rounded-xl border border-border bg-card/50 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-medium text-secondary block">Quantity</span>
                  <div className="inline-flex items-center rounded-lg border border-border bg-surface">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="flex h-10 w-10 items-center justify-center text-secondary hover:text-primary disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-12 text-center font-code text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(maxSelectable, q + 1))}
                      disabled={quantity >= maxSelectable}
                      aria-label="Increase quantity"
                      className="flex h-10 w-10 items-center justify-center text-secondary hover:text-primary disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-secondary block">Line Total</span>
                  <span className="font-heading text-2xl font-semibold text-primary tabular-nums">
                    {formatINR(product.pricePerUnit * quantity)}
                  </span>
                </div>
              </div>

              <PixelClickSpark className="w-full">
                <Button variant="amber" size="lg" onClick={handleAddToCart} className="w-full">
                  <ShoppingCart className="h-4 w-4" />
                  {user ? "Add to Shopping Cart" : "Log in to add to cart"}
                </Button>
              </PixelClickSpark>
            </div>
          )}

          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                role="status"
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

          {/* Key Craft Specs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SpotlightCard className="p-4 space-y-1.5">
              <Droplets className="h-4 w-4 text-accent" />
              <p className="text-xs font-semibold text-primary">Wood Ghana</p>
              <p className="text-xs text-secondary">Cold-pressed below 45°C</p>
            </SpotlightCard>
            <SpotlightCard className="p-4 space-y-1.5">
              <Leaf className="h-4 w-4 text-[#556b2f]" />
              <p className="text-xs font-semibold text-primary">Unrefined</p>
              <p className="text-xs text-secondary">Zero chemical solvents</p>
            </SpotlightCard>
            <SpotlightCard className="p-4 space-y-1.5">
              <ShieldCheck className="h-4 w-4 text-[#c68b17]" />
              <p className="text-xs font-semibold text-primary">Natural Aroma</p>
              <p className="text-xs text-secondary">48h gravity settled</p>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
