import type { MouseEvent, ReactNode } from 'react';
import { getLenis } from './smooth-scroll';

// Shared interaction states: an instant press response and one keyboard focus ring for every control.
export const pressable = 'transition-[background-color,border-color,color,transform] duration-100 ease-out active:scale-[.97]';
export const focusRing = 'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/40';

// Text fields in the pop-ups. 16px text so iOS doesn't zoom the page on focus. The border holds 3:1 against
// white so fields stay visible on a dim screen, and turns solid when more contrast is requested.
export const fieldClass = 'mt-2 block w-full rounded-xl border border-black/45 [@media(prefers-contrast:more)]:border-black bg-white px-4 py-3 text-base leading-6 text-black outline-none transition-[border-color,box-shadow] duration-100 placeholder:text-black/35 focus:border-ink focus:ring-4 focus:ring-ink/10 aria-[invalid=true]:border-coral aria-[invalid=true]:focus:ring-coral/15';

// "#top" can't be followed as a plain link: the hero is sticky, so the browser scrolls to where the hero
// is currently pinned rather than to the start of the page. Scroll to 0 instead, then hand keyboard focus
// to the header's home link so Tab carries on from the top.
export function scrollToTop(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if (!event.currentTarget.matches('[data-home-link]')) document.querySelector<HTMLElement>('[data-home-link]')?.focus({ preventScroll: true });
}

// The IYLC flame, from the official logo (public/images/brand). Decorative: it always sits beside "IYLC 2027".
export function IylcMark({ className = 'h-9' }: { className?: string }) {
  return <img src="/images/brand/iylc-mark.webp" alt="" width={234} height={192} className={`w-auto shrink-0 ${className}`} />;
}

// The Men of Issachar Vision logo, for the organiser. Decorative: it always sits beside the ministry's name.
export function Mark() {
  return <img src="/images/miv-logo.png" alt="" className="h-9 w-9 shrink-0 rounded-full object-contain" />;
}

export function ArrowIcon({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" /></svg>;
}

// The cream circle at the end of every coral pill. It turns when its nearest `group` is hovered.
export function PillArrow({ groupName }: { groupName?: 'action' }) {
  const turn = groupName === 'action' ? '[@media(hover:hover)]:group-hover/action:rotate-45' : '[@media(hover:hover)]:group-hover:rotate-45';
  return <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-ink transition-transform duration-300 ${turn}`}><ArrowIcon className="h-4 w-4" /></span>;
}

export function PillLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} className={`group inline-flex items-center gap-3 rounded-full bg-coral py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white [@media(hover:hover)]:hover:bg-[#b9382d] ${pressable} ${focusRing} ${className}`}>
      {children}
      <PillArrow />
    </a>
  );
}
