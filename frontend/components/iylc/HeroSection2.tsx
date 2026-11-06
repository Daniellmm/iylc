'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { PillLink, focusRing, pressable } from './ConferenceAtoms2';
import DrawnWordmark from './DrawnWordmark';
import { heroImages, heroTaglines, iylc } from './iylc-data';
import { useDaysUntil } from './useDaysUntil';

// Walks the highlight down the taglines and round again, one line every 2.2s. It pauses while the lines are
// scrolled out of view, while the tab is hidden, and while the pointer rests on them, so it never runs unseen
// and can be held still. Reduced motion: no cycling; it rests on the last line.
function useActiveLine(count: number, ref: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(count - 1);
      return;
    }
    let timer = 0;
    let inView = true;
    let held = false;
    const schedule = () => {
      window.clearTimeout(timer);
      if (inView && !held && !document.hidden) {
        timer = window.setTimeout(() => {
          setActive((line) => (line + 1) % count);
          schedule();
        }, 2200);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    });
    const hold = () => {
      held = true;
      schedule();
    };
    const release = () => {
      held = false;
      schedule();
    };
    if (element) {
      observer.observe(element);
      element.addEventListener('pointerenter', hold);
      element.addEventListener('pointerleave', release);
    }
    document.addEventListener('visibilitychange', schedule);
    schedule();
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      element?.removeEventListener('pointerenter', hold);
      element?.removeEventListener('pointerleave', release);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [count, ref]);

  return active;
}

function FlameIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" /></svg>;
}

export default function HeroSection2() {
  const days = useDaysUntil(iylc.startsAt);
  const taglinesRef = useRef<HTMLDivElement>(null);
  const activeLine = useActiveLine(heroTaglines.length, taglinesRef);

  return (
    <section id="top" data-header-theme="dark" className="relative isolate overflow-hidden bg-ink text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_74%_40%,rgba(207,68,55,.26),transparent_70%),linear-gradient(180deg,rgba(7,29,54,.4)_0%,#071d36_88%)]" />

      {/* Two calm rows: the promise and one photo, then the wordmark and how to come.
          Phones read it in the order that matters: promise, wordmark, how to come, photo. */}
      <div data-recede className="container-shell grid grid-cols-1 gap-y-12 mb-6 pb-16 pt-32 sm:gap-y-14 sm:pb-20 sm:pt-36 lg:min-h-[100svh] lg:grid-cols-12 lg:content-between lg:gap-x-8 lg:gap-y-10 lg:pb-16 lg:pt-36">
        <div className="lg:col-span-6 lg:row-start-1 lg:self-center">
          <div ref={taglinesRef} className="space-y-3 font-display text-[clamp(1.6rem,6.5vw,2.25rem)] font-semibold uppercase leading-[1.02] lg:space-y-4 lg:text-[clamp(1.75rem,2.6vw,2.5rem)]">
            {heroTaglines.map((line, index) => <p key={line} className={`transition-colors duration-700 ${index === activeLine ? 'text-cream' : 'text-sky/40'}`}>{line}</p>)}
          </div>
          <div className="mt-10 hidden items-center gap-4 lg:flex">
            <div className="flex -space-x-3">
              {heroImages.hosts.map((host) => <img key={host.src} src={host.src} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-ink" />)}
            </div>
            <p className="text-sm leading-5 text-sky/70">Hosted by Rev. Samson<br />& Rev. Stella Ajetomobi</p>
          </div>
        </div>

        <figure className="relative order-3 aspect-[4/3] overflow-hidden rounded-[2rem] bg-navy sm:aspect-[16/9] lg:order-none lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:aspect-[4/3] lg:self-center">
          <img src={heroImages.feature.src} alt={heroImages.feature.alt} className="h-full w-full object-cover grayscale contrast-[1.15]" />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,rgba(7,29,54,.6))]" />
          <p className="absolute bottom-4 left-4 inline-flex items-center gap-2.5 rounded-full bg-ink/70 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-white backdrop-blur-md sm:bottom-5 sm:left-5 [@media(prefers-reduced-transparency:reduce)]:bg-ink [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-coral"><FlameIcon /></span>
            <span><strong className={`tabular-nums transition-opacity duration-300 ${days === null ? 'opacity-0' : 'opacity-100'}`}>{days ?? '00'}</strong> {days === 1 ? 'day' : 'days'} to go</span>
          </p>
        </figure>

        <h1 className="order-1 lg:order-none lg:col-span-8 lg:row-start-2 lg:self-end">
          {/* The conference's full name, so "IYLC" is never left unexplained: as prominent as the theme beneath it. */}
          <span className="block max-w-[22ch] text-balance font-display text-[clamp(1.6rem,6.5vw,2.75rem)] font-bold uppercase leading-[.95] tracking-[0.005em] text-coral">{iylc.name} {iylc.year}</span>
          <span className="sr-only">{iylc.theme}</span>
          <span className="mt-4 block text-[31vw] text-cream lg:mt-5 lg:text-[clamp(5.5rem,17vw,16rem)]"><DrawnWordmark /></span>
        </h1>

        <div className="order-2 lg:order-none lg:col-span-4 lg:col-start-9 lg:row-start-2 lg:self-end lg:pb-2">
          <p className="font-semibold text-white">{iylc.dateLabel}, {iylc.timeLabel}</p>
          <p className="mt-1 text-sm leading-6 text-sky/65">{iylc.venue}<br />{iylc.venueArea}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <PillLink href="#register" className="justify-between sm:justify-start">Register free</PillLink>
            <a href="#schedule" className={`inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white/85 [@media(hover:hover)]:hover:border-white/40 [@media(hover:hover)]:hover:text-white ${pressable} ${focusRing}`}>See the schedule</a>
          </div>
        </div>
      </div>
    </section>
  );
}
