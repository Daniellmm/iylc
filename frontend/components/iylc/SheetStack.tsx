'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from './motion';

// Holds the first section in place while the second slides up over it, and pushes the
// first section's [data-recede] content back as it is covered.
export default function SheetStack({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const [base, sheet] = Array.from(ref.current?.children ?? []) as HTMLElement[];
    if (!base || !sheet) return;

    // Stick only once the base's bottom reaches the bottom of the screen, so tall content is never hidden.
    const updateStickyTop = () => { base.style.top = `min(0px, calc(100svh - ${base.offsetHeight}px))`; };
    updateStickyTop();
    const observer = new ResizeObserver(updateStickyTop);
    observer.observe(base);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to(base.querySelector('[data-recede]'), {
        scale: 0.94,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: sheet, start: 'top bottom', end: 'top top', scrub: true },
      });
    });

    return () => {
      observer.disconnect();
      mm.revert();
    };
  }, { scope: ref });

  // z-10 like every other section, so it covers the footer waiting underneath at the bottom of the screen (see Footer2).
  return <div ref={ref} className="relative z-10 [&>*:first-child]:sticky">{children}</div>;
}
