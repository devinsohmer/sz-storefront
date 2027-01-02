import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, FileText, RotateCcw } from 'lucide-react';
import { formatMoney, getProductPriceRange } from '../lib/fourthwall';
import { rememberStrike, wasStruck } from '../lib/struck';
import type { Layout, Phase, Redline } from '../redline/engine';
import type { Product } from '../types/fourthwall';

interface HeroProps {
  featuredProduct?: Product | null;
  productCount: number;
  isLoading?: boolean;
  onInspectProduct: (product: Product) => void;
  /** Told when the page is torn, and when it is put back. */
  onStruck: (struck: boolean) => void;
}

const ART = `${import.meta.env.BASE_URL}redline/`;

/** Where the shirt's print sits on screen. The paper, desk and lamp all hang off this. */
const layoutFor = (w: number, h: number, textTop: number): Layout => {
  if (w >= 1024) {
    const print = Math.min(w >= 1800 ? 500 : 430, (h - 86) * 0.52, w * 0.3);
    return { cx: w * (w < 1280 ? 0.715 : 0.69), cy: 86 + (h - 86) * 0.5, mpp: 0.41 / print };
  }
  const room = textTop - 112;
  const print = Math.min(w * 0.73, 430, room / 1.26);
  return { cx: w / 2, cy: 112 + room / 2, mpp: 0.41 / print };
};

export const Hero: React.FC<HeroProps> = ({ featuredProduct, productCount, isLoading = false, onInspectProduct, onStruck }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Redline | null>(null);
  const onStruckRef = useRef(onStruck);
  onStruckRef.current = onStruck;
  const [phase, setPhase] = useState<Phase>('ready');
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [isTall, setIsTall] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 700 : false));

  useEffect(() => {
    const mq = matchMedia('(max-width: 699px)');
    const sync = () => setIsTall(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    let gone = false;
    let cleanup = () => {};
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setLive(false);
    setFailed(false);

    const boot = async () => {
      try {
        const { Redline } = await import('../redline/engine');
        const engine = await Redline.create(canvas, isTall, ART);
        if (gone) return engine.destroy();
        engineRef.current = engine;
        const fit = () => {
          const w = stage.clientWidth;
          const h = stage.clientHeight;
          const textTop = (textRef.current?.offsetTop ?? h * 0.7) + 4;
          engine.resize(w, h, Math.min(window.devicePixelRatio || 1, 2), layoutFor(w, h, textTop));
        };
        engine.onPhase = (p) => {
          setPhase(p);
          if (p === 'tearing') navigator.vibrate?.(18);
          if (p === 'tearing' || p === 'open') onStruckRef.current(true);
          if (p === 'open') rememberStrike(true);
        };
        fit();
        if (wasStruck()) engine.finish();
        else if (!still) engine.hint(1300);
        setLive(true);
        const ro = new ResizeObserver(fit);
        ro.observe(stage);
        const io = new IntersectionObserver(([e]) => engine.visible(e.isIntersecting && !document.hidden));
        io.observe(stage);
        const onHide = () => engine.visible(!document.hidden && stage.getBoundingClientRect().bottom > 0);
        document.addEventListener('visibilitychange', onHide);
        const onLost = (e: Event) => { e.preventDefault(); setFailed(true); };
        canvas.addEventListener('webglcontextlost', onLost);
        cleanup = () => {
          ro.disconnect();
          io.disconnect();
          document.removeEventListener('visibilitychange', onHide);
          canvas.removeEventListener('webglcontextlost', onLost);
          engine.destroy();
        };
        if (import.meta.env.DEV || import.meta.env.VITE_PREVIEW) (window as unknown as { __redline: Redline }).__redline = engine;
      } catch (err) {
        if (import.meta.env.DEV) console.error('redline', err);
        if (!gone) setFailed(true);
      }
    };
    void boot();
    return () => {
      gone = true;
      engineRef.current = null;
      cleanup();
    };
  }, [isTall]);

  const point = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, r.width] as const;
  };
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a,button')) return;
    const [x, y] = point(e);
    if (engineRef.current?.down(x, y)) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const engine = engineRef.current;
    if (!engine) return;
    const [x, y, w] = point(e);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) engine.move(x, y);
    else if (phase === 'open' || e.pointerType === 'mouse') engine.lean(x / w);
  };
  const onUp = () => engineRef.current?.up();

  const strike = useCallback(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) engineRef.current?.finish();
    else engineRef.current?.strike();
  }, []);
  const putBack = useCallback(() => {
    rememberStrike(false);
    onStruckRef.current(false);
    engineRef.current?.reset();
  }, []);

  const price = featuredProduct ? getProductPriceRange(featuredProduct) : null;
  const open = phase === 'open' || failed;

  return (
    <section id="top" className="relative bg-[#070504]">
      <div
        ref={stageRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className={`relative h-[100svh] max-h-[1100px] min-h-[640px] touch-pan-y overflow-hidden select-none lg:min-h-[680px] ${phase === 'ready' || phase === 'striking' ? 'lg:cursor-crosshair' : ''}`}
      >
        <picture>
          <source media="(min-width: 700px)" srcSet={`${ART}${failed ? 'open' : 'still'}-wide.webp`} />
          <img
            src={`${ART}${failed ? 'open' : 'still'}-tall.webp`}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover object-top lg:object-center"
          />
        </picture>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${live && !failed ? 'opacity-100' : 'opacity-0'}`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[330px] bg-[linear-gradient(to_top,#070504_0%,rgba(7,5,4,.96)_52%,rgba(7,5,4,.82)_74%,transparent_100%)] lg:inset-y-0 lg:right-auto lg:h-full lg:w-[62%] lg:bg-[linear-gradient(to_right,rgba(7,5,4,.88)_0%,rgba(7,5,4,.72)_55%,transparent_100%)]"
        />

        <div
          ref={textRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 lg:inset-y-0 lg:flex lg:flex-col lg:justify-center lg:px-8 lg:pt-20 lg:pb-0 [&_a]:pointer-events-auto [&_button]:pointer-events-auto"
        >
          <div className="lg:flex lg:max-w-[54%] lg:flex-col">
            <div className="flex h-11 items-center lg:mt-7" aria-live="polite">
              {open && featuredProduct ? (
                <>
                  <button
                    type="button"
                    onClick={() => onInspectProduct(featuredProduct)}
                    className="group flex h-11 min-w-0 cursor-pointer items-center gap-2 text-left text-[15px] font-semibold text-[#F4F0E8]"
                  >
                    <span className="truncate underline decoration-[#FF5A1F] decoration-2 underline-offset-[5px]">
                      {featuredProduct.name}
                    </span>
                    {price && <span className="font-mono">{formatMoney(price.min, price.currency)}</span>}
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#FF5A1F] transition-transform group-hover:translate-x-1" />
                  </button>
                  {!failed && (
                    <button
                      type="button"
                      onClick={putBack}
                      aria-label="Put the page back"
                      className="ml-auto flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-[#C9C1B3] hover:text-[#F4F0E8] lg:ml-3"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={strike}
                  disabled={!live || phase === 'tearing'}
                  className="flex h-11 cursor-pointer items-center gap-2 text-[15px] font-semibold text-[#F4F0E8]"
                >
                  <span className="underline decoration-[#FF5A1F] decoration-2 underline-offset-[5px]">Strike it</span>
                  <span className="font-normal text-[#C9C1B3]">Drag the marker, or tap here.</span>
                </button>
              )}
            </div>

            <h1 className="mt-1 font-display text-[2.5rem] leading-[0.98] font-bold tracking-[-0.01em] text-[#F4F0E8] uppercase sm:text-6xl lg:order-first lg:mt-0 lg:text-[4.25rem] xl:text-[5.25rem]">
              Streetwear
              <br />
              for people who
              <br />
              <span className="text-[#FF5A1F]">read the bill.</span>
            </h1>

            <a
              href="#catalog"
              className="group mt-4 inline-flex h-[54px] w-full items-center justify-center gap-2.5 bg-[#FF5A1F] px-7 font-display text-[19px] font-bold tracking-[0.02em] text-[#17130E] uppercase transition-colors hover:bg-[#FF713D] sm:w-auto lg:self-start"
            >
              <span>Shop the Docket</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-12 lg:pb-24 lg:items-center lg:px-8">
        <div className="lg:col-span-7">
          <p className="max-w-xl text-base leading-relaxed text-[#C9C1B3] sm:text-lg">
            Reform apparel, one argument per piece. Heavyweight cuts designed for hearings, streets, and
            everyday wear. Every full-price qualifying item ($20+) pledges $3 to Last Prisoner Project.
          </p>
          <p className="mt-3 font-mono text-[15px] text-[#C9C1B3]">Rooted in Peace, United in Reform</p>
          <a
            href="#mission"
            className="mt-6 inline-flex h-12 items-center gap-2.5 border border-[#4A4038] px-6 font-display text-[17px] font-semibold tracking-[0.02em] text-[#F4F0E8] uppercase transition-colors hover:border-[#F4F0E8]"
          >
            <FileText className="h-4 w-4 text-[#FF5A1F]" />
            <span>Read the Mission</span>
          </a>
        </div>
        <dl className="grid grid-cols-3 gap-4 font-mono lg:col-span-5">
          {[
            [isLoading ? '...' : productCount, 'Live Pieces'],
            ['$3 / Item', 'LPP Pledge ($20+)'],
            ['Direct', 'Made to Order'],
          ].map(([value, label]) => (
            <div key={String(label)} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 font-sans text-[15px] text-[#C9C1B3]">{label}</dt>
              <dd className="text-lg font-semibold text-[#F4F0E8] sm:text-xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
