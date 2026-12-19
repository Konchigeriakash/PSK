import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigationType, Link } from 'react-router-dom';
import { Theme } from '@astryxdesign/core/theme';
import { MotionConfig, AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { themes, defaultThemeSlug } from './astryx-themes';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { TooltipProvider } from './components/ui/tooltip';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
const ProductDetail = React.lazy(() => import('./pages/ProductDetail'));
const Cart = React.lazy(() => import('./pages/Cart'));
const Checkout = React.lazy(() => import('./pages/Checkout'));
const OrderHistory = React.lazy(() => import('./pages/OrderHistory'));
const Login = React.lazy(() => import('./pages/Login'));
const Signup = React.lazy(() => import('./pages/Signup'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const AdminProducts = React.lazy(() => import('./pages/AdminProducts'));
const AdminOrders = React.lazy(() => import('./pages/AdminOrders'));

function HashScroll({ hash }) {
  React.useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  return null;
}

function WhatsAppPreview() {
  const location = useLocation();
  const message = new URLSearchParams(location.search).get('text');
  return <section className="psk-container py-20 space-y-5">
    <h1 className="font-story-display text-4xl">WhatsApp message preview</h1>
    <p className="text-secondary">Local simulation only. No message was sent.</p>
    <pre className="whitespace-pre-wrap break-words rounded-xl border border-border bg-surface p-6 text-sm text-primary">{message || 'No message provided.'}</pre>
    <Link className="inline-block underline" to="/orders">View your orders</Link>
  </section>;
}

function NotFound() {
  return <section className="psk-container py-24 text-center space-y-5"><h1 className="font-story-display text-4xl">Page not found</h1><p>Find your way back to our oils.</p><Link className="inline-block underline" to="/#shop">Return to the shop</Link></section>;
}

function AnimatedRoutes() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const reducedMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait" onExitComplete={() => {
      if (!location.hash && navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
    }}>
      <motion.div
        key={location.pathname}
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
        transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
      >
        <HashScroll key={location.key} hash={location.hash} />
        <React.Suspense fallback={<p role="status" className="psk-container py-20 text-secondary">Loading page…</p>}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/whatsapp-preview" element={<WhatsAppPreview />} />

          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrderHistory />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminProducts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminOrders />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
        </React.Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="light">
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={250}>
          <AuthProvider>
            <CartProvider>
              <Router>
                <div className="flex min-h-screen flex-col bg-body text-primary">
                  <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-accent-bg focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-on-accent"
                  >
                    Skip to main content
                  </a>
                  <Navbar />
                  <main id="main-content" className="flex-1">
                    <AnimatedRoutes />
                  </main>
                  <Footer />
                </div>
              </Router>
            </CartProvider>
          </AuthProvider>
        </TooltipProvider>
      </MotionConfig>
    </Theme>
  );
}

export default App;
