import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface NavbarProps {
  onFocusSearch: () => void;
}

const NAV_LINKS = [
  { label: 'Catalog', href: '#catalog' },
  { label: 'Mission', href: '#mission' },
  { label: 'Impact', href: '#impact' },
  { label: 'Channels', href: '#channels' },
];

export const Navbar: React.FC<NavbarProps> = ({ onFocusSearch }) => {
  const { itemCount, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Top Charity Impact Announcement Bar */}
      <a
        href="#impact"
        className="block border-b border-[#26262C] bg-[#0A0A0B] px-4 py-1.5 text-center font-mono text-[10px] tracking-[0.16em] text-[#A8A298] uppercase transition-colors hover:text-[#F4F0E8] sm:text-[11px]"
      >
        <span className="text-[#FF5A1F]">$3 / ITEM ($20+)</span> SUPPORTS LAST PRISONER PROJECT
        <span className="mx-2 text-[#3A3A44]">|</span>
        <span className="hidden sm:inline">TEXAS SESSION SPLITS $1.50 LPP / $1.50 TFDP</span>
        <span className="sm:hidden">FREE US SHIPPING $150+</span>
      </a>

      {/* Main Sticky Header */}
      <div
        className={`border-b transition-colors duration-300 ${
          scrolled
            ? 'border-[#26262C] bg-[#0A0A0B]/92 backdrop-blur-md'
            : 'border-transparent bg-[#0A0A0B]/60 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Wordmark */}
          <a
            href="#top"
            className="group flex items-center gap-2.5 text-[#F4F0E8] focus:outline-none"
            aria-label="Schedule Zero home"
          >
            <span className="flex h-7 w-7 items-center justify-center border border-[#FF5A1F] bg-[#FF5A1F]/10 font-mono text-xs font-semibold text-[#FF5A1F] transition-colors group-hover:bg-[#FF5A1F] group-hover:text-[#0A0A0B]">
              0
            </span>
            <span className="font-display text-xl font-bold tracking-[0.06em] uppercase sm:text-2xl">
              Schedule <span className="text-[#FF5A1F]">Zero</span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-mono text-xs tracking-[0.14em] text-[#A8A298] uppercase transition-colors hover:text-[#F4F0E8]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onFocusSearch}
              className="flex h-10 w-10 cursor-pointer items-center justify-center border border-[#26262C] bg-[#121215]/80 text-[#A8A298] transition-colors hover:border-[#F4F0E8]/40 hover:text-[#F4F0E8]"
              aria-label="Search catalog"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={openCart}
              className="relative flex h-10 cursor-pointer items-center gap-2 border border-[#F4F0E8]/20 bg-[#121215] px-3.5 font-mono text-xs tracking-[0.12em] text-[#F4F0E8] uppercase transition-all hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
              aria-label={`Open cart (${itemCount} items)`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={itemCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                  className={`flex h-5 min-w-5 items-center justify-center px-1 font-mono text-[10px] font-semibold ${
                    itemCount > 0
                      ? 'bg-[#FF5A1F] text-[#0A0A0B]'
                      : 'bg-[#26262C] text-[#A8A298]'
                  }`}
                >
                  {itemCount}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center border border-[#26262C] bg-[#121215] text-[#F4F0E8] md:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-[#26262C] bg-[#0A0A0B]/98 backdrop-blur-md md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col divide-y divide-[#26262C]/70 px-4 py-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-3.5 font-mono text-xs tracking-[0.16em] text-[#F4F0E8] uppercase"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
