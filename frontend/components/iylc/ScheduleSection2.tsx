'use client';

import { useRef } from 'react';
import { ArrowIcon, focusRing, pressable } from './ConferenceAtoms2';
import { useDrawRules } from './motion';
import ScrollFillText from './ScrollFillText';
import { eventJsonLd, googleCalendarUrl } from './calendar';
import { iylc, schedule } from './iylc-data';

function CalendarIcon() {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="3.5" width="11" height="10" rx="2" /><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" /></svg>;
}

export default function ScheduleSection2() {
  const detailsRef = useRef<HTMLDListElement>(null);
  useDrawRules(detailsRef);

  const details = [
    {
      term: 'Time',
      value: (
        <>
          <span className="font-display text-4xl font-bold uppercase leading-none sm:text-5xl"><time dateTime={iylc.startsAt}>{iylc.startTimeLabel}</time> – <time dateTime={iylc.endsAt}>{iylc.endTimeLabel}</time></span>
          <span className="mt-2 block text-sm text-white/60">{iylc.timeZoneLabel}</span>
        </>
      ),
    },
    { term: 'Where', value: <span className="text-lg leading-7">{iylc.venue}<br />{iylc.venueArea}</span> },
    { term: 'Programme', value: <span className="text-base leading-7 text-white/70">{schedule.programme}</span> },
  ];

  return (
    <section id="schedule" data-header-theme="black" className="relative z-10 -mt-10 scroll-mt-16 rounded-t-[2.5rem] bg-black text-white sm:-mt-12 sm:rounded-t-[3rem]">
      <div className="container-shell py-20 sm:py-28 lg:py-36">
        <h2 className="text-sm font-semibold">Schedule</h2>
        <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
        <ScrollFillText text={schedule.dayLabel} className="mt-8 max-w-5xl font-display text-[clamp(3.5rem,12vw,11rem)] font-bold uppercase leading-[.84] tracking-[-0.02em]" />

        <dl ref={detailsRef} className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8 lg:mt-24">
          {details.map((detail) => (
            <div key={detail.term}>
              <dt className="text-sm font-semibold text-white/60">
                <span data-rule aria-hidden="true" className="mb-6 block h-px origin-left bg-white/25" />
                {detail.term}
              </dt>
              <dd className="mt-3 max-w-xs text-balance">{detail.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:mt-16">
          <a href={googleCalendarUrl} className={`inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black [@media(hover:hover)]:hover:bg-white/85 ${pressable} ${focusRing}`}><CalendarIcon />Add to calendar<span className="sr-only">(downloads a calendar file)</span></a>
          <a href={iylc.mapsUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold text-white [@media(hover:hover)]:hover:border-white/50 ${pressable} ${focusRing}`}>Get directions<ArrowIcon className="h-4 w-4" /><span className="sr-only">(opens Google Maps in a new tab)</span></a>
          {/* <a href="/iylc-2027.ics" target="_blank" rel="noopener noreferrer" className={`self-center rounded-full px-3 py-2 text-sm font-semibold text-white/70 underline decoration-white/30 underline-offset-4 [@media(hover:hover)]:hover:text-white sm:ml-2 ${focusRing}`}>or add to Google Calendar<span className="sr-only">(opens in a new tab)</span></a> */}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }} />
    </section>
  );
}
