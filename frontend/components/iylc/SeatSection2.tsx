'use client';

import { Fragment, useRef } from 'react';
import { PillLink } from './ConferenceAtoms2';
import { gsap, useGSAP } from './motion';
import { iylc, portal, seat } from './iylc-data';
import { useDaysUntil } from './useDaysUntil';

// The delegate pass: a familiar picture of "you're in", built from the same event data as the rest of the page.
function DelegatePass() {
  const days = useDaysUntil(iylc.startsAt);

  return (
    <div className="relative flex overflow-hidden rounded-[1.75rem] bg-white text-black shadow-[0_50px_120px_-50px_rgba(207,68,55,.55)]">
      <div className="min-w-0 flex-1 p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/50">Delegate pass</p>
        <p className="mt-4 font-display text-2xl font-bold uppercase leading-none sm:text-3xl">IYLC {iylc.year}</p>
        <p className="font-display text-[clamp(3.25rem,9vw,5.5rem)] font-bold uppercase leading-[.84] tracking-[-0.02em] text-coral">{iylc.theme}</p>
        <dl className="mt-8 grid gap-4 text-sm leading-5 sm:mt-10">
          <div>
            <dt className="text-black/50">Date</dt>
            <dd className="mt-0.5 font-semibold"><time dateTime={iylc.startsAt}>{iylc.dateLabel}</time></dd>
          </div>
          <div>
            <dt className="text-black/50">Time</dt>
            <dd className="mt-0.5 font-semibold">{iylc.timeLabel} WAT</dd>
          </div>
          <div>
            <dt className="text-black/50">Venue</dt>
            <dd className="mt-0.5 text-balance font-semibold">{iylc.venue}, {iylc.venueArea}</dd>
          </div>
        </dl>
      </div>

      {/* The tear line: a row of punched holes, with a notch cut from each edge. */}
      <div aria-hidden="true" className="relative w-[2px] shrink-0 bg-[linear-gradient(to_bottom,#000_50%,transparent_0)] bg-[length:2px_10px]">
        <span className="absolute -top-3 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full bg-black" />
        <span className="absolute -bottom-3 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full bg-black" />
      </div>

      <div className="flex w-24 shrink-0 flex-col justify-between bg-coral p-4 text-white sm:w-36 sm:p-6">
        <p className="font-display text-2xl font-bold uppercase leading-[.9] sm:text-3xl">Admit<br />one</p>
        <p className="font-display text-3xl font-bold uppercase leading-none sm:text-4xl">Free</p>
        <p className="leading-none">
          <strong className={`block font-display text-4xl font-bold tabular-nums transition-opacity duration-300 sm:text-5xl ${days === null ? 'opacity-0' : 'opacity-100'}`}>{days ?? '00'}</strong>
          <span className="mt-1 block text-xs font-medium text-white/80">{days === 1 ? 'day to go' : 'days to go'}</span>
        </p>
      </div>
    </div>
  );
}

export default function SeatSection2() {
  const passRef = useRef<HTMLDivElement>(null);

  // The pass rises and straightens as it comes into view, 1:1 with the scroll. Reduced motion: it simply sits flat.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // A gentler tilt on phones, where the pass is nearly as wide as the screen.
      gsap.fromTo(passRef.current, { rotate: () => (window.matchMedia('(min-width: 640px)').matches ? -7 : -3), yPercent: 14 }, {
        rotate: 0,
        yPercent: 0,
        ease: 'none',
        scrollTrigger: { trigger: passRef.current, start: 'top 100%', end: 'top 40%', scrub: true, invalidateOnRefresh: true },
      });
    });
  }, { scope: passRef });

  return (
    // Rounded at the bottom as well: it lifts off the footer like a sheet.
    <section id="register" data-header-theme="black" className="relative z-10 -mt-10 scroll-mt-16 rounded-[2.5rem] bg-black text-white sm:-mt-12 sm:rounded-[3rem]">
      <div className="container-shell grid gap-12 py-20 sm:py-28 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-10 lg:py-36">
        <div className="lg:col-span-5 lg:row-start-1 lg:self-end">
          <h2 className="text-sm font-semibold">Secure your seat</h2>
          <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
          <p className="mt-8 font-display text-[clamp(3.25rem,8vw,7rem)] font-bold uppercase leading-[.86] tracking-[-0.02em]">{seat.title}</p>
          <p className="mt-6 max-w-md text-base leading-7 text-white/70">
            {seat.text.map((sentence, index) => (
              <Fragment key={sentence}>{index > 0 && ' '}<span className="inline-block">{sentence}</span></Fragment>
            ))}
          </p>
        </div>

        <div ref={passRef} className="w-full max-w-[34rem] origin-bottom-left justify-self-center lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center lg:justify-self-end">
          <DelegatePass />
        </div>

        <div className="lg:col-span-5 lg:row-start-2 lg:self-start">
          <PillLink href={portal.register}>{seat.action}</PillLink>
          {/* A bulleted column on phones; one line with dots between on wider screens. */}
          <ul className="mt-6 flex flex-col gap-1.5 text-sm text-white/70 sm:flex-row sm:flex-wrap sm:gap-x-3">
            {seat.facts.map((fact, index) => (
              <li key={fact} className="flex items-center gap-3">
                <span aria-hidden="true" className={`h-1 w-1 shrink-0 rounded-full bg-white/40 ${index === 0 ? 'sm:hidden' : ''}`} />
                {fact}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-pretty text-sm text-white/50">{seat.returning}</p>
        </div>
      </div>
    </section>
  );
}
