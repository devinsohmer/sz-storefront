import React from 'react';
import { Mail } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0A0A0B] py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center border border-[#FF5A1F] font-mono text-xs font-semibold text-[#FF5A1F]">
              0
            </span>
            <span className="font-display text-xl font-bold tracking-[0.06em] text-[#F4F0E8] uppercase">
              Schedule <span className="text-[#FF5A1F]">Zero</span>
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm text-[#A8A298]">
            Streetwear for people who read the bill. Wear the argument.
          </p>
          <p className="mt-1 font-mono text-[11px] tracking-[0.12em] text-[#A8A298]/80 uppercase">
            Rooted in Peace, United in Reform
          </p>
        </div>

        <div className="flex flex-col gap-3 font-mono text-xs text-[#A8A298] lg:items-end">
          <a
            href="mailto:schedulezerostore@gmail.com"
            className="inline-flex items-center gap-2 text-[#F4F0E8] transition-colors hover:text-[#FF5A1F]"
          >
            <Mail className="h-3.5 w-3.5 text-[#FF5A1F]" />
            schedulezerostore@gmail.com
          </a>
          <div className="flex flex-wrap gap-4 text-[11px] uppercase">
            <a href="#catalog" className="hover:text-[#F4F0E8]">
              Catalog
            </a>
            <a href="#mission" className="hover:text-[#F4F0E8]">
              Mission
            </a>
            <a href="#impact" className="hover:text-[#F4F0E8]">
              Impact
            </a>
            <a href="#channels" className="hover:text-[#F4F0E8]">
              Channels
            </a>
          </div>
          <p className="text-[10px] text-[#A8A298]/70">
            (c) {new Date().getFullYear()} Schedule Zero. Catalog &amp; checkout powered by
            Fourthwall.
          </p>
        </div>
      </div>
    </footer>
  );
};
