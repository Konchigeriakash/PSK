import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Menu,
  Package,
  LayoutDashboard,
  Boxes,
  ClipboardList,
  Store,
  ShoppingBag,
} from 'lucide-react';
import { AuthContext } from '@/context/AuthContext';
import { CartContext } from '@/context/CartContext';
import { QuickCartDrawer } from '@/components/QuickCartDrawer';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import logoMarkSvg from '@/assets/figma/logo-mark.svg';
import iconBagSvg from '@/assets/figma/icon-bag.svg';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { getCartCount } = useContext(CartContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const isHomePage = location.pathname === '/';
  const cartCount = getCartCount();

  useEffect(() => {
    if (!isHomePage) {
      setScrolledPastHero(true);
      return;
    }

    const onScroll = () => {
      const threshold = Math.max(120, Math.round(window.innerHeight * 0.35));
      setScrolledPastHero(window.scrollY > threshold);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHomePage]);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const handleAnchorNav = (e, hash) => {
    setMobileMenuOpen(false);
    if (isHomePage) {
      e.preventDefault();
      let target = document.querySelector(hash);
      if (hash === '#the-process' && (!target || !target.getClientRects().length)) {
        target = document.querySelector('#mobile-story-panel');
      }
      if (target) {
        target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }
    }
  };

  const storyLinks = [
    { label: 'Shop', href: '/#shop', hash: '#shop' },
    { label: 'The process', href: '/#the-process', hash: '#the-process' },
    { label: 'Why cold-pressed', href: '/#why-cold-pressed', hash: '#why-cold-pressed' },
    { label: 'Visit us', href: '/#visit-us', hash: '#visit-us' },
  ];

  const roleLinks = [
    { to: '/orders', label: 'My Orders', icon: Package, visible: user?.role === 'CUSTOMER' },
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, visible: user?.role === 'ADMIN' },
    { to: '/admin/products', label: 'Products', icon: Boxes, visible: user?.role === 'ADMIN' },
    { to: '/admin/orders', label: 'Orders', icon: ClipboardList, visible: user?.role === 'ADMIN' },
  ].filter((item) => item.visible);

  return (
    <>
      <header
        className={cn(
          'z-50 h-[84px] md:h-[92px] transition-colors duration-300',
          isHomePage ? 'fixed inset-x-0 top-0' : 'sticky top-0',
          isHomePage && !scrolledPastHero
            ? 'bg-transparent border-b border-transparent'
            : 'bg-[#0E0A06]/92 backdrop-blur-md border-b border-[#FCF8EE]/10'
        )}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-5 md:px-10 lg:px-20">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-[#E8A93B] rounded-md"
          >
            <img
              src={logoMarkSvg}
              alt=""
              aria-hidden="true"
              width={38}
              height={38}
              className="h-8 w-8 md:h-[38px] md:w-[38px] shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="font-story-display whitespace-nowrap text-[17px] sm:text-[19px] md:text-[22px] font-semibold leading-[1.2] text-[#FCF8EE]">
                Parvati Shankar
              </span>
              <span className="hidden sm:block font-story-sans text-[12px] font-medium tracking-[0.24px] text-[#B3A488]">
                Cold pressed oils · Adur
              </span>
            </div>
          </Link>

          {/* Desktop Center Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-9">
            {storyLinks.map((item) => (
              <a
                key={item.hash}
                href={item.href}
                onClick={(e) => handleAnchorNav(e, item.hash)}
                className="font-story-sans text-[14px] font-normal text-[#FCF8EE]/90 transition-colors hover:text-[#F2BE5C]"
              >
                {item.label}
              </a>
            ))}
            {roleLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'font-story-sans text-[14px] transition-colors',
                  location.pathname.startsWith(link.to)
                    ? 'font-semibold text-[#F2BE5C]'
                    : 'text-[#FCF8EE]/90 hover:text-[#F2BE5C]'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3 md:gap-5">
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <>
                  <span className="max-w-[130px] truncate font-story-sans text-[13px] text-[#B3A488]">
                    {user.name}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 font-story-sans text-[14px] text-[#FCF8EE]/85 hover:text-[#F2BE5C] transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Log out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="font-story-sans text-[14px] text-[#FCF8EE] hover:text-[#F2BE5C] transition-colors"
                >
                  Log in
                </Link>
              )}
            </div>

            {user?.role !== 'ADMIN' && (
              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                aria-label={`Open shopping cart with ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#FCF8EE]/35 bg-[#0E0A06]/35 py-1.5 pl-4 pr-1.5 font-story-sans text-[14px] text-[#FCF8EE] transition-colors hover:border-[#E8A93B] cursor-pointer"
              >
                <img src={iconBagSvg} alt="" aria-hidden="true" width={18} height={18} />
                <span className="hidden sm:inline">Cart</span>
                <span className="inline-flex h-[26px] min-w-[26px] items-center justify-center rounded-full bg-[#E8A93B] px-1.5 font-story-sans text-[12px] font-semibold text-[#0E0A06] tabular-nums">
                  {cartCount}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[#FCF8EE]/25 text-[#FCF8EE] hover:bg-[#FCF8EE]/10 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <QuickCartDrawer open={cartDrawerOpen} onOpenChange={setCartDrawerOpen} />

      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="border-[#33261A] bg-[#0E0A06] text-[#FCF8EE] p-0">
          <SheetHeader className="border-b border-[#33261A] px-6 py-5">
            <SheetTitle className="flex items-center gap-3 font-story-display text-[#FCF8EE]">
              <img src={logoMarkSvg} alt="" aria-hidden="true" width={28} height={28} />
              Parvati Shankar
            </SheetTitle>
          </SheetHeader>

          <div className="flex flex-1 flex-col justify-between p-6">
            <nav className="space-y-2">
              {storyLinks.map((item) => (
                <a
                  key={item.hash}
                  href={item.href}
                  onClick={(e) => handleAnchorNav(e, item.hash)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-story-sans text-[15px] text-[#FCF8EE]/90 hover:bg-[#20180F] hover:text-[#F2BE5C] transition-colors"
                >
                  <Store className="h-4 w-4 text-[#E8A93B]" />
                  {item.label}
                </a>
              ))}

              {roleLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-story-sans text-[15px] text-[#FCF8EE]/90 hover:bg-[#20180F] hover:text-[#F2BE5C] transition-colors"
                  >
                    <Icon className="h-4 w-4 text-[#E8A93B]" />
                    {link.label}
                  </Link>
                );
              })}

              {user?.role === 'CUSTOMER' && (
                <Link
                  to="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3.5 py-2.5 font-story-sans text-[15px] text-[#FCF8EE]/90 hover:bg-[#20180F]"
                >
                  <span className="flex items-center gap-3">
                    <ShoppingBag className="h-4 w-4 text-[#E8A93B]" />
                    Full Cart Page
                  </span>
                  <span className="rounded-full bg-[#E8A93B] px-2.5 py-0.5 text-xs font-semibold text-[#0E0A06]">
                    {cartCount}
                  </span>
                </Link>
              )}
            </nav>

            <div className="border-t border-[#33261A] pt-5 space-y-3">
              {user ? (
                <>
                  <p className="text-xs text-[#B3A488]">
                    Signed in as <strong className="text-[#FCF8EE]">{user.name}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-[#FCF8EE]/25 py-2.5 text-sm font-medium text-[#FCF8EE] hover:bg-[#20180F]"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center rounded-full border border-[#FCF8EE]/30 py-2.5 text-sm font-medium text-[#FCF8EE]"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center rounded-full bg-[#E8A93B] py-2.5 text-sm font-semibold text-[#0E0A06]"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default Navbar;
