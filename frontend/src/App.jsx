import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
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
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderHistory from './pages/OrderHistory';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminOrders from './pages/AdminOrders';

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
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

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

          <Route path="*" element={<Home />} />
        </Routes>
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
