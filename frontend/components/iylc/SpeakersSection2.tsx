'use client';

import { useRef } from 'react';
import { PillLink } from './ConferenceAtoms2';
import { gsap, useGSAP } from './motion';
import { portal, speakers } from './iylc-data';

export default function SpeakersSection2() {
  const portraitRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Colour returns as the portrait reaches the middle of the screen: a quiet nod to the theme, Revivals.
      gsap.fromTo('[data-mono]', { opacity: 1 }, {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: portraitRef.current, start: 'top 75%', end: 'center 50%', scrub: true },
      });
    });
  }, { scope: portraitRef });

  const { portrait, hosts, guests } = speakers;

  return (
    <section id="speakers" data-header-theme="light" className="relative z-10 -mt-10 scroll-mt-16 rounded-t-[2.5rem] bg-white text-ink sm:-mt-12 sm:rounded-t-[3rem]">
      <div className="container-shell py-20 sm:py-28 lg:py-36">
        <p className="text-sm font-semibold">Speakers</p>
        <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
        <h2 className="mt-6 font-display text-[clamp(3rem,7vw,6.5rem)] font-bold uppercase leading-[.88] tracking-[-0.015em]">Meet the hosts</h2>

        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 lg:mt-16 lg:grid-cols-[1fr_minmax(0,34rem)_1fr] lg:items-center lg:gap-x-10">
          {/* The portrait's white background is the page's white, so the hosts stand on the page itself. */}
          {/* Capped so it never outgrows a tablet or a sideways phone. */}
          <div ref={portraitRef} className="relative col-span-2 mx-auto w-full max-w-[min(34rem,62svh)] lg:col-span-1 lg:col-start-2 lg:row-start-1">
            <img src={portrait.src} alt={portrait.alt} width={portrait.width} height={portrait.height} loading="lazy" decoding="async" className="h-auto w-full" />
            <img src={portrait.src} alt="" aria-hidden="true" data-mono width={portrait.width} height={portrait.height} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full opacity-0 grayscale" />
            {/* Soften the photo's cropped edges into the page. */}
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-white" />
            <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[10%] bg-gradient-to-r from-white" />
            <div aria-hidden="true" className="absolute inset-y-0 right-0 w-[10%] bg-gradient-to-l from-white" />
          </div>
          {hosts.map((host, index) => (
            <div key={host.name} className={`lg:row-start-1 ${index === 0 ? 'lg:col-start-1 lg:text-right' : 'lg:col-start-3'}`}>
              <span aria-hidden="true" className={`block h-px w-10 bg-ink/25 ${index === 0 ? 'lg:ml-auto' : ''}`} />
              <h3 className="mt-4 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold uppercase leading-[.92] tracking-[-0.005em]">{host.name}</h3>
              <p className="mt-3 text-balance text-sm leading-6 text-ink/60">{host.role}</p>
            </div>
          ))}
        </div>

        <div data-header-theme="dark" className="mt-16 grid gap-6 rounded-[2rem] bg-ink p-8 text-white sm:p-12 lg:mt-24 lg:grid-cols-12 lg:gap-x-8 lg:p-16">
          <p className="text-sm font-semibold text-white/70 lg:col-span-4">{guests.label}</p>
          <div className="lg:col-span-8">
            <h3 className="font-display text-[clamp(2.25rem,4.5vw,4rem)] font-bold uppercase leading-[.9] tracking-[-0.01em]">{guests.title}</h3>
            <p className="mt-5 max-w-lg text-base leading-7 text-white/70">{guests.text}</p>
            <PillLink href={portal.register} className="mt-8">Register free</PillLink>
          </div>
        </div>
      </div>
    </section>
  );
}
