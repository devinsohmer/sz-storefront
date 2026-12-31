/* Private preview: the real homepage on a snapshot of the live catalog, plus a speed readout. Not part of the live build. */
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../src/App';
import './preview.css';

/** Slowest second, and longest single frame, seen while something on the page was moving. */
function Speed() {
  const [t, setT] = useState('');
  useEffect(() => {
    let n = 0, t0 = performance.now(), low = Infinity, raf = 0, moving = 0, last = 0, hitch = 0;
    const move = () => { moving = performance.now(); };
    addEventListener('scroll', move, { passive: true });
    addEventListener('pointermove', move, { passive: true });
    addEventListener('click', move, true);
    const tick = (now: number) => {
      n++;
      if (last && now > 4000 && now - moving < 900 && now - last < 2000) hitch = Math.max(hitch, now - last);
      last = now;
      if (now - t0 >= 1000) {
        const fps = (n * 1000) / (now - t0);
        if (now - moving < 900 && now > 4000) { low = Math.min(low, fps); setT(`${Math.round(fps)} fps, slowest ${Math.round(low)}, longest frame ${Math.round(hitch)} ms`); }
        n = 0; t0 = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', move); removeEventListener('pointermove', move); removeEventListener('click', move, true); };
  }, []);
  return t ? <p className="pointer-events-none fixed bottom-2 left-2 z-50 bg-black/80 px-2 py-1 text-xs text-white">{t}</p> : null;
}
createRoot(document.getElementById('root')!).render(<><App /><Speed /></>);
