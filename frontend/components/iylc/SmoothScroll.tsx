'use client';

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';
import { gsap, ScrollTrigger } from './motion';
import { setLenis } from './smooth-scroll';

// Smooths mouse-wheel and trackpad scrolling on the landing page. Touch scrolling stays native, so phones
// keep their own momentum. With reduced motion, Lenis tracks the input 1:1 and jumps instead of gliding.
export default function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      // Snappy: each frame closes 15% of the gap to where the wheel or trackpad is heading, so a scroll is
      // about 90% there in a quarter of a second and settled in about half a second. Smooth, with no long tail.
      lerp: 0.15,
      // Pop-ups scroll natively inside themselves.
      prevent: (node) => node.matches('dialog, [role="dialog"]'),
    });
    setLenis(lenis);

    // One clock for both: Lenis moves the page on GSAP's ticker, and ScrollTrigger reads each new position.
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Pause while a pop-up has locked the page (the partner form locks <html>, registration locks <body>).
    const syncLock = () => {
      const locked = [document.documentElement, document.body].some((element) => element.style.overflow === 'hidden');
      if (locked) lenis.stop();
      else lenis.start();
    };
    const lockObserver = new MutationObserver(syncLock);
    lockObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    lockObserver.observe(document.body, { attributes: true, attributeFilter: ['style'] });

    // In-page links glide to their section instead of jumping. #register opens the registration pop-up and
    // #top has its own handler (scrollToTop), so both are left alone.
    const glideToSection = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      const hash = link?.getAttribute('href');
      if (!hash || hash === '#' || hash === '#register' || hash === '#top') return;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target); // honours each section's scroll-margin-top, so headings clear the header
      history.pushState(null, '', hash);
      // Move keyboard focus with the view, as a normal jump link would.
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
        target.style.outline = 'none';
      }
      target.focus({ preventScroll: true });
    };
    document.addEventListener('click', glideToSection);

    return () => {
      document.removeEventListener('click', glideToSection);
      lockObserver.disconnect();
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
