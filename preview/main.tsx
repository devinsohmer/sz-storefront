/* Private preview: the real Hero, plus a speed readout. Not part of the live build. */
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Hero } from '../src/components/Hero';
import { MOCK_PRODUCTS } from '../src/data/mockCatalog';
import type { Redline } from '../src/redline/engine';
import './preview.css';

function Speed() {
  const [t, setT] = useState('Strike the line to measure the speed on this device.');
  useEffect(() => {
    let low = Infinity;
    const id = setInterval(() => {
      const f = (window as unknown as { __redline?: Redline }).__redline?.frames ?? [];
      if (f.length < 60) return;
      const last = f.slice(-60);
      const fps = 60000 / last.reduce((a, b) => a + b, 0);
      low = Math.min(low, fps);
      setT(`Speed on this device: ${Math.round(fps)} frames a second. Slowest stretch so far: ${Math.round(low)}.`);
    }, 400);
    return () => clearInterval(id);
  }, []);
  return <p className="mx-auto max-w-7xl px-4 pb-10 text-sm text-[#C9C1B3] sm:px-6 lg:px-8">{t} This is a preview, so the shop buttons don't go anywhere.</p>;
}
const tee = MOCK_PRODUCTS.find((p) => p.slug.includes('strike'))!;
createRoot(document.getElementById('root')!).render(
  <div className="sz-grain min-h-screen bg-[#070504] text-[#F4F0E8]">
    <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center bg-[#0A0A0B]/90 px-4 sm:px-6 lg:px-8">
      <span className="font-display text-xl font-bold tracking-[0.04em] uppercase">Schedule <span className="text-[#FF5A1F]">Zero</span></span>
    </header>
    <Hero featuredProduct={tee} productCount={24} onInspectProduct={() => {}} />
    <Speed />
  </div>,
);
