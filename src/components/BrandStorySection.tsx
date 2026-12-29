import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, HeartHandshake, Minus, Plus, Scale } from 'lucide-react';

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
];

export const BrandStorySection: React.FC = () => {
  const [itemCount, setItemCount] = useState(2);
  const [isTexasDrop, setIsTexasDrop] = useState(false);

  const totalPledge = itemCount * 3;
  const lppShare = isTexasDrop ? itemCount * 1.5 : totalPledge;
  const tfdpShare = isTexasDrop ? itemCount * 1.5 : 0;

  return (
    <>
      {/* Mission & Manifesto */}
      <section
        id="mission"
        className="scroll-mt-24 border-b border-[#26262C] bg-[#0A0A0B] py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs tracking-[0.18em] text-[#FF5A1F] uppercase">
              Manifesto // Docket Series
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[0.98] font-bold text-[#F4F0E8] uppercase sm:text-6xl">
              Wear the
              <br />
              <span className="text-[#FF5A1F]">argument.</span>
            </h2>
            <p className="mt-5 font-mono text-xs tracking-[0.14em] text-[#A8A298] uppercase">
              Rooted in Peace, United in Reform
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7"
          >
            <div className="border border-[#26262C] bg-[#121215] p-6">
              <Scale className="h-5 w-5 text-[#FF5A1F]" />
              <h3 className="mt-4 font-display text-xl font-bold text-[#F4F0E8] uppercase">
                One Argument Per Piece
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A8A298]">
                Every graphic starts with primary sources: statutes, Federal Register filings,
                ballot text, and legislative calendars. No filler slogans.
              </p>
            </div>

            <div className="border border-[#26262C] bg-[#121215] p-6">
              <HeartHandshake className="h-5 w-5 text-[#FF5A1F]" />
              <h3 className="mt-4 font-display text-xl font-bold text-[#F4F0E8] uppercase">
                Heavyweight, Made to Order
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A8A298]">
                Printed on demand through Fourthwall on thick cotton tees, fleece hoodies, and
                structured caps so nothing sits in a landfill waiting on hype.
              </p>
            </div>

            <div className="border border-[#26262C] bg-[#121215] p-6 sm:col-span-2">
              <p className="text-base leading-relaxed text-[#F4F0E8]">
                Schedule Zero is streetwear for people who read the bill. We turn dry public
                dockets into sharp, wearable design built to spark real conversations without
                shouting.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Interactive $3 Charity Impact Calculator */}
      <section
        id="impact"
        className="scroll-mt-24 border-b border-[#26262C] bg-[#121215] py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs tracking-[0.18em] text-[#FF5A1F] uppercase">
              Transparency // Charity Pledge
            </p>
            <h2 className="mt-3 font-display text-4xl font-bold text-[#F4F0E8] uppercase sm:text-5xl">
              $3 per qualifying item
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#A8A298] sm:text-base">
              Every item priced $20 or more pledges $3 directly to reform advocacy. Standard
              catalog pieces go to Last Prisoner Project. Texas Session drops split $1.50 to Last
              Prisoner Project and $1.50 to Texas Fair Defense Project. Items under $20 (stickers,
              bumper stickers, patches, and small prints) are excluded.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="border border-[#26262C] bg-[#0A0A0B] p-6 font-mono">
              <div className="flex items-center justify-between border-b border-dashed border-[#26262C] pb-3 text-[11px] tracking-[0.14em] text-[#A8A298] uppercase">
                <span>Impact Estimate Receipt</span>
                <span className="text-[#FF5A1F]">Qualifying ($20+)</span>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] tracking-[0.12em] text-[#A8A298] uppercase">
                    Qualifying Items
                  </p>
                  <div className="mt-2 flex items-center border border-[#26262C] bg-[#121215]">
                    <button
                      type="button"
                      onClick={() => setItemCount((c) => Math.max(1, c - 1))}
                      aria-label="Decrease estimate items"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#A8A298] hover:text-[#F4F0E8]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold text-[#F4F0E8]">
                      {itemCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setItemCount((c) => Math.min(20, c + 1))}
                      aria-label="Increase estimate items"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#A8A298] hover:text-[#F4F0E8]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] tracking-[0.12em] text-[#A8A298] uppercase">
                    Collection Type
                  </p>
                  <div className="mt-2 flex border border-[#26262C]">
                    <button
                      type="button"
                      onClick={() => setIsTexasDrop(false)}
                      className={`cursor-pointer px-3 py-2 text-[11px] uppercase transition-colors ${
                        !isTexasDrop
                          ? 'bg-[#FF5A1F] font-semibold text-[#0A0A0B]'
                          : 'bg-[#121215] text-[#A8A298] hover:text-[#F4F0E8]'
                      }`}
                    >
                      Standard
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsTexasDrop(true)}
                      className={`cursor-pointer px-3 py-2 text-[11px] uppercase transition-colors ${
                        isTexasDrop
                          ? 'bg-[#FF5A1F] font-semibold text-[#0A0A0B]'
                          : 'bg-[#121215] text-[#A8A298] hover:text-[#F4F0E8]'
                      }`}
                    >
                      Texas Session
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2 border-t border-dashed border-[#26262C] pt-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#A8A298]">Last Prisoner Project</span>
                  <span className="text-[#F4F0E8]">${lppShare.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A8A298]">Texas Fair Defense Project</span>
                  <span className="text-[#F4F0E8]">${tfdpShare.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-[#26262C] pt-3 text-sm font-semibold">
                  <span className="text-[#F4F0E8] uppercase">Total Pledged</span>
                  <span className="text-[#FF5A1F]">${totalPledge.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Ecosystem */}
      <section id="channels" className="scroll-mt-24 border-b border-[#26262C] bg-[#0A0A0B] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#26262C] pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.18em] text-[#FF5A1F] uppercase">
                Channels // Follow the Docket
              </p>
              <h2 className="mt-2 font-display text-4xl font-bold text-[#F4F0E8] uppercase sm:text-5xl">
                Social Ecosystem
              </h2>
            </div>
            <p className="font-mono text-xs text-[#A8A298]">
              Daily dispatches, policy explainers, and new drop previews.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SOCIAL_CHANNELS.map((channel) => (
              <a
                key={channel.name}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col border border-[#26262C] bg-[#121215] p-5 transition-colors hover:border-[#FF5A1F]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl font-bold text-[#F4F0E8] uppercase">
                    {channel.name}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#A8A298] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF5A1F]" />
                </div>
                <span className="mt-1 font-mono text-xs text-[#FF5A1F]">{channel.handle}</span>
                <p className="mt-3 text-xs leading-relaxed text-[#A8A298]">{channel.note}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
