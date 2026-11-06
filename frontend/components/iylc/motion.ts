import type { RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

// Register once here; every iylc component imports GSAP from this module.
gsap.registerPlugin(ScrollTrigger, useGSAP);

// Draws each [data-rule] line inside `scope` left to right as it scrolls into view; each line has its own trigger.
export function useDrawRules(scope: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      scope.current?.querySelectorAll('[data-rule]').forEach((rule) => {
        gsap.fromTo(rule, { scaleX: 0 }, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: rule, start: 'top 92%', end: 'top 65%', scrub: true },
        });
      });
    });
  }, { scope });
}

export { gsap, ScrollTrigger, useGSAP };
