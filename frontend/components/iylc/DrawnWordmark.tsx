'use client';

import { Fragment, useEffect, useState, type CSSProperties } from 'react';
import { wordmark } from './wordmark-glyphs';

// When each letter starts and how long it takes, so they trace in out of step rather than left to right.
const timing = [
  { delay: 0.2, duration: 1.5 },
  { delay: 0.55, duration: 1.25 },
  { delay: 0.05, duration: 1.6 },
  { delay: 0.7, duration: 0.95 },
  { delay: 0.35, duration: 1.45 },
  { delay: 0.15, duration: 1.4 },
  { delay: 0.6, duration: 1.15 },
  { delay: 0.4, duration: 1.3 },
];

// Waits for the page to settle before drawing. Tracing a line is redrawn on the main thread every frame, so
// starting during page start-up (React taking over the page, scroll effects being set up) made it stutter.
// It starts once the browser is idle after load, and never later than two seconds.
function useSettled() {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let idle = 0;
    const start = () => setSettled(true);
    const whenIdle = () => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(start, { timeout: 600 });
      else idle = window.setTimeout(start, 120); // Safari has no requestIdleCallback
    };
    const cap = window.setTimeout(start, 2000);
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
    return () => {
      window.clearTimeout(cap);
      window.removeEventListener('load', whenIdle);
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, []);

  return settled;
}

// The wordmark as real letter outlines. Each outline traces itself in from its own starting point (set in
// scripts/build-wordmark.mjs), then fills as the line fades. Each letter's fill and line are separate SVG
// layers, so the fades run on the compositor. Styles and the reduced-motion version live with .wordmark-drawn
// in globals.css. Sized in em, like the text it replaces: give it the old font-size classes.
export default function DrawnWordmark({ className = '' }: { className?: string }) {
  const drawing = useSettled();

  return (
    <span
      aria-hidden="true"
      className={`wordmark-drawn relative block ${drawing ? 'is-drawing' : ''} ${className}`}
      style={{ height: `${wordmark.heightEm}em`, width: `${wordmark.widthEm}em` }}
    >
      {wordmark.letters.map((letter, index) => {
        const { delay, duration } = timing[index % timing.length];
        const pace = { '--draw-delay': `${delay}s`, '--draw-duration': `${duration}s` } as CSSProperties;
        return (
          <Fragment key={`${letter.char}-${index}`}>
            <svg viewBox={wordmark.viewBox} className="wm-fill absolute inset-0 h-full w-full overflow-visible" style={pace}>
              <path d={letter.d} fill="currentColor" fillRule="evenodd" />
            </svg>
            <svg viewBox={wordmark.viewBox} className="wm-line absolute inset-0 h-full w-full overflow-visible" style={pace}>
              <path d={letter.d} pathLength={1} fill="none" stroke="currentColor" strokeWidth={9} strokeLinejoin="round" />
            </svg>
          </Fragment>
        );
      })}
    </span>
  );
}
