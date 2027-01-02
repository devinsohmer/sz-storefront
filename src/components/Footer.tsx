import React from 'react';

const STORE = 'https://checkout.schedulezero.store';

const LINKS = [
  {
    title: 'On this page',
    links: [
      ['Catalog', '#catalog'],
      ['Mission', '#mission'],
      ['Impact', '#impact'],
      ['Channels', '#channels'],
    ],
  },
  {
    title: 'Store & Help',
    links: [
      ['Impact Ledger', `${STORE}/pages/impact`],
      ['Become a Member', `${STORE}/pages/become-a-member`],
      ['Returns & FAQ', `${STORE}/pages/returns-faq`],
      ['Contact', `${STORE}/contact`],
      ['Privacy Policy', `${STORE}/pages/privacy-policy`],
      ['Terms of Service', `${STORE}/pages/terms-of-service`],
    ],
  },
];

/** The front of the drawer the folders stand in, with its label. */
export const Footer: React.FC = () => (
  <footer className="sz-front relative text-[#F4F0E8]">
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-9 px-4 pt-12 pb-10 sm:px-6 md:grid-cols-12 md:gap-8 lg:px-8 lg:pt-16">
      <div className="col-span-2 md:col-span-6">
        <div className="sz-label max-w-[440px]">
          <div className="sz-label-card px-6 py-5 text-[#17130E]">
            <p className="font-display text-[2rem] leading-tight font-bold uppercase">
              Schedule <span className="sz-line is-inked">Zero</span>
            </p>
            <p className="mt-2 text-base leading-relaxed">Streetwear for people who read the bill. Wear the argument.</p>
            <p className="mt-1 text-base">Rooted in Peace, United in Reform</p>
          </div>
        </div>
      </div>

      {LINKS.map((group) => (
        <nav key={group.title} aria-label={group.title} className="md:col-span-3">
          <h2 className="font-display text-xl font-bold uppercase">{group.title}</h2>
          <ul className="mt-1">
            {group.links.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="flex min-h-11 items-center text-base underline-offset-4 hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-x-8 border-t border-[#F4F0E8]/20 pt-4 text-[15px] col-span-2 md:col-span-12">
        <a
          href="mailto:hello@schedulezero.store"
          className="flex min-h-11 items-center text-base font-semibold underline decoration-[#FF5A1F] decoration-2 underline-offset-[5px]"
        >
          hello@schedulezero.store
        </a>
        <p className="text-[#D9D0C1]">
          {'\u00a9'} {new Date().getFullYear()} Schedule Zero. Catalog &amp; checkout powered by Fourthwall.
        </p>
      </div>
    </div>
  </footer>
);
