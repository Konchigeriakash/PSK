import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Plus, Check } from 'lucide-react';
import { OIL_CATEGORIES, cn } from '@/lib/utils';
import { ProductVisual } from './ProductVisual';

function formatCleanPrice(value) {
  const num = Number(value ?? 0);
  if (Number.isInteger(num)) {
    return `₹${num.toLocaleString('en-IN')}`;
  }
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function ProductCard({ product, index = 0, onAddToCart, addedRecently = false, user }) {
  const preview = String(product.id).startsWith("preview-");
  const ItemLink = preview ? "div" : Link;
  const isOut = product.stockQuantity <= 0;
  const admin = user?.role === "ADMIN";
  const isLow = product.stockQuantity > 0 && product.stockQuantity < 10;

  const categoryMeta = OIL_CATEGORIES.find((c) => c.value === product.category);
  const badgeLabel = categoryMeta?.short || product.category || 'Cold-Pressed';
  const unitLabel = product.unit === '1L' ? '1 LITRE' : String(product.unit || '1 LITRE').toUpperCase();
  const unitSuffix = product.unit === '1L' ? 'litre' : product.unit || 'unit';

  // Clean display name without redundant "(1 Litre)" suffix if already in eyebrow
  const displayName = (product.name || '').replace(/\s*\(1 Litre\)\s*/i, '').trim();

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.08, 0.24), ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-[12px] border border-[#15100A]/12 bg-white shadow-[0_6px_28px_rgba(21,16,10,0.06)] transition-[transform,box-shadow] duration-300 motion-safe:hover:-translate-y-1 hover:shadow-[0_14px_36px_rgba(21,16,10,0.1)]"
    >
      {/* Top Visual Stage */}
      <ItemLink
        {...(preview ? {} : { to: `/products/${product.id}` })}
        className="relative flex h-[280px] w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_30%,#FCF8EE_0%,#E8D7B4_75%,#D8BC86_100%)]"
      >
        <span className="absolute left-4 top-4 z-10 rounded-full bg-[#15100A] px-3.5 py-1 font-story-sans text-[12px] font-medium text-[#FCF8EE]">
          {badgeLabel}
        </span>

        {isOut && (
          <span className="absolute right-4 top-4 z-10 rounded-full bg-[#9F2D20] px-3 py-1 font-story-sans text-[11px] font-semibold text-[#FCF8EE]">
            Out of stock
          </span>
        )}
        {!isOut && isLow && (
          <span className="absolute right-4 top-4 z-10 rounded-full border border-[#C58519]/40 bg-[#FCF8EE]/95 px-3 py-1 font-story-sans text-[11px] font-semibold text-[#8A5A2B]">
            Only {product.stockQuantity} left
          </span>
        )}

        <ProductVisual src={product.imageUrl} alt={product.name} category={product.category}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      </ItemLink>

      {/* Bottom Details */}
      <div className="flex flex-1 flex-col justify-between bg-white px-6 pb-6 pt-5">
        <div className="space-y-2">
          <p className="font-story-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A6A52]">
            {unitLabel} · WOOD PRESSED
          </p>

          <ItemLink {...(preview ? {} : { to: `/products/${product.id}` })} className="block">
            <h3 className="font-story-display text-[21px] font-semibold leading-[1.28] text-[#15100A] transition-colors group-hover:text-[#8A5A2B]">
              {displayName}
            </h3>
          </ItemLink>

          <p className="font-story-sans text-[13.5px] leading-[1.52] text-[#7A6A52] line-clamp-3">
            {product.description}
          </p>
        </div>

        {!user && !preview && !isOut && <p className="mt-3 text-xs font-medium text-[#7A6A52]">Log in to add to your cart</p>}
        {preview && <p className="mt-3 text-xs font-medium text-[#7A6A52]">Preview only · purchasing unavailable</p>}
        <div className="mt-5 flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-story-display text-[28px] font-normal leading-none tracking-[-0.02em] text-[#15100A] tabular-nums">
              {formatCleanPrice(product.pricePerUnit)}
            </span>
            <span className="font-story-sans text-[12px] text-[#7A6A52]">/ {unitSuffix}</span>
          </div>

          <button
            type="button"
            disabled={isOut || preview || admin}
            onClick={() => onAddToCart(product)}
            aria-label={preview ? "Preview only — catalog service unavailable" : isOut ? `${product.name} is out of stock` : admin ? "Admin accounts cannot purchase" : !user ? `Log in to add ${product.name}` : `Add ${product.name} to cart`}
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15100A]',
              isOut || preview || admin
                ? 'bg-[#E9DAB8] text-[#7A6A52] cursor-not-allowed'
                : addedRecently
                  ? 'bg-[#4E6F34] text-[#FCF8EE] scale-105'
                  : 'bg-[#15100A] text-[#FCF8EE] hover:bg-[#E8A93B] hover:text-[#0E0A06] active:scale-95'
            )}
          >
            {preview ? <span className="text-[10px]">View</span> : addedRecently ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
