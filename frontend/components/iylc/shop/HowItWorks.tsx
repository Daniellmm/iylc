'use client';

import { useRef } from 'react';
import { useDrawRules } from '../motion';
import { shop } from '../iylc-data';

// How buying works, start to finish. Black and rounded, so the page lifts off the footer beneath it.
export default function HowItWorks() {
  const stepsRef = useRef<HTMLOListElement>(null);
  useDrawRules(stepsRef);

  return (
    <section data-header-theme="black" className="relative z-10 -mt-10 rounded-[2.5rem] bg-black text-white sm:-mt-12 sm:rounded-[3rem]">
      <div className="container-shell py-20 sm:py-24 lg:py-28">
        <h2 className="text-sm font-semibold">How it works</h2>
        <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
        <ol ref={stepsRef} className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {shop.steps.map((step, index) => (
            <li key={step.title}>
              <span data-rule aria-hidden="true" className="block h-px origin-left bg-white/25" />
              <p className="mt-6 text-sm font-semibold tabular-nums text-coral">{String(index + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 font-display text-3xl font-bold uppercase leading-[.95] sm:text-4xl">{step.title}</h3>
              <p className="mt-3 max-w-xs text-base leading-7 text-white/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
