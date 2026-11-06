'use client';

import { useRef, useState, type ReactNode } from 'react';
import { PillArrow, focusRing } from './ConferenceAtoms2';
import PartnerDialog from './PartnerDialog';
import ScrollFillText from './ScrollFillText';
import { involved } from './iylc-data';

// Each card's control stretches an invisible ::after over the whole card, so a tap anywhere on it counts.
// The press scale lives on the inner face: a transform on the control itself would shrink that overlay mid-press.
const actionClass = `group/action mt-8 inline-flex rounded-full after:absolute after:inset-0 after:rounded-[2rem] ${focusRing}`;

function ActionFace({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-3 rounded-full bg-coral py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white transition-[background-color,transform] duration-100 ease-out group-active/action:scale-[.97] [@media(hover:hover)]:group-hover/action:bg-[#b9382d]">
      {children}
      <PillArrow groupName="action" />
    </span>
  );
}

const cardClass = 'relative flex min-h-[21rem] flex-col justify-between gap-12 rounded-[2rem] p-7 sm:p-10 lg:min-h-[28rem]';
// Narrow enough that both titles break onto two lines, so they line up across the pair.
const cardTitleClass = 'max-w-[6em] text-balance font-display text-[clamp(3rem,5.5vw,5.25rem)] font-bold uppercase leading-[.88] tracking-[-0.01em]';

export default function InvolvedSection2() {
  const [partnerOpen, setPartnerOpen] = useState(false);
  const partnerButtonRef = useRef<HTMLButtonElement>(null);
  const { volunteer, partner } = involved;

  return (
    <section id="get-involved" data-header-theme="light" className="relative z-10 -mt-10 scroll-mt-16 rounded-t-[2.5rem] bg-white text-black sm:-mt-12 sm:rounded-t-[3rem]">
      <div className="container-shell py-20 sm:py-28 lg:py-36">
        <h2 className="text-sm font-semibold">Get involved</h2>
        <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
        <ScrollFillText text={involved.title} className="mt-8 max-w-4xl font-display text-[clamp(3.25rem,9vw,8.5rem)] font-bold uppercase leading-[.86] tracking-[-0.02em]" />

        <div className="mt-14 grid gap-4 md:grid-cols-2 md:gap-6 lg:mt-20">
          <article className={`${cardClass} bg-black/[.04]`}>
            <p className="text-sm font-semibold">{volunteer.label}</p>
            <div>
              <h3 className={cardTitleClass}>{volunteer.title}</h3>
              <p className="mt-4 max-w-sm text-pretty text-base leading-7 text-black/65">{volunteer.text}</p>
              <a href={volunteer.href} target="_blank" rel="noopener noreferrer" className={actionClass}>
                <ActionFace>{volunteer.action}<span className="sr-only">(opens the volunteer form in a new tab)</span></ActionFace>
              </a>
            </div>
          </article>

          <article data-header-theme="dark" className={`${cardClass} bg-ink text-white`}>
            <p className="text-sm font-semibold">{partner.label}</p>
            <div>
              <h3 className={cardTitleClass}>{partner.title}</h3>
              <p className="mt-4 max-w-sm text-pretty text-base leading-7 text-white/70">{partner.text}</p>
              <button ref={partnerButtonRef} type="button" aria-haspopup="dialog" onClick={() => setPartnerOpen(true)} className={actionClass}>
                <ActionFace>{partner.action}</ActionFace>
              </button>
            </div>
          </article>
        </div>
      </div>
      <PartnerDialog open={partnerOpen} onClose={() => setPartnerOpen(false)} originRef={partnerButtonRef} />
    </section>
  );
}
