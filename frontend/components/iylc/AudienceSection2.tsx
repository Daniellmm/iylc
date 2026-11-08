'use client';

import { useRef } from 'react';
import { PillLink } from './ConferenceAtoms2';
import { gsap, useGSAP } from './motion';
import { audience, portal } from './iylc-data';

export default function AudienceSection2() {
  const listRef = useRef<HTMLUListElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Like lyrics following a song: each group brightens as it crosses the middle of the screen, then falls back.
      listRef.current?.querySelectorAll('[data-audience-title]').forEach((title) => {
        gsap.timeline({ scrollTrigger: { trigger: title, start: 'top 80%', end: 'bottom 20%', scrub: true } })
          .fromTo(title, { opacity: 0.4 }, { opacity: 1, ease: 'none' })
          .to(title, { opacity: 1, duration: 0.3 })
          .to(title, { opacity: 0.4, ease: 'none' });
      });
    });
  }, { scope: listRef });

  return (
    <section id="audience" data-header-theme="black" className="relative z-10 -mt-10 scroll-mt-16 rounded-t-[2.5rem] bg-black text-white sm:-mt-12 sm:rounded-t-[3rem]">
      <div className="container-shell grid gap-12 py-20 sm:py-28 lg:grid-cols-12 lg:gap-x-8 lg:py-36">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <h2 className="font-display text-[clamp(3rem,6vw,5.5rem)] font-bold uppercase leading-[.88] tracking-[-0.015em]">Who should attend</h2>
            <p className="mt-6 max-w-xs text-balance text-base leading-7 text-white/65">{audience.intro}</p>
            <PillLink href={portal.register} className="mt-8">Register free</PillLink>
          </div>
        </div>

        <ul ref={listRef} className="lg:col-span-8 lg:col-start-5">
          {audience.groups.map((group) => (
            <li key={group.title} className="border-t border-white/15 py-8 last:border-b sm:py-10">
              <h3 data-audience-title className="font-display text-[clamp(2rem,4.2vw,3.5rem)] font-bold uppercase leading-[.92] tracking-[-0.01em]">{group.title}</h3>
              <p className="mt-3 max-w-xl text-base leading-7 text-white/60">{group.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
