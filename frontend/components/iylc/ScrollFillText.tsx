'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from './motion';

// The site's signature move: words fill in 1:1 with scroll and empty again when scrolling back.
// Screen readers get the sentence whole; the per-word spans are visual only.
export default function ScrollFillText({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(' ');

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-word]', { opacity: 0.15 }, {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: ref.current, start: 'top 85%', end: 'bottom 65%', scrub: true },
      });
    });
  }, { scope: ref });

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{words.map((word, index) => <span key={`${word}-${index}`} data-word>{word}{index < words.length - 1 ? ' ' : ''}</span>)}</span>
    </p>
  );
}
