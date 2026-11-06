'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowIcon, focusRing, pressable } from '../ConferenceAtoms2';
import { CartIcon, ProductImage } from './ShopAtoms';
import { CART_ADDED, formatNaira, useCart, type CartAdded } from './shop-store';

// The cart in the header, plus the "Added to cart" card that drops out of it whenever something is added
// on any page. The card doesn't block anything: it fades after a few seconds, waits while it's being
// hovered or focused, and closes on Escape. Its nearest positioned ancestor is the header's container,
// so it lines up with the page's right edge.
export default function CartButton({ isLight, className = '' }: { isLight: boolean; className?: string }) {
  const { count } = useCart();
  const [added, setAdded] = useState<CartAdded | null>(null);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const hold = useRef(false);
  const timer = useRef(0);

  useEffect(() => {
    const close = () => {
      if (!hold.current) setOpen(false);
    };
    const onAdded = (event: Event) => {
      setAdded((event as CustomEvent<CartAdded>).detail);
      setOpen(true);
      setBump((value) => value + 1);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(close, 4000);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener(CART_ADDED, onAdded);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(CART_ADDED, onAdded);
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer.current);
    };
  }, []);

  const pause = () => {
    hold.current = true;
    window.clearTimeout(timer.current);
  };
  const resume = () => {
    hold.current = false;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 2500);
  };

  return (
    <>
      <Link
        href="/shop/cart"
        aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
        className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full border ${isLight ? 'border-ink/15 [@media(hover:hover)]:hover:bg-ink/5' : 'border-white/20 [@media(hover:hover)]:hover:bg-white/10'} ${pressable} ${focusRing} ${className}`}
      >
        <CartIcon />
        {count > 0 && (
          <span key={bump} aria-hidden="true" className="absolute -right-1 -top-1 grid h-5 min-w-5 animate-[cart-bump_.45s_cubic-bezier(.34,1.56,.64,1)] place-items-center rounded-full bg-coral px-1 text-[11px] font-bold tabular-nums text-white">
            {count}
          </span>
        )}
      </Link>

      <span role="status" className="sr-only">{open && added ? `${added.product.name} added to cart. ${count} ${count === 1 ? 'item' : 'items'} in your cart.` : ''}</span>

      <div
        onPointerEnter={pause}
        onPointerLeave={resume}
        onFocus={pause}
        onBlur={resume}
        className={`absolute right-0 top-full z-10 mt-2 w-[min(22rem,100%)] origin-top-right rounded-[1.5rem] bg-white p-4 text-ink shadow-[0_24px_60px_-20px_rgba(3,12,24,.45)] ring-1 ring-black/5 transition-[opacity,transform,visibility] duration-200 ease-out ${open ? 'visible translate-y-0 scale-100 opacity-100' : 'pointer-events-none invisible -translate-y-1 scale-95 opacity-0'}`}
      >
        {added && (
          <>
            <div className="flex items-center gap-4">
              <ProductImage product={added.product} className="h-16 w-20 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#2f7a51]">Added to cart</p>
                <p className="truncate font-display text-xl font-bold uppercase leading-tight">{added.product.name}</p>
                <p className="text-sm text-ink/60">{added.quantity} × {formatNaira(added.product.price)}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className={`grid h-9 w-9 shrink-0 place-items-center self-start rounded-full bg-black/5 [@media(hover:hover)]:hover:bg-black/10 ${pressable} ${focusRing}`}>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
              </button>
            </div>
            <Link href="/shop/cart" onClick={() => setOpen(false)} className={`mt-4 flex items-center justify-between rounded-full bg-ink py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white [@media(hover:hover)]:hover:bg-ink/90 ${pressable} ${focusRing}`}>
              View cart · {count} {count === 1 ? 'item' : 'items'}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15"><ArrowIcon className="h-4 w-4" /></span>
            </Link>
          </>
        )}
      </div>
    </>
  );
}
