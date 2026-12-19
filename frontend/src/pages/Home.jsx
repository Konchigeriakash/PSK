import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  CheckCheck,
} from 'lucide-react';
import API from '@/services/api';
import { CartContext } from '@/context/CartContext';
import { AuthContext } from '@/context/AuthContext';
import { formatINR, cn, getStoreWhatsAppLink } from '@/lib/utils';
import { ScrollStory } from '@/components/story/ScrollStory';
import { ProductCard } from '@/components/story/ProductCard';
import { Skeleton } from '@/components/ui/input';
import logoMarkSvg from '@/assets/figma/logo-mark.svg';

const FALLBACK_PRODUCTS = [
  {
    id: 'preview-groundnut',
    name: 'Wood-Pressed Groundnut Oil (1 Litre)',
    description:
      'Traditional, unrefined and chemical-free. Great for everyday cooking and deep frying.',
    pricePerUnit: 280,
    unit: '1L',
    stockQuantity: 50,
    category: 'GROUNDNUT',
    imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5',
  },
  {
    id: 'preview-coconut',
    name: 'Cold-Pressed Coconut Oil (1 Litre)',
    description:
      'From sun-dried copra. Retains its natural aroma. For cooking, baking, skin and hair.',
    pricePerUnit: 320,
    unit: '1L',
    stockQuantity: 30,
    category: 'COCONUT',
    imageUrl: 'https://images.unsplash.com/photo-1622484211140-736a972624b7',
  },
  {
    id: 'preview-sesame',
    name: 'Wood-Pressed Sesame Oil (1 Litre)',
    description:
      'Gingelly oil with a hint of palm jaggery. Rich in antioxidants.',
    pricePerUnit: 420,
    unit: '1L',
    stockQuantity: 20,
    category: 'SESAME',
    imageUrl: 'https://images.unsplash.com/photo-1590540179852-21102545e23a',
  },
  {
    id: 'preview-mustard',
    name: 'Cold-Pressed Mustard Oil (1 Litre)',
    description:
      'Pungent aroma and high smoke point. Ideal for pickling and cooking.',
    pricePerUnit: 240,
    unit: '1L',
    stockQuantity: 5,
    category: 'MUSTARD',
    imageUrl: 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf',
  },
];

const SHOP_FILTER_CHIPS = [
  { value: '', label: 'All oils' },
  { value: 'GROUNDNUT', label: 'Groundnut' },
  { value: 'COCONUT', label: 'Coconut' },
  { value: 'SESAME', label: 'Sesame' },
  { value: 'MUSTARD', label: 'Mustard' },
  { value: 'SUNFLOWER', label: 'Sunflower' },
];

const PROOF_POINTS = [
  {
    numeral: '< 45°C',
    title: 'Pressing temperature',
    description: 'Keeps natural antioxidants, vitamin E and delicate seed aroma intact.',
  },
  {
    numeral: '48h',
    title: 'Natural gravity settling',
    description: 'No chemical bleaching, deodorizing or synthetic clarifying agents.',
  },
  {
    numeral: '0%',
    title: 'Solvents or blending',
    description: 'Single-origin seeds crushed once and bottled straight at our Adur unit.',
  },
];

const WHATSAPP_STEPS = [
  {
    step: '1',
    title: 'Add to cart',
    description: 'Pick your oils and quantities.',
  },
  {
    step: '2',
    title: 'Place your order',
    description: 'Checkout creates your order instantly.',
  },
  {
    step: '3',
    title: 'Confirm on WhatsApp',
    description: 'A pre-filled message with your order details opens in WhatsApp.',
  },
];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [message, setMessage] = useState(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);

  const { cart, addToCart, getCartCount } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const searchRef = useRef(search);
  searchRef.current = search;

  const cartCount = getCartCount();

  const requestSequence = useRef(0);
  const fetchProducts = useCallback(async (overrideSearch, overrideCategory, overridePage) => {
    const requestId = ++requestSequence.current;
    setLoading(true);
    setUsingFallback(false);
    try {
      const response = await API.get('/api/products', {
        // Render's free-tier service may need time to wake up after inactivity.
        timeout: 70000,
        params: {
          category: overrideCategory || undefined,
          search: overrideSearch || undefined,
          page: overridePage,
          size: 6,
        },
      });
      if (requestId !== requestSequence.current) return;
      setProducts(response.data.content || []);
      setTotalPages(response.data.totalPages || 1);
    } catch {
      if (requestId !== requestSequence.current) return;
      // Graceful preview fallback if backend isn't running yet
      setUsingFallback(true);
      const q = (overrideSearch || '').trim().toLowerCase();
      const filtered = FALLBACK_PRODUCTS.filter((item) => {
        const matchesCat = !overrideCategory || item.category === overrideCategory;
        const matchesSearch =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        return matchesCat && matchesSearch;
      });
      setProducts(filtered);
      setTotalPages(1);
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(searchRef.current, category, page);
  }, [category, page, fetchProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchProducts(search, category, 0);
  };

  const handleClearSearch = () => {
    setSearch('');
    setPage(0);
    fetchProducts('', category, 0);
  };

  const scrollToShop = () => {
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
  };

  const showNotice = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3200);
  };

  const handleAddToCart = async (product) => {
    if (usingFallback) {
      showNotice('error', 'Start the backend server (:8081) to save items to your live cart.');
      return;
    }

    if (!user) {
      navigate('/login?add=true', { state: { returnTo: `/products/${product.id}` } });
      return;
    }

    if (user.role === 'ADMIN') {
      showNotice('error', 'Administrators cannot add items to the cart.');
      return;
    }

    const response = await addToCart(product.id, 1);
    if (response.success) {
      setRecentlyAddedId(product.id);
      setTimeout(() => setRecentlyAddedId(null), 1600);
      showNotice('success', `${product.name} added to cart.`);
    } else {
      showNotice('error', response.message);
    }
  };

  const handleWhatsAppAction = () => {
    if (cart.items.length > 0 && user) {
      navigate('/checkout');
      return;
    }

    const sampleText =
      'Hello Parvati Shankar Oils! I would like to place an order:\n• 2 × Wood-Pressed Groundnut Oil (1L)\n• 1 × Wood-Pressed Sesame Oil (1L)\nPlease share delivery details.';
    window.open(
      getStoreWhatsAppLink(sampleText),
      '_blank',
      'noopener,noreferrer'
    );
  };

  const hasLiveCart = cart.items.length > 0;

  return (
    <div className="flex flex-col">
      {/* ============================================================
          S1–S5 · STICKY SCROLL STORY STAGE
         ============================================================ */}
      <ScrollStory onExploreShop={scrollToShop} />

      {/* ============================================================
          S6 · THE SHOP (Cream Paper #FCF8EE)
         ============================================================ */}
      <section
        id="shop"
        className="relative bg-[#FCF8EE] text-[#15100A] py-20 md:py-28 scroll-mt-16"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
            {/* Sticky Left Intro + Filters + Search */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              <div className="flex items-center gap-3.5">
                <span className="h-[2px] w-10 bg-[#E8A93B]" />
                <span className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#C58519]">
                  Chapter 05 — The Shop
                </span>
              </div>

              <h2 className="font-story-display font-normal text-[40px] sm:text-[52px] leading-[1.08] tracking-[-0.02em] text-[#15100A]">
                Four oils.
                <br />
                One <em className="font-light italic text-[#8A5A2B]">standard.</em>
              </h2>

              <p className="font-story-sans max-w-[440px] text-[16px] leading-[1.6] text-[#7A6A52]">
                Choose from our Adur mill&apos;s single-press varieties. Add to cart and confirm your order directly on WhatsApp.
              </p>

              {/* Filter Chips */}
              <div
                className="flex flex-wrap gap-2.5 pt-1"
                role="tablist"
                aria-label="Filter oils by variety"
              >
                {SHOP_FILTER_CHIPS.map((chip) => {
                  const isActive = category === chip.value;
                  return (
                    <button
                      key={chip.value || 'all'}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setCategory(chip.value);
                        setPage(0);
                      }}
                      className={cn(
                        'rounded-full border px-[18px] py-[10px] font-story-sans text-[14px] transition-all duration-200 cursor-pointer',
                        isActive
                          ? 'border-[#15100A] bg-[#15100A] font-medium text-[#FCF8EE]'
                          : 'border-[#15100A]/20 bg-transparent text-[#15100A] hover:border-[#15100A]/50'
                      )}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              {/* Search Input */}
              <form onSubmit={handleSearchSubmit} className="relative max-w-[460px]">
                <Search className="pointer-events-none absolute left-5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#7A6A52]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search groundnut, coconut..."
                  aria-label="Search cold-pressed oils"
                  className="h-[52px] w-full rounded-full border border-[#15100A]/15 bg-white/85 pl-12 pr-24 font-story-sans text-[15px] text-[#15100A] placeholder:text-[#7A6A52]/75 shadow-[0_2px_12px_rgba(21,16,10,0.03)] focus:border-[#E8A93B] focus:outline-none"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  {search && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="px-2 py-1 font-story-sans text-[12px] text-[#7A6A52] hover:text-[#15100A] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="submit"
                    className="rounded-full bg-[#15100A] px-4 py-2 font-story-sans text-[12px] font-semibold text-[#FCF8EE] hover:bg-[#33261A] cursor-pointer"
                  >
                    Go
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-3 max-w-[460px]">
                <p className="font-story-sans text-[13px] font-medium text-[#7A6A52]">
                  {loading
                    ? 'Loading fresh mill batches...'
                    : `Showing ${products.length} ${products.length === 1 ? 'oil' : 'oils'}`}
                </p>

                {usingFallback && (
                  <button
                    type="button"
                    onClick={() => fetchProducts(search, category, page)}
                    className="font-story-sans text-[12px] font-semibold text-[#8A5A2B] underline underline-offset-4 hover:text-[#15100A] cursor-pointer"
                  >
                    Preview only · Cart unavailable · Retry live catalog
                  </button>
                )}
              </div>

              {/* Inline Toast Notification */}
              <AnimatePresence>
                {message && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    role="status"
                    className={cn(
                      'flex max-w-[460px] items-center gap-2.5 rounded-2xl border px-4 py-3 font-story-sans text-[13.5px] font-medium',
                      message.type === 'success'
                        ? 'border-[#4E6F34]/30 bg-[#9DB87A]/18 text-[#2C4220]'
                        : 'border-[#9F2D20]/30 bg-[#9F2D20]/10 text-[#9F2D20]'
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
            </div>

            {/* Right Product Grid (Desktop 2x2) & Horizontal Carousel (Mobile M5) */}
            <div className="lg:col-span-7">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="rounded-[22px] border border-[#15100A]/8 bg-white p-5 space-y-4"
                    >
                      <Skeleton className="h-[220px] w-full rounded-2xl bg-[#F5ECD6]" />
                      <Skeleton className="h-3.5 w-28 bg-[#F5ECD6]" />
                      <Skeleton className="h-6 w-3/4 bg-[#F5ECD6]" />
                      <Skeleton className="h-12 w-full bg-[#F5ECD6]" />
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="rounded-[24px] border border-[#15100A]/10 bg-[#F5ECD6]/60 p-12 text-center space-y-4">
                  <p className="font-story-display text-2xl text-[#15100A]">
                    No oils match your filter
                  </p>
                  <p className="font-story-sans text-sm text-[#7A6A52]">
                    Try clearing your search term or switching back to all varieties.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('');
                      setSearch('');
                      setPage(0);
                      fetchProducts('', '', 0);
                    }}
                    className="rounded-full bg-[#15100A] px-6 py-3 font-story-sans text-sm font-semibold text-[#FCF8EE] cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <>
                  {/* Desktop 2-column grid */}
                  <div className="hidden md:grid grid-cols-2 gap-6">
                    {products.map((product, idx) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        user={user}
                        index={idx}
                        onAddToCart={handleAddToCart}
                        addedRecently={recentlyAddedId === product.id}
                      />
                    ))}
                  </div>

                  {/* Mobile horizontal swipe carousel (M5 · Shop) */}
                  <div className="md:hidden -mx-6 px-6 flex gap-4 overflow-x-auto overflow-y-hidden snap-x snap-mandatory pb-4">
                    {products.map((product, idx) => (
                      <div key={product.id} className="w-[304px] shrink-0 snap-center">
                        <ProductCard
                          product={product}
                        user={user}
                          index={idx}
                          onAddToCart={handleAddToCart}
                          addedRecently={recentlyAddedId === product.id}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Pagination if multiple pages */}
                  {totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-3">
                      <button
                        type="button"
                        disabled={page === 0}
                        onClick={() => setPage(page - 1)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#15100A]/20 px-4 py-2 font-story-sans text-xs font-semibold text-[#15100A] disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Previous
                      </button>
                      <span className="font-story-sans text-xs font-medium text-[#7A6A52] tabular-nums px-2">
                        Page {page + 1} of {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={page === totalPages - 1}
                        onClick={() => setPage(page + 1)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#15100A]/20 px-4 py-2 font-story-sans text-xs font-semibold text-[#15100A] disabled:opacity-35 cursor-pointer"
                      >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Docked Cart Bar (M5 · Shop) */}
        {cartCount > 0 && (
          <div className="md:hidden sticky bottom-4 z-30 mx-4 mt-6 flex items-center justify-between rounded-full border border-[#FCF8EE]/15 bg-[#15100A]/95 px-5 py-2.5 text-[#FCF8EE] shadow-[0_14px_34px_rgba(14,10,6,0.35)] backdrop-blur-md">
            <div>
              <p className="font-story-sans text-[11px] font-medium text-[#B3A488]">
                {cartCount} {cartCount === 1 ? 'item' : 'items'}
              </p>
              <p className="font-story-display text-[20px] font-semibold leading-tight text-[#FCF8EE] tabular-nums">
                {formatINR(cart.totalAmount)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleWhatsAppAction}
              className="rounded-full bg-[#25D366] px-5 py-2.5 font-story-sans text-[13px] font-semibold text-[#0E0A06]"
            >
              Order on WhatsApp
            </button>
          </div>
        )}
      </section>

      {/* ============================================================
          S7 · WHY COLD-PRESSED (Dark Ink #0E0A06 with Ambient Glow)
         ============================================================ */}
      <section
        id="why-cold-pressed"
        className="relative overflow-hidden bg-[#0E0A06] text-[#FCF8EE] py-24 md:py-32 scroll-mt-16"
      >
        {/* Warm golden bottom-left ambient glow matching Figma node 7:860 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-48 -left-48 h-[680px] w-[860px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(232,169,59,0.16),transparent_68%)]"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10 lg:px-20 space-y-16 md:space-y-20">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3.5">
                <span className="h-[2px] w-10 bg-[#E8A93B]" />
                <span className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F2BE5C]">
                  Why cold-pressed
                </span>
              </div>

              <h2 className="font-story-display font-light text-[42px] sm:text-[56px] lg:text-[68px] leading-[1.04] tracking-[-0.025em] text-[#FCF8EE]">
                Heat destroys.
                <br />
                Patience <em className="italic text-[#F2BE5C]">preserves.</em>
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="font-story-sans max-w-[420px] text-[17px] leading-[1.6] text-[#F5ECD6]/78">
                Industrial expellers heat seeds past 180°C and wash oil with hexane. Our Vagai wooden ghani turns slowly at ambient heat so natural antioxidants, aroma, and micronutrients survive.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-10 border-t border-[#FCF8EE]/14 pt-12 md:grid-cols-3 md:gap-12">
            {PROOF_POINTS.map((point) => (
              <motion.div
                key={point.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-3"
              >
                <p className="font-story-display font-light text-[56px] sm:text-[72px] leading-none tracking-[-0.025em] text-[#F2BE5C] tabular-nums">
                  {point.numeral}
                </p>
                <h3 className="font-story-display text-[22px] font-semibold leading-[1.3] text-[#FCF8EE]">
                  {point.title}
                </h3>
                <p className="font-story-sans max-w-[340px] text-[14px] leading-[1.55] text-[#B3A488]">
                  {point.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          S8 · ORDER VIA WHATSAPP (Warm Cream #FCF8EE + Phone Chat Mockup)
         ============================================================ */}
      <section
        id="order-whatsapp"
        className="relative overflow-hidden bg-[#FCF8EE] text-[#15100A] py-24 md:py-32"
      >
        {/* Subtle emerald glow behind phone mockup matching Figma node 7:881 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-120px] top-10 h-[760px] w-[760px] rounded-full bg-[radial-gradient(circle_at_center,rgba(37,211,102,0.12),transparent_64%)]"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10 lg:px-20">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-center">
            {/* Left Copy & 3 Steps */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-5">
                <div className="flex items-center gap-3.5">
                  <span className="h-[2px] w-10 bg-[#128C7E]" />
                  <span className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#128C7E]">
                    Order in a tap
                  </span>
                </div>

                <h2 className="font-story-display font-light text-[42px] sm:text-[56px] lg:text-[64px] leading-[1.06] tracking-[-0.025em] text-[#15100A]">
                  Direct from Adur
                  <br />
                  to your <em className="italic text-[#128C7E]">WhatsApp.</em>
                </h2>
              </div>

              <div className="space-y-5 max-w-[460px]">
                {WHATSAPP_STEPS.map((item) => (
                  <div key={item.step} className="flex items-start gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#15100A] font-story-sans text-[13px] font-semibold text-[#FCF8EE]">
                      {item.step}
                    </span>
                    <div className="space-y-0.5">
                      <h3 className="font-story-display text-[20px] font-semibold leading-[1.3] text-[#15100A]">
                        {item.title}
                      </h3>
                      <p className="font-story-sans text-[14px] leading-[1.5] text-[#7A6A52]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleWhatsAppAction}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-7 py-[18px] font-story-sans text-[15px] font-semibold leading-none tracking-[0.15px] text-[#0E0A06] shadow-[0_10px_28px_rgba(37,211,102,0.28)] transition-all duration-200 hover:bg-[#20bd5a] active:scale-[0.98] cursor-pointer"
                >
                  <MessageCircle className="h-[18px] w-[18px]" />
                  {hasLiveCart ? 'Proceed to WhatsApp Checkout' : 'Order on WhatsApp'}
                </button>
              </div>
            </div>

            {/* Right Phone · WhatsApp Chat Mockup (Figma node 7:908) */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[330px] overflow-hidden rounded-[38px] border-[8px] border-[#15100A] bg-[#EFEAE2] shadow-[0_26px_70px_rgba(14,10,6,0.2)]">
                {/* Chat Header */}
                <div className="flex items-center gap-3 bg-[#075E54] px-5 pb-4 pt-6 text-white">
                  <img
                    src={logoMarkSvg}
                    alt=""
                    aria-hidden="true"
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full ring-2 ring-white/20"
                  />
                  <div>
                    <p className="font-story-sans text-[14px] font-semibold leading-tight text-[#FCF8EE]">
                      Parvati Shankar Oils
                    </p>
                    <p className="font-story-sans text-[12px] text-[#FCF8EE]/80">online</p>
                  </div>
                </div>

                {/* Chat Thread */}
                <div className="space-y-3.5 px-4 py-6 min-h-[340px]">
                  {/* Outgoing customer order bubble */}
                  <div className="ml-auto max-w-[252px] rounded-2xl rounded-tr-sm bg-[#DCF8C6] px-3.5 py-2.5 text-[#15100A] shadow-xs">
                    {hasLiveCart ? (
                      <div className="font-story-sans text-[13px] leading-[1.45] space-y-1">
                        <p>Hello! I&apos;d like to place an order:</p>
                        {cart.items.slice(0, 3).map((item) => (
                          <p key={item.id}>
                            {item.quantity} × {item.productName} — {formatINR(item.productPrice * item.quantity)}
                          </p>
                        ))}
                        <p className="font-semibold pt-0.5">Total: {formatINR(cart.totalAmount)}</p>
                      </div>
                    ) : (
                      <div className="font-story-sans text-[13px] leading-[1.45] space-y-1">
                        <p>Hello! I&apos;d like to place an order:</p>
                        <p>2 × Wood-Pressed Groundnut Oil — ₹560</p>
                        <p>1 × Wood-Pressed Sesame Oil — ₹420</p>
                        <p className="font-semibold pt-0.5">Total: ₹980</p>
                      </div>
                    )}
                    <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-[#5B7053]">
                      <span>10:42</span>
                      <CheckCheck className="h-3.5 w-3.5 text-[#128C7E]" />
                    </div>
                  </div>

                  {/* Store reply bubble */}
                  <div className="mr-auto max-w-[230px] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-[#15100A] shadow-xs">
                    <p className="font-story-sans text-[13px] leading-[1.45]">
                      Thank you! Your order is confirmed. We&apos;ll share delivery details shortly.
                    </p>
                    <p className="mt-1 text-right font-story-sans text-[11px] text-[#7A6A52]">
                      10:43
                    </p>
                  </div>
                </div>

                {/* Bottom Composer */}
                <div className="px-4 pb-5 pt-2">
                  <div className="rounded-full border border-[#15100A]/10 bg-white px-4 py-2.5 font-story-sans text-[13px] text-[#7A6A52]">
                    Message
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
