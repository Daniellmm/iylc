'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type RefObject } from 'react';
import { apiUrl } from '../../lib/api';
import { PillArrow, fieldClass, focusRing, pressable } from './ConferenceAtoms2';
import { involved } from './iylc-data';
import ModalShell from './ModalShell';
import { gsap } from './motion';

type Fields = { name: string; email: string; phone: string; organization: string; message: string };
type FieldName = keyof Fields;
type Status =
  | { state: 'idle' }
  | { state: 'sending' }
  | { state: 'sent'; name: string; email: string }
  | { state: 'error'; message: string; fields: Partial<Record<FieldName, string>> };

const emptyForm: Fields = { name: '', email: '', phone: '', organization: '', message: '' };

const inputs: { name: Exclude<FieldName, 'message'>; label: string; type: string; autoComplete: string; optional?: boolean }[] = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', optional: true },
  { name: 'organization', label: 'Organisation', type: 'text', autoComplete: 'organization', optional: true },
];

// Checked here rather than by the browser, so every error looks the same and sits under its field.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validate(values: Fields) {
  const fields: Partial<Record<FieldName, string>> = {};
  if (!values.name.trim()) fields.name = 'Enter your name.';
  if (!values.email.trim()) fields.email = 'Enter your email address.';
  else if (!emailPattern.test(values.email.trim())) fields.email = "That email address doesn't look complete.";
  if (!values.message.trim()) fields.message = "Tell us a little about how you'd like to partner.";
  return fields;
}

// Takes people straight to the first field that needs attention.
function focusFirstProblem(form: HTMLFormElement, fields: Partial<Record<FieldName, string>>) {
  const first = (Object.keys(emptyForm) as FieldName[]).find((name) => fields[name]);
  if (first) requestAnimationFrame(() => (form.elements.namedItem(first) as HTMLElement | null)?.focus());
}

const controlClass = fieldClass;

// The partner form, in the site's pop-up shell (ModalShell). It grows out of the button that opened it.
export default function PartnerDialog({ open, onClose, originRef }: { open: boolean; onClose: () => void; originRef: RefObject<HTMLElement | null> }) {
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const id = useId();
  const titleId = `${id}-title`;
  const introId = `${id}-intro`;

  useEffect(() => {
    const thanks = thanksRef.current;
    if (status.state !== 'sent' || !thanks) return;
    thanks.focus();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.fromTo(thanks, { opacity: 0, y: reduceMotion ? 0 : 12 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
  }, [status.state]);

  const update = (name: FieldName, value: string) => {
    setForm((current) => ({ ...current, [name]: value }));
    // Editing a field clears its error straight away.
    setStatus((current) => (current.state === 'error' && current.fields[name] ? { ...current, fields: { ...current.fields, [name]: undefined } } : current));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.state === 'sending') return;
    const formElement = event.currentTarget;
    const problems = validate(form);
    if (Object.keys(problems).length) {
      setStatus({ state: 'error', message: '', fields: problems });
      focusFirstProblem(formElement, problems);
      return;
    }
    setStatus({ state: 'sending' });
    try {
      const response = await fetch(apiUrl('/partner-inquiries'), {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const fields = Object.fromEntries(
          Object.entries(data.errors ?? {}).map(([key, value]) => [key, Array.isArray(value) ? String(value[0]) : String(value)]),
        ) as Partial<Record<FieldName, string>>;
        const serverMessage = response.status < 500 && typeof data.message === 'string' ? data.message : 'Something went wrong on our side. Please try again in a moment.';
        // Field problems show under their fields; only a general failure gets the message box.
        setStatus({ state: 'error', message: Object.keys(fields).length ? '' : serverMessage, fields });
        focusFirstProblem(formElement, fields);
        return;
      }
      setStatus({ state: 'sent', name: form.name.trim().split(/\s+/)[0], email: form.email.trim() });
      setForm(emptyForm);
    } catch {
      setStatus({ state: 'error', message: "We couldn't reach our team. Check your connection and try again. Your message is still here.", fields: {} });
    }
  };

  const fieldError = (name: FieldName) => (status.state === 'error' ? status.fields[name] : undefined);
  const sending = status.state === 'sending';

  const errorText = (name: FieldName) => {
    const message = fieldError(name);
    return message ? <p id={`${id}-${name}-error`} className="mt-2 text-sm text-[#a8342a]">{message}</p> : null;
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      // A sent message starts fresh next time; an unsent one keeps what was typed.
      onClosed={() => setStatus((current) => (current.state === 'sent' ? { state: 'idle' } : current))}
      origin={() => originRef.current?.getBoundingClientRect()}
      initialFocus={() => formRef.current?.querySelector<HTMLInputElement>('input[name="name"]')}
      labelledBy={titleId}
      describedBy={status.state === 'sent' ? undefined : introId}
    >
      {status.state === 'sent' ? (
        <div ref={thanksRef} tabIndex={-1} className="pb-2 pt-2 outline-none">
          <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-ink text-white">
            <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
          </span>
          <h2 id={titleId} className="mt-8 pr-12 font-display text-[clamp(2.5rem,7vw,4rem)] font-bold uppercase leading-[.88] tracking-[-0.01em]">Thank you{status.name ? `, ${status.name}` : ''}.</h2>
          <p className="mt-4 max-w-md text-pretty text-base leading-7 text-black/65">Our partnership team will be in touch at <span className="font-semibold text-black">{status.email}</span>.</p>
          <button type="button" onClick={onClose} className={`mt-10 rounded-full bg-black px-7 py-3.5 text-sm font-semibold text-white [@media(hover:hover)]:hover:bg-black/80 ${pressable} ${focusRing}`}>Done</button>
        </div>
      ) : (
        <form ref={formRef} onSubmit={submit} noValidate aria-busy={sending}>
          <p className="text-sm font-semibold">{involved.partner.label}</p>
          <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
          <h2 id={titleId} className="mt-6 pr-12 font-display text-[clamp(2.5rem,7vw,4rem)] font-bold uppercase leading-[.88] tracking-[-0.01em]">{involved.form.title}</h2>
          <p id={introId} className="mt-4 max-w-md text-pretty text-base leading-7 text-black/65">{involved.form.intro}</p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {inputs.map((input) => (
              <label key={input.name} className="block">
                <span className="flex items-baseline justify-between gap-3 text-sm font-semibold">
                  {input.label}
                  {input.optional && <span className="font-normal text-black/50">Optional</span>}
                </span>
                <input
                  name={input.name}
                  type={input.type}
                  autoComplete={input.autoComplete}
                  required={!input.optional}
                  value={form[input.name]}
                  onChange={(event) => update(input.name, event.target.value)}
                  aria-invalid={Boolean(fieldError(input.name))}
                  aria-describedby={fieldError(input.name) ? `${id}-${input.name}-error` : undefined}
                  className={controlClass}
                />
                {errorText(input.name)}
              </label>
            ))}
            <label className="block sm:col-span-2">
              <span className="text-sm font-semibold">How would you like to partner?</span>
              <textarea
                name="message"
                required
                rows={4}
                value={form.message}
                onChange={(event) => update('message', event.target.value)}
                aria-invalid={Boolean(fieldError('message'))}
                aria-describedby={fieldError('message') ? `${id}-message-error` : undefined}
                className={`${controlClass} min-h-32 resize-y`}
              />
              {errorText('message')}
            </label>
          </div>

          {status.state === 'error' && status.message && <p role="alert" className="mt-6 rounded-2xl bg-coral/10 px-4 py-3 text-sm font-medium text-[#a8342a]">{status.message}</p>}

          <div className="mt-8 flex justify-end">
            <button type="submit" className={`group inline-flex w-full items-center justify-between gap-3 rounded-full bg-coral py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white sm:w-auto [@media(hover:hover)]:hover:bg-[#b9382d] ${pressable} ${focusRing}`}>
              {sending ? 'Sending…' : 'Send message'}
              {sending ? (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream" aria-hidden="true">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/25 border-t-ink motion-reduce:animate-none" />
                </span>
              ) : <PillArrow />}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}
