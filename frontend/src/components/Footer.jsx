import React from 'react';
import { Link } from 'react-router-dom';
import { STORE_INFO } from '@/lib/utils';

const Footer = () => {
  return (
    <footer
      id="visit-us"
      className="relative overflow-hidden bg-[#0E0A06] text-[#FCF8EE] border-t border-[#FCF8EE]/10"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-20 pb-10 pt-20 md:pt-24">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <p className="font-story-display text-[32px] font-normal leading-[1.15] text-[#FCF8EE]">
              Parvati Shankar
            </p>
            <p className="font-story-sans text-[14px] font-medium text-[#F2BE5C]">
              Cold Pressed Edible Oil Unit
            </p>
            <p className="font-story-sans max-w-[300px] text-[14px] leading-[1.55] text-[#B3A488]">
              Traditional wood-pressed oils extracted below 45°C in Adur, Karnataka. Unrefined, chemical-free, and bottled fresh.
            </p>
          </div>

          {/* Shop Column */}
          <div className="md:col-span-2 space-y-3.5">
            <h3 className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#B3A488]">
              Shop
            </h3>
            <ul className="space-y-3 font-story-sans text-[14px] text-[#FCF8EE]/85">
              <li>
                <a href="/#shop" className="hover:text-[#F2BE5C] transition-colors">
                  Groundnut oil
                </a>
              </li>
              <li>
                <a href="/#shop" className="hover:text-[#F2BE5C] transition-colors">
                  Coconut oil
                </a>
              </li>
              <li>
                <a href="/#shop" className="hover:text-[#F2BE5C] transition-colors">
                  Sesame oil
                </a>
              </li>
              <li>
                <a href="/#shop" className="hover:text-[#F2BE5C] transition-colors">
                  Mustard oil
                </a>
              </li>
            </ul>
          </div>

          {/* Account Column */}
          <div className="md:col-span-2 space-y-3.5">
            <h3 className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#B3A488]">
              Account
            </h3>
            <ul className="space-y-3 font-story-sans text-[14px] text-[#FCF8EE]/85">
              <li>
                <Link to="/login" className="hover:text-[#F2BE5C] transition-colors">
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-[#F2BE5C] transition-colors">
                  Sign up
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-[#F2BE5C] transition-colors">
                  My orders
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#F2BE5C] transition-colors">
                  Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Visit us Column */}
          <div className="md:col-span-3 space-y-3.5">
            <h3 className="font-story-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#B3A488]">
              Visit us
            </h3>
            <ul className="space-y-3 font-story-sans text-[14px] text-[#FCF8EE]/85">
              <li>
                <a
                  href={STORE_INFO.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F2BE5C] transition-colors"
                >
                  Adur Market Rd, near Q7G2+C7M
                </a>
              </li>
              <li className="text-[#B3A488]">Adur, Karnataka</li>
              <li>
                <a
                  href={`tel:${STORE_INFO.phoneDisplay.replace(/\s+/g, '')}`}
                  className="hover:text-[#F2BE5C] transition-colors"
                >
                  +91 96631 36842
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Giant subtle watermark matching Figma S9 (node 7:926) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none pt-14 pb-6 font-story-display font-light text-[clamp(3.25rem,9vw,8.25rem)] leading-none tracking-[-0.03em] text-[#FCF8EE]/[0.045]"
        >
          Parvati Shankar
        </div>

        {/* Legal Row */}
        <div className="flex flex-col gap-2 border-t border-[#FCF8EE]/10 pt-6 sm:flex-row sm:items-center sm:justify-between font-story-sans text-[12px] text-[#B3A488]">
          <p>© {new Date().getFullYear()} {STORE_INFO.name}</p>
          <p>Orders confirmed on WhatsApp</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
