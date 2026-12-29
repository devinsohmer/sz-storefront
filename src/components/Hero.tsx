import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowRight, FileText } from 'lucide-react';
import { formatMoney, getImageUrl, getProductPriceRange } from '../lib/fourthwall';
import type { Product } from '../types/fourthwall';

interface HeroProps {
  featuredProduct?: Product | null;
  productCount: number;
  onInspectProduct: (product: Product) => void;
}

export const Hero: React.FC<HeroProps> = ({
  featuredProduct,
  productCount,
  onInspectProduct,
}) => {
  const containerRef = useRef<HTMLElement>(null);
  const [cursorActive, setCursorActive] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });

  const glowLeft = useTransform(smoothX, (v) => `${v * 100}%`);
  const glowTop = useTransform(smoothY, (v) => `${v * 100}%`);
  const cardRotateY = useTransform(smoothX, [0, 1], [-5, 5]);
  const cardRotateX = useTransform(smoothY, [0, 1], [4, -4]);

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((event.clientX - rect.left) / rect.width);
    mouseY.set((event.clientY - rect.top) / rect.height);
    if (!cursorActive) setCursorActive(true);
  };

  const featuredImage = featuredProduct ? getImageUrl(featuredProduct.images[0]) : '';
  const featuredPrice = featuredProduct ? getProductPriceRange(featuredProduct) : null;

  return (
    <section
      id="top"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCursorActive(false)}
      className="sz-grid-bg relative flex min-h-screen items-center overflow-hidden border-b border-[#26262C] pt-28 pb-16 sm:pt-32"
    >
      {/* Cursor-reactive subtle signal glow */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-500"
        style={{
          left: glowLeft,
          top: glowTop,
          width: 480,
          height: 480,
          opacity: cursorActive ? 0.14 : 0.08,
          background: 'radial-gradient(circle, #FF5A1F 0%, transparent 70%)',
        }}
      />

      {/* Structural accent rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-transparent via-[#FF5A1F]/70 to-transparent"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Editorial Headline */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mb-6 inline-flex items-center gap-2.5 border border-[#26262C] bg-[#121215]/90 px-3 py-1.5 font-mono text-[11px] tracking-[0.16em] text-[#A8A298] uppercase"
          >
            <span className="h-2 w-2 animate-pulse bg-[#FF5A1F]" />
            <span>Rooted in Peace, United in Reform</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="font-display text-5xl leading-[0.94] font-bold tracking-[-0.01em] text-[#F4F0E8] uppercase sm:text-7xl xl:text-[5.5rem]"
          >
            Streetwear
            <br />
            for people who
            <br />
            <span className="text-[#FF5A1F]">read the bill.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#A8A298] sm:text-lg"
          >
            Reform apparel, one argument per piece. Heavyweight cuts designed for hearings,
            streets, and everyday wear. Every qualifying item ($20+) pledges $3 to Last Prisoner
            Project.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#catalog"
              className="group inline-flex h-12 items-center gap-2.5 bg-[#FF5A1F] px-7 font-mono text-xs font-semibold tracking-[0.14em] text-[#0A0A0B] uppercase transition-colors hover:bg-[#FF713D]"
            >
              <span>Shop the Docket</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>

            <a
              href="#mission"
              className="inline-flex h-12 items-center gap-2.5 border border-[#26262C] bg-[#121215]/90 px-6 font-mono text-xs tracking-[0.14em] text-[#F4F0E8] uppercase transition-colors hover:border-[#F4F0E8]/50"
            >
              <FileText className="h-4 w-4 text-[#FF5A1F]" />
              <span>Read the Mission</span>
            </a>
          </motion.div>

          {/* Compact Telemetry Row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-[#26262C] pt-6 font-mono"
          >
            <div>
              <div className="text-lg font-semibold text-[#F4F0E8] sm:text-xl">
                {productCount > 0 ? productCount : 24}
              </div>
              <div className="text-[10px] tracking-[0.14em] text-[#A8A298] uppercase">
                Live Pieces
              </div>
            </div>
            <div>
              <div className="text-lg font-semibold text-[#FF5A1F] sm:text-xl">$3 / Item</div>
              <div className="text-[10px] tracking-[0.14em] text-[#A8A298] uppercase">
                LPP Pledge ($20+)
              </div>
            </div>
            <div>
              <div className="text-lg font-semibold text-[#F4F0E8] sm:text-xl">Direct</div>
              <div className="text-[10px] tracking-[0.14em] text-[#A8A298] uppercase">
                Made to Order
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Featured Exhibit Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12 }}
          className="lg:col-span-5"
          style={{ perspective: 1000 }}
        >
          <motion.div
            style={{ rotateX: cardRotateX, rotateY: cardRotateY }}
            className="relative border border-[#26262C] bg-[#121215] p-3 shadow-2xl shadow-black/60"
          >
            <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#A8A298] uppercase">
              <span>Exhibit 01 // Featured</span>
              <span className="text-[#FF5A1F]">Wear the argument.</span>
            </div>

            {featuredProduct ? (
              <button
                type="button"
                onClick={() => onInspectProduct(featuredProduct)}
                className="group relative block w-full cursor-pointer overflow-hidden border border-[#26262C] bg-[#1A1A1F] text-left focus:outline-none"
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={featuredImage}
                    alt={featuredProduct.name}
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/85 to-transparent p-5">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.16em] text-[#FF5A1F] uppercase">
                        Live Docket Piece
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-bold tracking-[0.02em] text-[#F4F0E8] uppercase">
                        {featuredProduct.name}
                      </h2>
                    </div>
                    {featuredPrice && (
                      <span className="font-mono text-sm font-semibold text-[#F4F0E8]">
                        {formatMoney(featuredPrice.min, featuredPrice.currency)}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-[#A8A298] uppercase transition-colors group-hover:text-[#F4F0E8]">
                    <span>Quick View</span>
                    <ArrowDownRight className="h-3.5 w-3.5 text-[#FF5A1F]" />
                  </div>
                </div>
              </button>
            ) : (
              <div className="aspect-[4/5] w-full animate-pulse border border-[#26262C] bg-[#1A1A1F]" />
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
