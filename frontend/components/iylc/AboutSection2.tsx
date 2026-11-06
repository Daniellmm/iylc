'use client';

import { useRef } from 'react';
import { gsap, useDrawRules, useGSAP } from './motion';
import ScrollFillText from './ScrollFillText';
import { about } from './iylc-data';

// Tall, square, tall, square down one column and the reverse down the other, so the two never line up.
const tileShapes = [['aspect-[4/5]', 'aspect-square'], ['aspect-square', 'aspect-[4/5]']];

// Two columns of photos in a window. As the page scrolls, the left column rises and the right one sinks,
// and each photo drifts slightly inside its tile for depth. The motion only happens while the visitor is
// scrolling, so it stays under their control. Reduced motion: still photos.
//
// Where the browser supports scroll-driven animations (Chrome, Edge, Android, Safari 26+), CSS runs the motion
// on the compositor, in step with native scrolling: see .about-photos in globals.css. Script-driven motion
// lagged behind the finger on phones, because touch scrolling runs off the main thread. Other browsers get the
// GSAP version, without the per-photo drift on touch screens, and smoothed slightly so it can't judder.
function PhotoColumns({ className = '' }: { className?: string }) {
  const frameRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const columns = gsap.utils.toArray<HTMLElement>('[data-column]', frame);
    // How far each column can travel and still fill the window from top to bottom; CSS reads it as --travel.
    const travel = (column: HTMLElement) => Math.max(column.offsetHeight - frame.clientHeight, 0);
    const measure = () => columns.forEach((column) => column.style.setProperty('--travel', `${travel(column)}px`));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    columns.forEach((column) => observer.observe(column));

    if (!CSS.supports('animation-timeline: view()')) {
      const touch = window.matchMedia('(hover: none)').matches;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const [rising, sinking] = columns;
        const scroll = { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: touch ? 0.4 : true, invalidateOnRefresh: true };
        gsap.fromTo(rising, { y: 0 }, { y: () => -travel(rising), ease: 'none', force3D: true, scrollTrigger: scroll });
        gsap.fromTo(sinking, { y: () => -travel(sinking) }, { y: 0, ease: 'none', force3D: true, scrollTrigger: scroll });
        if (!touch) {
          gsap.utils.toArray<HTMLElement>('[data-column] img', frame).forEach((image) => {
            gsap.fromTo(image, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: scroll });
          });
        }
      });
    }

    return () => observer.disconnect();
  }, { scope: frameRef });

  return (
    <div ref={frameRef} className={`about-photos relative grid h-[26rem] grid-cols-2 gap-3 overflow-hidden rounded-[2rem] sm:h-[34rem] sm:gap-4 lg:h-[40rem] ${className}`}>
      {about.photoColumns.map((photos, columnIndex) => (
        <div key={columnIndex} data-column={columnIndex === 0 ? 'rise' : 'sink'} className="flex flex-col gap-3 self-start will-change-transform sm:gap-4">
          {photos.map((photo, photoIndex) => (
            <div key={photo.src} className={`overflow-hidden rounded-[1.25rem] bg-ink/5 ${tileShapes[columnIndex][photoIndex % 2]}`}>
              <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" className="h-full w-full scale-110 object-cover" />
            </div>
          ))}
        </div>
      ))}
      {/* Soft top and bottom edges. Plain gradients on top are far cheaper to draw than masking the moving photos. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-white to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}

export default function AboutSection2() {
  const pillarsRef = useRef<HTMLDivElement>(null);
  useDrawRules(pillarsRef);

  return (
    <section id="about" data-header-theme="light" className="relative z-10 -mt-10 scroll-mt-16 rounded-t-[2.5rem] bg-white text-ink shadow-[0_-24px_60px_rgba(3,12,24,.35)] sm:-mt-12 sm:rounded-t-[3rem]">
      <div className="container-shell py-20 sm:py-28 lg:py-36">
        <div className="grid gap-12 sm:gap-16 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-7 lg:self-center">
            <h2 className="text-sm font-semibold">About IYLC</h2>
            <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
            <p className="mt-4 max-w-[16rem] text-balance text-sm leading-6 text-ink/60">{about.organiser}</p>
            <ScrollFillText text={about.statement} className="mt-10 text-[clamp(1.85rem,3.9vw,3.5rem)] font-medium leading-[1.1] tracking-[-0.02em] lg:mt-12 lg:tracking-[-0.025em]" />
          </div>
          <PhotoColumns className="lg:col-span-5" />
        </div>

        <div ref={pillarsRef} className="mt-20 grid gap-12 sm:mt-24 md:grid-cols-3 md:gap-8 lg:mt-32">
          {about.pillars.map((pillar) => (
            <article key={pillar.title}>
              <span data-rule aria-hidden="true" className="block h-px origin-left bg-ink/20" />
              <h3 className="mt-6 font-display text-3xl font-bold uppercase leading-[.95] tracking-[0.01em] sm:text-4xl">{pillar.title}</h3>
              <p className="mt-3 max-w-xs text-base leading-7 text-ink/65">{pillar.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
