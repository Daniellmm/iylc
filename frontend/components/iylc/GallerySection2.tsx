'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowIcon, focusRing, pressable } from './ConferenceAtoms2';
import { gallery } from './iylc-data';

// Native horizontal scrolling with snap points: the browser supplies 1:1 tracking, momentum,
// snapping and edge bounce. The buttons and counter only read and nudge that scroll position.
export default function GallerySection2() {
  const stripRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ current: 0, atStart: true, atEnd: false });
  const { photos } = gallery;

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const items = Array.from(strip.querySelectorAll<HTMLElement>('[data-photo]'));
      // The first photo's offset is the strip's inset (scroll-padding reads back as an unresolved max()).
      const inset = items[0]?.offsetLeft ?? 0;
      const distances = items.map((item) => Math.abs(item.offsetLeft - inset - strip.scrollLeft));
      const atEnd = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
      // The last photo can't reach the snap edge, so the end of the strip counts as the last photo.
      const current = atEnd ? items.length - 1 : distances.indexOf(Math.min(...distances));
      setPosition({ current, atStart: strip.scrollLeft <= 2, atEnd });
    };
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    strip.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      strip.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  const goTo = (index: number) => {
    const strip = stripRef.current;
    const items = strip?.querySelectorAll<HTMLElement>('[data-photo]');
    const target = items?.[index];
    if (!strip || !items || !target) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    strip.scrollTo({ left: target.offsetLeft - items[0].offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const stepButton = `grid h-11 w-11 place-items-center rounded-full border border-white/25 disabled:pointer-events-none disabled:opacity-30 [@media(hover:hover)]:hover:bg-white/10 ${pressable} ${focusRing}`;

  return (
    <section id="gallery" data-header-theme="black" className="relative z-10 -mt-10 scroll-mt-16 rounded-t-[2.5rem] bg-black py-20 text-white sm:-mt-12 sm:rounded-t-[3rem] sm:py-28 lg:py-36">
      <div className="container-shell flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="text-sm font-semibold">Gallery</p>
          <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
          <h2 className="mt-6 max-w-3xl font-display text-[clamp(3rem,7vw,6.5rem)] font-bold uppercase leading-[.88] tracking-[-0.015em]">{gallery.title}</h2>
        </div>
        <div className="flex items-center gap-3">
          <p aria-live="polite" className="mr-2 text-sm font-medium tabular-nums text-white/60">{position.current + 1} / {photos.length}</p>
          <button type="button" aria-label="Previous photo" disabled={position.atStart} onClick={() => goTo(position.current - 1)} className={stepButton}><ArrowIcon className="h-4 w-4 -rotate-[135deg]" /></button>
          <button type="button" aria-label="Next photo" disabled={position.atEnd} onClick={() => goTo(position.current + 1)} className={stepButton}><ArrowIcon className="h-4 w-4 rotate-45" /></button>
        </div>
      </div>

      {/* Starts on the page's content edge and runs off the right of the screen, so the next photo always peeks in. */}
      <div ref={stripRef} tabIndex={0} role="region" aria-label="Gallery photos" data-lenis-prevent-horizontal className={`relative mt-12 snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-pl-[max(1rem,calc((100%-1180px)/2))] [scrollbar-width:none] lg:mt-16 [&::-webkit-scrollbar]:hidden ${focusRing}`}>
        <ul className="flex w-max gap-4 px-[max(1rem,calc((100%-1180px)/2))] sm:gap-6">
          {photos.map((photo) => (
            <li key={photo.src} data-photo className="shrink-0 snap-start">
              <figure>
                <div className="h-64 max-w-[85vw] overflow-hidden rounded-[1.5rem] bg-white/5 sm:h-80 lg:h-96" style={{ aspectRatio: `${photo.width} / ${photo.height}` }}>
                  <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                </div>
                <figcaption className="mt-3 text-sm font-medium text-white/70">{photo.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
