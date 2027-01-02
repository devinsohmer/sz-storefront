import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSheet } from '../lib/useSheet';

interface NavbarProps {
  onFocusSearch: () => void;
}

const NAV_LINKS = [
  { label: 'Catalog', id: 'catalog' },
  { label: 'Mission', id: 'mission' },
  { label: 'Impact', id: 'impact' },
  { label: 'Channels', id: 'channels' },
];

/** Over the opening it is only lettering on the dark desk. Past it, a torn strip of the page drops in and rides along. */
export const Navbar: React.FC<NavbarProps> = ({ onFocusSearch }) => {
  const { itemCount, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [past, setPast] = useState(false);
  const [menu, setMenu] = useState(false);
  const [here, setHere] = useState<string | null>(null);
  const ref = useSheet(menu, () => setMenu(false));
  const paper = past || menu;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      setPast(window.scrollY > window.innerHeight * 0.6);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // The marker sits on the section being read.
  useEffect(() => {
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id);
        setHere(NAV_LINKS.find((l) => seen.has(l.id))?.id ?? null);
      },
      { rootMargin: '-35% 0px -64% 0px' },
    );
    for (const { id } of NAV_LINKS) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  // The phone menu has no place on a wide screen: turning the phone must not leave the page locked.
  useEffect(() => {
    const wide = matchMedia('(min-width: 768px)');
    const shut = () => wide.matches && setMenu(false);
    wide.addEventListener('change', shut);
    return () => wide.removeEventListener('change', shut);
  }, []);

  return (
    <>
      <AnimatePresence>
        {menu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenu(false)}
            className="sz-dim fixed inset-0 z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      <header
        ref={ref as React.RefObject<HTMLElement>}
        tabIndex={-1}
        className={`sz-head fixed inset-x-0 top-0 z-50 outline-none ${scrolled || menu ? 'is-scrolled' : ''} ${paper ? 'is-paper' : ''}`}
      >
        <a
          href="#impact"
          className="flex h-9 items-center justify-center bg-[#070504] px-3 text-center text-[15px] whitespace-nowrap text-[#C9C1B3] hover:text-[#F4F0E8]"
        >
          <span className="truncate">
            <strong className="font-semibold text-[#F4F0E8]">$3/item ($20+)</strong>
            <span className="hidden min-[380px]:inline"> supports Last Prisoner Project</span>
            <span className="min-[380px]:hidden"> to Last Prisoner Project</span>
            <span className="hidden lg:inline">. TX Session splits $1.50/$1.50. Free US ship $150+.</span>
          </span>
        </a>

        <div className="relative">
          <div className="sz-strip" aria-hidden="true" />
          <div className="relative mx-auto flex h-[60px] max-w-7xl items-center justify-between gap-2 pr-1 pl-3 sm:px-6 lg:px-8">
            <a href="#top" onClick={() => setMenu(false)} aria-label="Schedule Zero home" className="flex h-11 min-w-0 shrink items-center">
              <span className="font-display text-[1.1875rem] font-bold tracking-[0.02em] whitespace-nowrap uppercase min-[380px]:text-[1.375rem] sm:text-2xl sm:tracking-[0.03em]">
                Schedule <span className="sz-zero">Zero</span>
              </span>
            </a>

            <nav className="hidden items-center gap-3 md:flex lg:gap-6" aria-label="Primary navigation">
              {NAV_LINKS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={here === id ? 'location' : undefined}
                  className={`sz-swipe flex h-11 items-center px-2.5 text-base font-medium decoration-2 underline-offset-[6px] hover:underline ${here === id && paper ? 'is-inked' : ''}`}
                >
                  <span>{label}</span>
                </a>
              ))}
            </nav>

            <div className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={() => {
                  setMenu(false);
                  onFocusSearch();
                }}
                aria-label="Search catalog"
                className="sz-tap flex h-12 w-11 shrink-0 cursor-pointer items-center justify-center sm:w-12"
              >
                <Search className="h-[22px] w-[22px]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenu(false);
                  openCart();
                }}
                aria-label={`Open cart (${itemCount} items)`}
                className="sz-tap flex h-12 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-1 px-1 text-base font-medium sm:min-w-12 sm:gap-1.5 sm:px-1.5"
              >
                <ShoppingBag className="h-[22px] w-[22px]" />
                <span className="hidden lg:inline">Cart</span>
                {/* a fresh pull of the marker each time the count changes */}
                <span key={itemCount} className={`sz-count font-mono text-base font-semibold ${itemCount > 0 ? 'is-inked' : ''}`}>
                  {itemCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMenu((open) => !open)}
                aria-label="Toggle menu"
                aria-expanded={menu}
                aria-controls="site-menu"
                className="sz-tap flex h-12 w-11 shrink-0 cursor-pointer items-center justify-center md:hidden"
              >
                {menu ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          <div className={`absolute inset-x-0 top-[59px] overflow-hidden pb-9 md:hidden ${menu ? '' : 'pointer-events-none'}`}>
            <AnimatePresence>
              {menu && (
                <motion.nav
                  id="site-menu"
                  aria-label="Mobile navigation"
                  initial={{ y: '-110%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '-110%' }}
                  transition={{ type: 'spring', damping: 36, stiffness: 330 }}
                  className="sz-menu relative px-4"
                >
                  <div className="max-h-[calc(100dvh-140px)] overflow-y-auto pt-2 pb-3">
                    {NAV_LINKS.map(({ id, label }) => (
                      <a
                        key={id}
                        href={`#${id}`}
                        onClick={() => setMenu(false)}
                        aria-current={here === id ? 'location' : undefined}
                        className="flex h-[60px] items-center border-b border-[#17130E]/30 font-display text-[1.75rem] font-semibold uppercase"
                      >
                        <span className={`sz-line ${here === id ? 'is-inked' : ''}`}>{label}</span>
                      </a>
                    ))}
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-b border-[#17130E]/20 pb-3">
                      <a
                        href="https://checkout.schedulezero.store/pages/impact"
                        onClick={() => setMenu(false)}
                        className="flex h-11 items-center text-[15px] font-semibold underline decoration-[#FF5A1F] decoration-2 underline-offset-4"
                      >
                        Impact Ledger
                      </a>
                      <a
                        href="https://checkout.schedulezero.store/pages/become-a-member"
                        onClick={() => setMenu(false)}
                        className="flex h-11 items-center text-[15px] font-semibold underline decoration-[#FF5A1F] decoration-2 underline-offset-4"
                      >
                        Become a Member
                      </a>
                    </div>
                    <p className="mt-3 text-[15px] leading-relaxed">
                      $3 / full-price item ($20+) supports Last Prisoner Project. Texas Session splits $1.50 LPP / $1.50 TFDP.
                    </p>
                    <p className="mt-1.5 text-[15px] font-semibold">Free US shipping $150+</p>
                  </div>
                </motion.nav>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>
    </>
  );
};
