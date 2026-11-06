'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { focusRing, pressable } from './ConferenceAtoms2';
import { gsap } from './motion';

type ModalShellProps = {
  open: boolean;
  onClose: () => void;
  // Runs once the dialog has fully closed, after its animation: for resetting a finished form.
  onClosed?: () => void;
  // The rect of whatever opened it, read at open time, so the panel grows out of it and shrinks back into it.
  origin?: () => DOMRect | null | undefined;
  // Focused on open with a mouse and keyboard. On touch, focus stays on Close so the keyboard doesn't
  // cover the panel before it has been read.
  initialFocus?: () => HTMLElement | null | undefined;
  labelledBy: string;
  describedBy?: string;
  panelClassName?: string;
  children: ReactNode;
};

// The site's pop-up: a native modal <dialog>, so the browser supplies focus trapping, Escape, the inert
// page behind and focus returning to the button that opened it. GSAP only animates it in from that button
// and back. The page is locked while it's open (and SmoothScroll pauses with it).
export default function ModalShell({ open, onClose, onClosed, origin, initialFocus, labelledBy, describedBy, panelClassName = 'max-w-2xl', children }: ModalShellProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const pressStartedOutside = useRef(false);
  const latest = useRef({ onClose, onClosed, origin, initialFocus });

  useEffect(() => {
    latest.current = { onClose, onClosed, origin, initialFocus };
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    const scrim = scrimRef.current;
    if (!dialog || !panel || !scrim) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf([panel, scrim]);

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
        dialog.scrollTop = 0;
        document.documentElement.style.overflow = 'hidden';
        if (window.matchMedia('(pointer: fine)').matches) latest.current.initialFocus?.()?.focus({ preventScroll: true });
        const trigger = latest.current.origin?.();
        const box = panel.getBoundingClientRect();
        const transformOrigin = trigger ? `${trigger.left + trigger.width / 2 - box.left}px ${trigger.top + trigger.height / 2 - box.top}px` : '50% 50%';
        gsap.set(panel, { transformOrigin, scale: reduceMotion ? 1 : 0.5, opacity: 0 });
        gsap.set(scrim, { opacity: 0 });
      }
      // Tweens start from the current values, so reopening mid-close turns around without a jump.
      gsap.to(scrim, { opacity: 1, duration: 0.3, ease: 'power1.out' });
      gsap.to(panel, { opacity: 1, duration: 0.25, ease: 'power1.out' });
      if (!reduceMotion) gsap.to(panel, { scale: 1, duration: 0.55, ease: 'expo.out' });
      return;
    }

    if (!dialog.open) return;
    // Back along the same path, into the button.
    gsap.to(panel, { opacity: 0, duration: 0.2, delay: reduceMotion ? 0 : 0.08, ease: 'power1.in' });
    if (!reduceMotion) gsap.to(panel, { scale: 0.5, duration: 0.3, ease: 'power3.in' });
    gsap.to(scrim, { opacity: 0, duration: 0.3, ease: 'power1.in', onComplete: () => dialog.close() });
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // Escape: run the closing animation instead of vanishing.
    const handleCancel = (event: Event) => {
      event.preventDefault();
      latest.current.onClose();
    };
    // Also fires if the browser closes the dialog itself (Chrome does on a repeated Escape).
    const handleClose = () => {
      gsap.killTweensOf([panelRef.current, scrimRef.current]);
      gsap.set([panelRef.current, scrimRef.current], { clearProps: 'all' });
      document.documentElement.style.overflow = '';
      latest.current.onClose();
      latest.current.onClosed?.();
    };
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      document.documentElement.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-0 bg-transparent p-0 text-black backdrop:bg-transparent"
    >
      <div ref={scrimRef} aria-hidden="true" className="fixed inset-0 bg-black/60 backdrop-blur-sm [@media(prefers-reduced-transparency:reduce)]:bg-black/80 [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none" />
      {/* Only a press that starts and ends outside the panel closes it, so a text selection dragged out of a field doesn't. */}
      <div
        className="relative grid min-h-full place-items-center p-4 sm:p-8"
        onPointerDown={(event) => { pressStartedOutside.current = event.target === event.currentTarget; }}
        onClick={(event) => { if (pressStartedOutside.current && event.target === event.currentTarget) onClose(); }}
      >
        <div ref={panelRef} className={`relative w-full rounded-[2rem] bg-white p-6 shadow-[0_40px_100px_-30px_rgba(0,0,0,.6)] sm:p-10 ${panelClassName}`}>
          <button type="button" onClick={onClose} aria-label="Close" className={`absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-black/5 text-black [@media(hover:hover)]:hover:bg-black/10 sm:right-6 sm:top-6 ${pressable} ${focusRing}`}>
            <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
          </button>
          {children}
        </div>
      </div>
    </dialog>
  );
}
