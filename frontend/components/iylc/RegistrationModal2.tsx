'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { apiUrl } from '../../lib/api';
import { PillArrow, fieldClass, focusRing, pressable } from './ConferenceAtoms2';
import ModalShell from './ModalShell';
import { iylc, registration } from './iylc-data';
import { gsap } from './motion';

type Step = 'email' | 'code' | 'about' | 'done';
type Fields = { name: string; phone: string; role: string; church: string; place: string };
type FieldErrors = Partial<Record<keyof Fields, string>>;

const DEVICE_NAME = 'iylc-web';
const SESSION_KEY = 'jan-conf-session'; // shared with the dashboard and the shop
const RESEND_SECONDS = 30;
const steps: Step[] = ['email', 'code', 'about'];
const emptyFields: Fields = { name: '', phone: '', role: registration.roles[0].value, church: '', place: '' };

const saveToken = (token: string) => {
  try {
    window.localStorage.setItem(SESSION_KEY, token);
  } catch {
    // Storage blocked: the person stays signed in for this page only.
  }
};

const readError = (error: unknown, fallback: string) =>
  error instanceof TypeError ? "We couldn't reach the registration service. Check your connection and try again." : error instanceof Error ? error.message : fallback;

async function postJson(path: string, body: unknown, token?: string, method = 'POST') {
  const response = await fetch(apiUrl(path), {
    method,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

// Free registration for IYLC 2027: email, a 6-digit code, then a few details. Returning delegates are
// recognised by their email and skip straight to the end. Opens from any link to #register, or from the
// 'open-registration-modal' event (the shop sends people here to sign in before paying, with a returnTo).
export default function RegistrationModal2() {
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>('email');
  const [returnTo, setReturnTo] = useState('/dashboard');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [fields, setFields] = useState<Fields>(emptyFields);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [welcomeBack, setWelcomeBack] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const tokenRef = useRef('');
  const originRef = useRef<DOMRect | null>(null);
  const stepRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const firstStep = useRef(true);

  // Open from any "Register" link on the page, growing out of the link that was pressed.
  useEffect(() => {
    const openFromLink = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a[href="#register"], a[href="/#register"]') : null;
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      originRef.current = link.getBoundingClientRect();
      setReturnTo('/dashboard');
      setOpen(true);
    };
    const openFromEvent = (event: Event) => {
      const detail = event instanceof CustomEvent && event.detail && typeof event.detail === 'object' ? (event.detail as { returnTo?: string }) : {};
      originRef.current = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement.getBoundingClientRect() : null;
      setReturnTo(detail.returnTo || '/dashboard');
      setOpen(true);
    };
    document.addEventListener('click', openFromLink);
    window.addEventListener('open-registration-modal', openFromEvent);
    return () => {
      document.removeEventListener('click', openFromLink);
      window.removeEventListener('open-registration-modal', openFromEvent);
    };
  }, []);

  // Each new step slides in from the side it came from, then takes focus so typing can carry on.
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    const container = stepRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.fromTo(container, { opacity: 0, x: reduceMotion ? 0 : 24 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out' });
    const target = container.querySelector<HTMLElement>('input, [data-step-heading]');
    target?.focus({ preventScroll: true });
  }, [step]);

  // Countdown before "Resend code" becomes available again.
  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  const close = () => setOpen(false);
  const resetAfterClose = () => {
    // A finished registration starts fresh next time; one in progress is kept, so closing by mistake costs nothing.
    if (step !== 'done') return;
    setStep('email');
    setCode('');
    setFields(emptyFields);
    setWelcomeBack(false);
    setNotice('');
    firstStep.current = true;
  };

  const go = (next: Step) => {
    setError('');
    setNotice('');
    setStep(next);
  };

  const finishSignIn = (token: string, profileRequired: boolean) => {
    tokenRef.current = token;
    saveToken(token);
    if (profileRequired) go('about');
    else {
      setWelcomeBack(true);
      go('done');
    }
  };

  const sendCode = async (event?: FormEvent) => {
    event?.preventDefault();
    if (busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("That email address doesn't look complete.");
      emailRef.current?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { ok, data } = await postJson('/auth/start', { email: email.trim(), device_name: DEVICE_NAME });
      if (!ok) throw new Error(data.errors?.email?.[0] || data.message || "We couldn't start your registration. Please try again.");
      if (data.status === 'authenticated' && data.token) finishSignIn(data.token, Boolean(data.profile_required));
      else {
        setCode('');
        setResendIn(RESEND_SECONDS);
        go('code');
      }
    } catch (requestError) {
      setError(readError(requestError, "We couldn't start your registration. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async (value = code) => {
    if (busy || value.length !== 6) return;
    setBusy(true);
    setError('');
    try {
      const { ok, data } = await postJson('/auth/verify-otp', { email: email.trim(), otp: value, device_name: DEVICE_NAME });
      if (!ok || !data.token) throw new Error(data.errors?.otp?.[0] || data.message || "That code didn't work. Check it and try again.");
      finishSignIn(data.token, data.profile_required !== false);
    } catch (requestError) {
      setError(readError(requestError, "That code didn't work. Check it and try again."));
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (busy || resendIn > 0) return;
    setBusy(true);
    setError('');
    try {
      const { ok, data } = await postJson('/auth/start', { email: email.trim(), device_name: DEVICE_NAME });
      if (!ok) throw new Error(data.message || "We couldn't send a new code. Please try again.");
      setCode('');
      setResendIn(RESEND_SECONDS);
      setNotice(`A new code is on its way to ${email.trim()}.`);
    } catch (requestError) {
      setError(readError(requestError, "We couldn't send a new code. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const saveDetails = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const problems: FieldErrors = {};
    if (!fields.name.trim()) problems.name = 'Enter your full name.';
    if (!fields.phone.trim()) problems.phone = 'Enter a phone number we can reach you on.';
    setFieldErrors(problems);
    if (Object.keys(problems).length) {
      stepRef.current?.querySelector<HTMLInputElement>(`[name="${Object.keys(problems)[0]}"]`)?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { ok, data } = await postJson('/auth/profile', {
        name: fields.name.trim(),
        phone: fields.phone.trim(),
        role: fields.role,
        church: fields.church.trim() || null,
        state_country: fields.place.trim() || null,
        attendance_mode: registration.attendance.mode,
        attendance_days: registration.attendance.days,
        needs_accommodation: registration.attendance.needsAccommodation,
      }, tokenRef.current || window.localStorage.getItem(SESSION_KEY) || '', 'PUT');
      if (!ok) {
        const serverFields: FieldErrors = {};
        if (data.errors?.name) serverFields.name = data.errors.name[0];
        if (data.errors?.phone) serverFields.phone = data.errors.phone[0];
        setFieldErrors(serverFields);
        throw new Error(Object.keys(serverFields).length ? 'Please check the highlighted fields.' : data.message || "We couldn't save your registration. Please try again.");
      }
      go('done');
    } catch (requestError) {
      setError(readError(requestError, "We couldn't save your registration. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const finish = () => {
    setOpen(false);
    if (returnTo !== window.location.pathname) router.push(returnTo);
  };

  const update = (name: keyof Fields, value: string) => {
    setFields((current) => ({ ...current, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((current) => ({ ...current, [name]: undefined }));
  };

  const titleId = `${id}-title`;
  const stepNumber = steps.indexOf(step) + 1;
  const primary = `mt-8 flex w-full items-center justify-between rounded-full bg-coral py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white disabled:opacity-60 [@media(hover:hover)]:hover:bg-[#b9382d] ${pressable} ${focusRing}`;
  const spinner = <span className="grid h-9 w-9 place-items-center rounded-full bg-cream"><span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/25 border-t-ink motion-reduce:animate-none" /></span>;
  const label = 'block text-sm font-semibold';
  const fieldError = (name: keyof Fields) => (fieldErrors[name] ? <p id={`${id}-${name}-error`} className="mt-2 text-sm text-[#a8342a]">{fieldErrors[name]}</p> : null);

  return (
    <ModalShell
      open={open}
      onClose={close}
      onClosed={resetAfterClose}
      origin={() => originRef.current}
      initialFocus={() => (step === 'email' ? emailRef.current : stepRef.current?.querySelector<HTMLElement>('input, [data-step-heading]'))}
      labelledBy={titleId}
      panelClassName="max-w-lg"
    >
      {step !== 'done' && (
        <div className="pr-12">
          <p className="text-sm font-semibold">Step {stepNumber} of {steps.length}</p>
          <div aria-hidden="true" className="mt-3 grid grid-cols-3 gap-1.5">
            {steps.map((item, index) => <span key={item} className={`h-1 rounded-full transition-colors duration-300 ${index < stepNumber ? 'bg-coral' : 'bg-black/10'}`} />)}
          </div>
        </div>
      )}

      <div ref={stepRef}>
        {step === 'email' && (
          <form onSubmit={sendCode} noValidate aria-busy={busy}>
            <h2 id={titleId} className="mt-8 font-display text-[clamp(2.5rem,8vw,3.75rem)] font-bold uppercase leading-[.88]">Register free</h2>
            <p className="mt-4 text-pretty text-base leading-7 text-black/65">Start with your email. We&apos;ll send a 6-digit code to confirm it&apos;s you. No password needed.</p>
            <label className={`${label} mt-8`} htmlFor={`${id}-email`}>Email</label>
            <input ref={emailRef} id={`${id}-email`} type="email" autoComplete="email" inputMode="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(''); }} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} placeholder="you@example.com" className={fieldClass} />
            <button type="submit" className={primary}>{busy ? 'Sending code…' : 'Send code'}{busy ? spinner : <PillArrow />}</button>
            <p className="mt-4 text-pretty text-sm leading-6 text-black/55">Already registered? Use the same email and we&apos;ll take you to your pass.</p>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={(event) => { event.preventDefault(); void verifyCode(); }} noValidate aria-busy={busy}>
            <h2 id={titleId} className="mt-8 font-display text-[clamp(2.5rem,8vw,3.75rem)] font-bold uppercase leading-[.88]">Check your email</h2>
            <p className="mt-4 text-pretty text-base leading-7 text-black/65">Enter the 6-digit code we sent to <span className="font-semibold text-black">{email.trim()}</span>.</p>
            <label className={`${label} mt-8`} htmlFor={`${id}-code`}>Code</label>
            <input
              id={`${id}-code`}
              autoComplete="one-time-code"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, '').slice(0, 6);
                setCode(digits);
                setError('');
                // All six digits in: check straight away.
                if (digits.length === 6) void verifyCode(digits);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
              placeholder="000000"
              className={`${fieldClass} text-center font-display text-3xl font-bold tracking-[0.5em] placeholder:tracking-[0.5em]`}
            />
            <button type="submit" disabled={code.length !== 6} className={primary}>{busy ? 'Checking…' : 'Continue'}{busy ? spinner : <PillArrow />}</button>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
              <button type="button" onClick={() => go('email')} className={`rounded px-1 py-2 font-semibold text-black/60 [@media(hover:hover)]:hover:text-black ${focusRing}`}>Use a different email</button>
              <button type="button" onClick={() => void resend()} disabled={resendIn > 0 || busy} className={`rounded px-1 py-2 font-semibold text-black disabled:text-black/40 ${focusRing}`}>
                {resendIn > 0 ? `Resend code in 0:${String(resendIn).padStart(2, '0')}` : 'Resend code'}
              </button>
            </div>
          </form>
        )}

        {step === 'about' && (
          <form onSubmit={saveDetails} noValidate aria-busy={busy}>
            <h2 id={titleId} className="mt-8 font-display text-[clamp(2.5rem,8vw,3.75rem)] font-bold uppercase leading-[.88]">About you</h2>
            <p className="mt-4 text-pretty text-base leading-7 text-black/65">So we can prepare for you on {iylc.shortDateLabel}.</p>
            <div className="mt-8 grid gap-5">
              <div>
                <label className={label} htmlFor={`${id}-name`}>Full name</label>
                <input id={`${id}-name`} name="name" autoComplete="name" value={fields.name} onChange={(event) => update('name', event.target.value)} aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? `${id}-name-error` : undefined} className={fieldClass} />
                {fieldError('name')}
              </div>
              <div>
                <label className={label} htmlFor={`${id}-phone`}>Phone</label>
                <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" value={fields.phone} onChange={(event) => update('phone', event.target.value)} aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? `${id}-phone-error` : undefined} placeholder="0803 456 7821" className={fieldClass} />
                {fieldError('phone')}
              </div>
              <fieldset>
                <legend className={label}>I&apos;m coming as</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {registration.roles.map((role) => (
                    <label key={role.value} className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-center text-sm font-semibold transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-coral/40 ${fields.role === role.value ? 'border-ink bg-ink text-white' : 'border-black/25 [@media(hover:hover)]:hover:border-black/50'}`}>
                      <input type="radio" name="role" value={role.value} checked={fields.role === role.value} onChange={() => update('role', role.value)} className="sr-only" />
                      {role.label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={`${label} flex justify-between gap-2`} htmlFor={`${id}-church`}>Church or ministry<span className="font-normal text-black/50">Optional</span></label>
                  <input id={`${id}-church`} name="church" autoComplete="organization" value={fields.church} onChange={(event) => update('church', event.target.value)} className={fieldClass} />
                </div>
                <div>
                  <label className={`${label} flex justify-between gap-2`} htmlFor={`${id}-place`}>State or country<span className="font-normal text-black/50">Optional</span></label>
                  <input id={`${id}-place`} name="place" autoComplete="address-level1" value={fields.place} onChange={(event) => update('place', event.target.value)} className={fieldClass} />
                </div>
              </div>
            </div>
            <button type="submit" className={primary}>{busy ? 'Saving…' : 'Complete registration'}{busy ? spinner : <PillArrow />}</button>
          </form>
        )}

        {step === 'done' && (
          <div>
            <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-ink text-white">
              <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
            </span>
            <h2 id={titleId} data-step-heading tabIndex={-1} className="mt-8 pr-12 font-display text-[clamp(2.5rem,8vw,3.75rem)] font-bold uppercase leading-[.88] outline-none">{welcomeBack ? 'Welcome back' : "You're registered"}</h2>
            <p className="mt-4 text-pretty text-base leading-7 text-black/65">See you on {iylc.dateLabel} at {iylc.startTimeLabel}, {iylc.venue}, {iylc.venueArea}.</p>
            <button type="button" onClick={finish} className={primary}>{returnTo === '/dashboard' ? 'Go to my pass' : 'Continue'}<PillArrow /></button>
            <a href="/iylc-2027.ics" className={`mt-4 inline-block rounded text-sm font-semibold text-black/70 underline decoration-black/25 underline-offset-4 [@media(hover:hover)]:hover:text-black ${focusRing}`}>Add to calendar<span className="sr-only"> (downloads a calendar file)</span></a>
          </div>
        )}

        {(error || notice) && (
          <p id={`${id}-error`} role={error ? 'alert' : 'status'} className={`mt-5 rounded-2xl px-4 py-3 text-sm leading-6 ${error ? 'bg-coral/10 text-[#a8342a]' : 'bg-black/5 text-black/70'}`}>{error || notice}</p>
        )}
      </div>
    </ModalShell>
  );
}
