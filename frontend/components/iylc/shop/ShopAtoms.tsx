import { focusRing, pressable } from '../ConferenceAtoms2';
import type { Product } from './shop-store';

// The whole photo, never cropped, over a soft blur of itself so any shape of photo fills the tile.
export function ProductImage({ product, className = '', eager = false }: { product: Product; className?: string; eager?: boolean }) {
  const src = product.image || '/images/miv-logo.png';
  return (
    <div className={`relative isolate overflow-hidden bg-ink/5 ${className}`}>
      <img src={src} alt="" aria-hidden="true" loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-60 blur-2xl" />
      <img
        src={src}
        alt={product.alt || product.name}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full object-contain transition-transform duration-700 ease-out [@media(hover:hover)]:motion-safe:group-hover:scale-[1.03]"
      />
    </div>
  );
}

export function CartIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 8h13l-1.1 10.1a2 2 0 0 1-2 1.9H8.6a2 2 0 0 1-2-1.9L5.5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>;
}

export function PlusIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M8 3v10M3 8h10" /></svg>;
}

export function CheckIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>;
}

// − 1 + with 44px targets. The number is announced as it changes.
export function QuantityStepper({ value, onChange, name, min = 1, max }: { value: number; onChange: (next: number) => void; name: string; min?: number; max?: number }) {
  const step = `grid h-11 w-11 place-items-center rounded-full text-lg disabled:pointer-events-none disabled:opacity-30 [@media(hover:hover)]:hover:bg-black/5 ${pressable} ${focusRing}`;
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="inline-flex items-center rounded-full border border-black/15">
      <button type="button" aria-label={`One fewer ${name}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={step}>−</button>
      <output aria-live="polite" className="min-w-8 text-center text-base font-semibold tabular-nums">{value}</output>
      <button type="button" aria-label={`One more ${name}`} disabled={max !== undefined && value >= max} onClick={() => onChange(value + 1)} className={step}>+</button>
    </div>
  );
}
