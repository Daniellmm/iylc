'use client';

import { useEffect, useRef, useState } from 'react';
import { IylcMark, PillLink, focusRing, pressable, scrollToTop } from './ConferenceAtoms2';
import { portal } from './iylc-data';

// Sections scroll in place; Shop goes to the Men of Issachar Vision portal.
const navLinks = [
  ['About', '#about'],
  ['Speakers', '#speakers'],
  ['Schedule', '#schedule'],
  ['Shop', portal.shop],
] as const;

// The topmost page element at a point, skipping the header itself (so a sheet wins over the section it covers).
function elementUnder(header: HTMLElement | null, x: number, y: number) {
  return document.elementsFromPoint(x, y).find((element) => !header?.contains(element));
}

export default function Header2() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [surface, setSurface] = useState<'dark' | 'light' | 'black'>('dark');
  const [currentSection, setCurrentSection] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const header = headerRef.current;
      setIsScrolled(window.scrollY > 24);
      // Match the header's material to the section beneath it, and track the section being read.
      const theme = elementUnder(header, window.innerWidth / 2, (header?.offsetHeight ?? 80) / 2)?.closest('[data-header-theme]')?.getAttribute('data-header-theme');
      setSurface(theme === 'light' || theme === 'black' ? theme : 'dark');
      setCurrentSection(elementUnder(header, window.innerWidth / 2, window.innerHeight * 0.4)?.closest('section[id]')?.id ?? null);
    };
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setIsMenuOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMenuOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOnOutsidePress);
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOnOutsidePress);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);
  const isSolid = isScrolled || isMenuOpen;
  // Ink text over white sections, whether or not the header has its background yet.
  const isLight = surface === 'light';
  const isBlack = isSolid && surface === 'black';
  const material = !isSolid
    ? `bg-transparent backdrop-blur-none backdrop-saturate-100 ${isLight ? 'text-ink' : 'text-white'}`
    : isLight
      ? 'bg-white/80 text-ink shadow-[0_8px_24px_-12px_rgba(7,29,54,.18)] backdrop-blur-xl backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:bg-white [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none'
      : isBlack
        ? 'bg-black/80 text-white shadow-[0_8px_24px_-12px_rgba(0,0,0,.5)] backdrop-blur-xl backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:bg-black [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none'
        : 'bg-ink/90 text-white shadow-[0_8px_24px_-12px_rgba(3,12,24,.35)] backdrop-blur-xl backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:bg-ink [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none';
  const isCurrent = (href: string) => href === `#${currentSection}`;

  return (
    <header ref={headerRef} className={`fixed inset-x-0 top-0 z-50 transition-[color,background-color,box-shadow,backdrop-filter] duration-300 ${material}`}>
      <div className="container-shell flex h-[4.5rem] items-center justify-between gap-3 sm:h-20">
        <a href="#top" data-home-link onClick={scrollToTop} className={`flex items-center gap-3 rounded-full ${focusRing}`} aria-label="IYLC 2027 home">
          <IylcMark />
          <span className="font-display text-xl font-bold uppercase leading-none tracking-wide">IYLC <span className="text-coral">2027</span></span>
        </a>
        <nav className="hidden items-center gap-2 text-sm font-medium lg:flex" aria-label="Main navigation">
          {navLinks.map(([label, href]) => (
            <a key={href} href={href} aria-current={isCurrent(href) ? 'location' : undefined} className={`relative rounded-full px-3 py-2 transition-colors ${isCurrent(href) ? '' : isLight ? 'text-ink/65 [@media(hover:hover)]:hover:text-ink' : 'text-white/75 [@media(hover:hover)]:hover:text-white'} ${focusRing}`}>
              {label}
              {isCurrent(href) && <span aria-hidden="true" className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-coral" />}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button ref={menuButtonRef} type="button" className={`grid h-11 w-11 place-items-center rounded-full border lg:hidden ${isLight ? 'border-ink/15 [@media(hover:hover)]:hover:bg-ink/5' : 'border-white/20 [@media(hover:hover)]:hover:bg-white/10'} ${pressable} ${focusRing}`} onClick={() => setIsMenuOpen((open) => !open)} aria-expanded={isMenuOpen} aria-controls="mobile-navigation" aria-label={isMenuOpen ? 'Close navigation' : 'Open navigation'}>
            <svg viewBox="0 0 20 20" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">{isMenuOpen ? <path d="M5 5l10 10M15 5 5 15" /> : <path d="M3 7h14M3 13h14" />}</svg>
          </button>
          <PillLink href={portal.register}><span className="sm:hidden">Register</span><span className="hidden sm:inline">Register free</span></PillLink>
        </div>
      </div>
      {/* Kept mounted so it can grow out of, and shrink back into, the menu button. */}
      <nav id="mobile-navigation" className={`absolute left-4 right-4 top-full mt-2 origin-[calc(100%-10rem)_0] rounded-[1.5rem] border p-3 shadow-2xl transition-[opacity,transform,visibility] duration-200 ease-out lg:hidden ${isLight ? 'border-ink/10 bg-white' : isBlack ? 'border-white/10 bg-black' : 'border-white/10 bg-ink'} ${isMenuOpen ? 'visible scale-100 opacity-100' : 'pointer-events-none invisible scale-95 opacity-0'}`} aria-label="Mobile navigation">
        {navLinks.map(([label, href]) => <a key={href} href={href} onClick={closeMenu} aria-current={isCurrent(href) ? 'location' : undefined} className={`block rounded-xl px-4 py-3 text-base font-medium transition-colors ${isCurrent(href) ? (isLight ? 'bg-ink/5' : 'bg-white/10') : ''} ${isLight ? '[@media(hover:hover)]:hover:bg-ink/5' : '[@media(hover:hover)]:hover:bg-white/10'} ${focusRing}`}>{label}</a>)}
      </nav>
    </header>
  );
}
