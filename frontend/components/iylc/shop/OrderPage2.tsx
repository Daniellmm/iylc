'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { apiUrl } from '../../../lib/api';
import ShopBarcode from './ShopBarcode';
import { PillArrow, focusRing, pressable } from '../ConferenceAtoms2';
import { iylc, shop } from '../iylc-data';
import ShopShell from './ShopShell';
import { cartActions, formatNaira, sessionToken } from './shop-store';

type Order = { reference: string; status: string; total: number; pickup_code: string | null; created_at: string | null; items: { name: string; quantity: number; line_total: number }[] };
type State = { status: 'loading' } | { status: 'paid'; order: Order } | { status: 'error'; message: string; signIn?: boolean };

// The pickup pass, in the same ticket language as the delegate pass on the home page.
function PickupPass({ order }: { order: Order }) {
  return (
    <div className="mx-auto w-full max-w-md overflow-hidden rounded-[1.75rem] bg-white text-ink shadow-[0_50px_120px_-50px_rgba(207,68,55,.55)]">
      <div className="flex items-center justify-between bg-coral px-6 py-4 text-white">
        <p className="font-display text-2xl font-bold uppercase leading-none">Pickup pass</p>
        <p className="text-sm font-semibold">IYLC {iylc.year}</p>
      </div>
      <div className="px-6 pb-6 pt-6">
        <ShopBarcode value={order.pickup_code ?? order.reference} large />
        <p className="mt-4 text-center font-display text-4xl font-bold tracking-[0.12em] sm:text-5xl">{order.pickup_code}</p>
        <p className="mt-1 text-center text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">Pickup code</p>
      </div>
      {/* The tear line, with a notch cut from each edge. */}
      <div aria-hidden="true" className="relative h-px">
        <span className="absolute inset-0 bg-[linear-gradient(to_right,#071d36_50%,transparent_0)] bg-[length:10px_1px] opacity-30" />
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-black" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-black" />
      </div>
      <div className="px-6 pb-6 pt-5">
        <ul className="grid gap-2 text-sm">
          {order.items.map((item) => (
            <li key={item.name} className="flex justify-between gap-4"><span>{item.name} × {item.quantity}</span><span className="tabular-nums">{formatNaira(item.line_total)}</span></li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between gap-4 border-t border-ink/10 pt-4 font-semibold"><span>Total paid</span><span className="tabular-nums">{formatNaira(order.total)}</span></div>
        <p className="mt-5 text-pretty text-sm leading-6 text-ink/65">{shop.pickupNote} {shop.sizeNote}</p>
      </div>
    </div>
  );
}

export default function OrderPage2({ reference }: { reference: string }) {
  const [state, setState] = useState<State>({ status: 'loading' });

  const verify = useCallback(async () => {
    setState({ status: 'loading' });
    const token = sessionToken();
    if (!token) {
      setState({ status: 'error', message: 'Sign in with the email you paid with to see this order.', signIn: true });
      return;
    }
    try {
      const response = await fetch(apiUrl(`/shop/orders/${encodeURIComponent(reference)}/verify`), { headers: { Accept: 'application/json', Authorization: `Bearer ${token}` } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.errors?.payment?.[0] || "We couldn't confirm this payment yet.");
      const order = data.order as Order;
      if (order?.status !== 'paid' || !order.pickup_code) throw new Error("This payment hasn't gone through yet. If you were charged, give it a minute and try again.");
      cartActions.clear();
      setState({ status: 'paid', order });
    } catch (error) {
      setState({ status: 'error', message: error instanceof TypeError ? "We couldn't reach the shop. Check your connection and try again." : error instanceof Error ? error.message : "We couldn't confirm this payment yet." });
    }
  }, [reference]);

  useEffect(() => {
    void verify();
  }, [verify]);

  const signIn = () => window.dispatchEvent(new CustomEvent('open-registration-modal', { detail: { returnTo: `/shop/orders/${encodeURIComponent(reference)}` } }));
  const secondary = `inline-flex items-center justify-center rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold text-white [@media(hover:hover)]:hover:border-white/50 ${pressable} ${focusRing}`;
  const primary = `inline-flex items-center justify-between gap-3 rounded-full bg-coral py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white [@media(hover:hover)]:hover:bg-[#b9382d] ${pressable} ${focusRing}`;

  return (
    <ShopShell>
      <section data-header-theme="black" className="relative z-10 rounded-b-[2.5rem] bg-black pb-24 pt-32 text-white sm:rounded-b-[3rem] sm:pb-28 sm:pt-36">
        <div className="container-shell">
          {state.status === 'loading' && (
            <div role="status" className="mx-auto flex max-w-md flex-col items-center py-24 text-center">
              <span aria-hidden="true" className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white motion-reduce:animate-none" />
              <p className="mt-6 font-display text-4xl font-bold uppercase">Confirming your payment…</p>
              <p className="mt-2 text-white/60">Please keep this page open.</p>
            </div>
          )}

          {state.status === 'error' && (
            <div className="mx-auto max-w-lg py-16 text-center">
              <p className="text-sm font-semibold">Payment</p>
              <span aria-hidden="true" className="mx-auto mt-3 block h-px w-10 bg-coral" />
              <h1 className="mt-8 font-display text-[clamp(2.75rem,7vw,4.5rem)] font-bold uppercase leading-[.9]">We couldn&apos;t confirm this yet</h1>
              <p role="alert" className="mx-auto mt-5 max-w-md text-base leading-7 text-white/70">{state.message}</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                {state.signIn ? (
                  <button type="button" onClick={signIn} className={primary}>Sign in<PillArrow /></button>
                ) : (
                  <button type="button" onClick={() => void verify()} className={primary}>Try again<PillArrow /></button>
                )}
                <Link href="/shop" className={secondary}>Back to the shop</Link>
              </div>
            </div>
          )}

          {state.status === 'paid' && (
            <>
              <div className="text-center">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#7fd6a4]">
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
                  Payment confirmed
                </p>
                <h1 className="mt-4 font-display text-[clamp(3rem,9vw,6.5rem)] font-bold uppercase leading-[.86]">Your pickup pass</h1>
              </div>
              <div className="mt-12">
                <PickupPass order={state.order} />
              </div>
              <p className="mt-6 text-center text-sm text-white/55">Take a screenshot so you have it without signal at the venue.</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/dashboard" className={primary}>Order history<PillArrow /></Link>
                <Link href="/shop" className={secondary}>Back to the shop</Link>
              </div>
            </>
          )}
        </div>
      </section>
    </ShopShell>
  );
}
