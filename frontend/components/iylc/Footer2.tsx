'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowIcon, Mark, focusRing, pressable, scrollToTop } from './ConferenceAtoms2';
import { gsap, useGSAP } from './motion';
import { contact, footer, iylc } from './iylc-data';

function copyText(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  // Pages served without HTTPS have no async clipboard, so fall back to a hidden field.
  return new Promise<void>((resolve, reject) => {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    if (copied) resolve();
    else reject(new Error('Copy failed'));
  });
}

// For computers with no email app set up, where "Email us" would open nothing.
function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await copyText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2000);
  };

  return (
    <>
      <button type="button" onClick={copy} className={`relative z-10 min-w-[5.5rem] rounded-full border border-black/20 px-4 py-2.5 text-sm font-semibold [@media(hover:hover)]:hover:border-black/50 ${pressable} ${focusRing}`}>
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Try again' : 'Copy'}
        <span className="sr-only"> email address</span>
      </button>
      <span role="status" className="sr-only">{state === 'copied' ? 'Email address copied' : state === 'failed' ? "Couldn't copy the email address" : ''}</span>
    </>
  );
}

type ContactRow = { label: string; href: string; value: ReactNode; hint?: string; external?: boolean; extra?: ReactNode };

const rows: ContactRow[] = [
  { label: 'Email us', href: `mailto:${contact.email}`, value: <span className="normal-case">{contact.email}</span>, extra: <CopyButton text={contact.email} /> },
  { label: 'Call us', href: contact.phone.href, value: contact.phone.label },
  {
    label: 'Visit',
    href: iylc.mapsUrl,
    external: true,
    hint: '(opens Google Maps in a new tab)',
    value: <>{contact.address[0]}<span className="mt-2 block font-sans text-base font-normal normal-case leading-6 text-black/60">{contact.address[1]}</span></>,
  },
];

// On pages other than home (the shop), section links lead back to the home page. #register stays as it is:
// it opens the registration pop-up wherever that's on the page.
export default function Footer2({ page = 'home' }: { page?: 'home' | 'shop' }) {
  const linkFor = (href: string) => (page !== 'home' && href.startsWith('#') && href !== '#register' ? `/${href}` : href);
  const footerRef = useRef<HTMLElement>(null);
  // Sticky behind the section above, so that section lifts off it: the mirror of the opening, where About slides over the hero.
  // Only when the whole footer fits on screen (a taller one would hide its top for good) and motion is welcome.
  // While sticky it sits at the bottom of the screen the whole way down the page, so everything above it must be z-10 or higher.
  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    const element = footerRef.current;
    if (!element) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const measure = () => setReveal(!reducedMotion.matches && element.offsetHeight <= window.innerHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener('resize', measure);
    reducedMotion.addEventListener('change', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      reducedMotion.removeEventListener('change', measure);
    };
  }, []);

  // The row rules draw in as the section above lifts away. It scrolls normally, so it is a reliable trigger either way.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-rule]', { scaleX: 0 }, {
        scaleX: 1,
        ease: 'none',
        stagger: 0.15,
        scrollTrigger: { trigger: footerRef.current?.previousElementSibling ?? footerRef.current, start: 'bottom bottom', end: 'bottom 35%', scrub: true },
      });
    });
  }, { scope: footerRef });

  return (
    // overflow-clip: the wordmark's text box hangs below its tight line height and would otherwise add a strip of extra page scroll.
    <footer ref={footerRef} data-header-theme="light" className={`${reveal ? 'sticky bottom-0' : 'relative'} z-0 -mt-10 overflow-clip bg-white pt-10 text-black sm:-mt-12 sm:pt-12`}>
      <div className="container-shell pb-5 pt-14 sm:pt-16 lg:pt-8">
        {/* Reading order is Contact, the rows, then the ministry. Wider screens lift the ministry into the top-right corner. */}
        <div className="grid gap-y-8 sm:grid-cols-[1fr_auto] sm:items-end sm:gap-x-8 sm:gap-y-10">
          <div className="sm:col-start-1 sm:row-start-1">
            <h2 className="text-sm font-semibold">Contact</h2>
            <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
          </div>
          <ul className="sm:col-span-2 sm:row-start-2">
            {rows.map((row) => (
              <li key={row.label} className="group/row relative">
                <span data-rule aria-hidden="true" className="block h-px origin-left bg-black/15" />
                {/* Phones: label and Copy on one line, the value and arrow below. Wider: everything on one line. */}
                <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-5 sm:grid-cols-[7rem_1fr_auto_auto] sm:gap-x-6 lg:py-3">
                  <p className="col-start-1 row-start-1 text-sm font-semibold text-black/60">{row.label}</p>
                  {/* The link's ::after covers the whole row, so the row is one large target. */}
                  <a
                    href={row.href}
                    {...(row.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="col-start-1 row-start-2 min-w-0 font-display text-[clamp(1.45rem,6vw,2.75rem)] font-bold uppercase leading-[.95] transition-colors duration-200 [overflow-wrap:anywhere] after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-4 focus-visible:after:ring-coral/40 sm:col-start-2 sm:row-start-1 sm:text-[clamp(1.6rem,3.4vw,2.75rem)] [@media(hover:hover)]:group-hover/row:text-coral"
                  >
                    {row.value}
                    {row.hint && <span className="sr-only"> {row.hint}</span>}
                  </a>
                  {row.extra && <div className="col-start-2 row-start-1 justify-self-end sm:col-start-3">{row.extra}</div>}
                  <span aria-hidden="true" className="pointer-events-none col-start-2 row-start-2 grid h-11 w-11 place-items-center justify-self-end rounded-full bg-black text-white transition-transform duration-300 sm:col-start-4 sm:row-start-1 [@media(hover:hover)]:group-hover/row:rotate-45"><ArrowIcon className="h-4 w-4" /></span>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-start gap-3 sm:col-start-2 sm:row-start-1 sm:max-w-xs">
            <Mark />
            <p className="text-sm leading-6 text-black/60"><span className="font-semibold text-black">{footer.organisation}</span><br />{footer.tagline[0]}<br />{footer.tagline[1]}</p>
          </div>
        </div>

        <nav aria-labelledby="footer-explore" className="mt-6 flex flex-col gap-2 border-t border-black/15 pt-6 sm:flex-row sm:items-baseline sm:gap-8">
          <h2 id="footer-explore" className="shrink-0 text-sm font-semibold text-black/60">Explore</h2>
          <ul className="grid grid-cols-2 gap-x-6 text-sm font-medium sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-1">
            {footer.links.map((link) => (
              <li key={link.href}>
                <a href={linkFor(link.href)} className={`inline-block rounded-md py-3 transition-colors sm:py-1 [@media(hover:hover)]:hover:text-coral ${focusRing}`}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        {/* The wordmark also scales with the screen's height, so the footer fits a laptop screen and the reveal can run. */}
        <div className="mt-10 flex flex-col gap-6 lg:mt-12 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <p aria-hidden="true" className="select-none whitespace-nowrap font-display text-[27vw] font-bold uppercase leading-[.78] tracking-[-0.02em] sm:text-[24vw] lg:text-[min(18vw,28svh,17rem)]">
            IYLC <span className="text-coral">{iylc.year}</span>
          </p>
          <div className="flex flex-col-reverse gap-3 border-t border-black/10 pt-5 text-sm text-black/60 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-end lg:border-0 lg:pt-0 lg:text-right">
            <p>© {new Date().getFullYear()} {footer.legalName}</p>
            <a href="#top" onClick={scrollToTop} className={`inline-flex items-center gap-2 self-start rounded-full py-2 font-semibold text-black sm:self-auto [@media(hover:hover)]:hover:text-coral ${focusRing}`}>
              Back to top
              <ArrowIcon className="h-4 w-4 -rotate-45" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
