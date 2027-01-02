import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';

const SOCIAL_CHANNELS = [
  {
    name: 'Instagram',
    handle: '@schedule.zero',
    url: 'https://www.instagram.com/schedule.zero/',
    note: 'Daily drops, short reels, and print details.',
  },
  {
    name: 'TikTok',
    handle: '@schedule.zero',
    url: 'https://www.tiktok.com/@schedule.zero',
    note: 'Civic policy explainers and public-record breakdowns.',
  },
  {
    name: 'YouTube',
    handle: '@schedulezero',
    url: 'https://www.youtube.com/@schedulezero',
    note: 'News-first Shorts and reform briefings.',
  },
  {
    name: 'Pinterest',
    handle: 'schedulezerostore',
    url: 'https://www.pinterest.com/schedulezerostore/',
    note: 'Editorial boards and archive lookbooks.',
  },
  {
    name: 'Reddit',
    handle: 'u/Schedule_Zero',
    url: 'https://www.reddit.com/r/ScheduleZero/',
    note: 'Community discussion inside r/ScheduleZero.',
  },
  {
    name: 'Discord',
    handle: 'discord.gg/4FSM4aUSF3',
    url: 'https://discord.gg/4FSM4aUSF3',
    note: 'Drop alerts, bill tracker, and direct community chat.',
  },
];

const ALSO_ON = [
  { name: 'Bluesky', url: 'https://bsky.app/profile/schedulezero.store' },
  { name: 'X', url: 'https://x.com/Schedule_Zero' },
  { name: 'Threads', url: 'https://www.threads.net/@schedule.zero' },
  { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=1565729006618791' },
];

/** Marks its words once they reach the reader, the way you would read a bill with a marker in hand. */
const Ink: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [inked, setInked] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setInked(true);
        io.disconnect();
      },
      { rootMargin: '0px 0px -30% 0px' },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className={`sz-line sz-read ${inked ? 'is-inked' : ''} ${className}`}>
      {children}
    </span>
  );
};

export const BrandStorySection: React.FC = () => (
  <div className="sz-desk relative">
    <div className="sz-torn-end" aria-hidden="true" />

    <section id="mission" className="scroll-mt-10 pt-28 pb-14 sm:pt-36 sm:pb-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-5">
          <h2 className="font-display text-[4rem] leading-[1.06] font-bold uppercase sm:text-8xl lg:text-[6.25rem]">
            Wear the <Ink className="text-[#FF5A1F]">argument.</Ink>
          </h2>
          <p className="mt-6 text-lg">Rooted in Peace, United in Reform</p>
        </div>

        <div className="relative lg:col-span-7">
          <div className="sz-leaf sz-leaf-under" aria-hidden="true" />
          <div className="sz-leaf relative px-6 py-9 text-[#17130E] sm:px-12 sm:py-14">
            <p className="font-display text-[1.6rem] leading-[1.32] font-semibold sm:text-[2.1rem]">
              Schedule Zero is streetwear for people who <Ink>read the bill.</Ink> We turn dry public dockets into sharp,
              wearable design built to spark real conversations without shouting.
            </p>
            <div className="mt-8 grid gap-7 border-t-[3px] border-double border-[#17130E]/60 pt-7 sm:grid-cols-2 sm:gap-10">
              <div>
                <h3 className="font-display text-xl font-bold uppercase">One Argument Per Piece</h3>
                <p className="mt-2 text-base leading-relaxed">
                  Every graphic starts with <Ink>primary sources:</Ink> statutes, Federal Register filings, ballot text, and
                  legislative calendars. No filler slogans.
                </p>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold uppercase">Heavyweight, Made to Order</h3>
                <p className="mt-2 text-base leading-relaxed">
                  <Ink>Printed on demand</Ink> through Fourthwall on thick cotton tees, fleece hoodies, and structured caps
                  so nothing sits in a landfill waiting on hype.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="impact" className="scroll-mt-10 py-14 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-6">
          <h2 className="font-display text-[2.75rem] leading-[1.08] font-bold uppercase sm:text-6xl">$3 per qualifying item</h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D9D0C1] sm:text-lg">
            Every full-price item priced $20 or more pledges $3 directly to reform advocacy. Standard catalog pieces go to Last
            Prisoner Project. Texas Session drops split $1.50 to Last Prisoner Project and $1.50 to Texas Fair Defense Project.
            Items under $20 (stickers, bumper stickers, patches, and small prints) are excluded.
          </p>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#D9D0C1]">
            Schedule Zero is a for-profit streetwear brand (not a 501(c)(3); purchases are not tax-deductible) and is not
            officially affiliated with, sponsored by, or endorsed by Last Prisoner Project or Texas Fair Defense Project. All
            pledges are unrestricted brand donations reported quarterly.
          </p>
          <a
            href="https://checkout.schedulezero.store/pages/impact"
            className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-[#F4F0E8] underline decoration-[#FF5A1F] decoration-2 underline-offset-[5px] hover:text-[#D9D0C1]"
          >
            Read the full Impact Ledger
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
        <div className="lg:col-span-6">
          <Till />
        </div>
      </div>
    </section>

    <section id="channels" className="scroll-mt-10 overflow-hidden pt-14 sm:pt-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4 lg:pt-10">
          <h2 className="font-display text-[2.75rem] leading-[1.08] font-bold uppercase sm:text-6xl">Follow the Docket</h2>
          <p className="mt-5 text-base leading-relaxed text-[#D9D0C1] sm:text-lg">
            Daily dispatches, policy explainers, and new drop previews.
          </p>
          <div className="mt-6">
            <p className="text-[15px] text-[#D9D0C1]">Also on</p>
            <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
              {ALSO_ON.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold text-[#F4F0E8] underline decoration-[#FF5A1F] decoration-2 underline-offset-[5px] hover:text-[#D9D0C1]"
                  >
                    {s.name}
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <ul className="sz-drawer lg:col-span-8">
          {SOCIAL_CHANNELS.map((c, i) => (
            <li key={c.name}>
              <a href={c.url} target="_blank" rel="noopener noreferrer" className="sz-folder" style={{ '--i': i % 3 } as React.CSSProperties}>
                <span className="sz-tab font-display text-xl font-bold uppercase sm:text-2xl">{c.name}</span>
                <span className="sz-card">
                  <span className="flex items-center justify-between gap-3 text-lg font-semibold sm:text-xl">
                    {c.handle}
                    <ArrowUpRight className="h-6 w-6 shrink-0" aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 block text-base">{c.note}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  </div>
);

const LINE = 30;

/** Each item added feeds one more line out of the till. The newest line and the total stay by the slot. */
const Till: React.FC = () => {
  const [count, setCount] = useState(2);
  const [texas, setTexas] = useState(false);
  const paper = useRef<HTMLDivElement>(null);
  const was = useRef(count);

  const total = count * 3;
  const lpp = texas ? count * 1.5 : total;
  const tfdp = texas ? count * 1.5 : 0;

  useLayoutEffect(() => {
    const fed = count - was.current;
    was.current = count;
    if (!fed || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    paper.current?.animate([{ transform: `translateY(${fed * LINE}px)` }, { transform: 'none' }], {
      duration: 260,
      easing: 'steps(6)',
    });
  }, [count]);

  return (
    <div className="mx-auto -mt-6 max-w-[430px] lg:mt-0">
      <div className="sz-feed">
        <div ref={paper} className="sz-receipt px-4 pt-7 pb-4 font-mono text-[15px] text-[#17130E] sm:px-5">
          <ul>
            {Array.from({ length: count }, (_, i) => (
              <li key={i} className="flex items-center justify-between gap-2 whitespace-nowrap" style={{ height: LINE }}>
                <span>Item {i + 1}</span>
                <span>{texas ? '$1.50 LPP + $1.50 TFDP' : '$3.00 LPP'}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-2 border-t-2 border-dashed border-[#17130E]/50 pt-2.5" aria-live="polite">
            <div className="flex justify-between py-0.5">
              <dt>Last Prisoner Project</dt>
              <dd>${lpp.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between py-0.5">
              <dt>Texas Fair Defense Project</dt>
              <dd>${tfdp.toFixed(2)}</dd>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-lg font-semibold whitespace-nowrap sm:text-xl">
              <dt>Total Pledged</dt>
              <dd>
                <span key={total} className="sz-count is-inked">
                  ${total.toFixed(2)}
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="sz-till relative px-5 pt-7 pb-5">
        <p className="flex flex-wrap justify-between gap-x-3 text-[15px] text-[#D9D0C1]">
          <span className="font-semibold text-[#F4F0E8]">Impact Estimate Receipt</span>
          <span>Qualifying ($20+)</span>
        </p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-4">
          <div>
            <p className="mb-2 text-[15px]" id="till-count">
              Qualifying Items
            </p>
            <div role="group" aria-labelledby="till-count" className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCount((c) => Math.max(1, c - 1))}
                aria-label="Decrease estimate items"
                className="sz-key w-12"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="w-10 text-center font-mono text-xl font-semibold">{count}</span>
              <button
                type="button"
                onClick={() => setCount((c) => Math.min(20, c + 1))}
                aria-label="Increase estimate items"
                className="sz-key is-go w-12"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div>
            <p className="mb-2 text-[15px]" id="till-type">
              Collection Type
            </p>
            <div role="group" aria-labelledby="till-type" className="flex gap-1.5">
              {[false, true].map((tx) => (
                <button
                  key={String(tx)}
                  type="button"
                  onClick={() => setTexas(tx)}
                  aria-pressed={texas === tx}
                  className="sz-key px-3 text-[15px] font-semibold whitespace-nowrap"
                >
                  {tx ? 'Texas Session' : 'Standard'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
