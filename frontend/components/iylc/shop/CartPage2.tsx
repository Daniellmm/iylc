'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { apiUrl } from '../../../lib/api';
import { productSlug } from '../../../lib/shop';
import { ArrowIcon, PillArrow, focusRing, pressable } from '../ConferenceAtoms2';
import { shop } from '../iylc-data';
import HowItWorks from './HowItWorks';
import { ProductImage, QuantityStepper } from './ShopAtoms';
import ShopShell from './ShopShell';
import { cartActions, formatNaira, sessionToken, useCart, useProducts } from './shop-store';

type PayState = { state: 'idle' } | { state: 'signing-in' } | { state: 'sending' } | { state: 'error'; message: string };

export default function CartPage2() {
  const { products, settled } = useProducts();
  const { cart, count } = useCart();
  const [pay, setPay] = useState<PayState>({ state: 'idle' });
  // The last line removed, kept for a few seconds so it can be put back.
  const [removed, setRemoved] = useState<{ name: string; quantity: number } | null>(null);
  const undoTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(undoTimer.current), []);

  const lines = Object.entries(cart).map(([name, quantity]) => ({ name, quantity, product: products.find((product) => product.name === name) ?? null }));
  const total = lines.reduce((sum, line) => sum + (line.product ? line.product.price * line.quantity : 0), 0);

  const remove = (name: string, quantity: number) => {
    cartActions.set(name, 0);
    setRemoved({ name, quantity });
    window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setRemoved(null), 6000);
  };

  const undo = () => {
    if (!removed) return;
    cartActions.set(removed.name, removed.quantity);
    setRemoved(null);
    window.clearTimeout(undoTimer.current);
  };

  const checkout = async () => {
    if (!total || pay.state === 'sending') return;
    // Lines without an id are the offline list: their prices can't be confirmed, so payment can't start.
    if (lines.some((line) => !line.product?.id)) {
      setPay({ state: 'error', message: "We couldn't reach the shop to confirm prices. Check your connection, refresh the page and try again." });
      return;
    }
    const token = sessionToken();
    if (!token) {
      setPay({ state: 'signing-in' });
      window.dispatchEvent(new CustomEvent('open-registration-modal', { detail: { returnTo: '/shop/cart' } }));
      return;
    }
    setPay({ state: 'sending' });
    try {
      const response = await fetch(apiUrl('/shop/orders/initialize'), {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items: lines.map((line) => ({ product_id: line.product?.id, quantity: line.quantity })) }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.errors?.payment?.[0] || data.errors?.items?.[0] || "We couldn't start the payment. Please try again.");
      window.location.assign(data.authorization_url);
    } catch (error) {
      setPay({ state: 'error', message: error instanceof TypeError ? "We couldn't reach the payment service. Check your connection and try again." : error instanceof Error ? error.message : "We couldn't start the payment. Please try again." });
    }
  };

  return (
    <ShopShell>
      <section data-header-theme="light" className="relative z-10 bg-white pt-28 sm:pt-32">
        <div className="container-shell pb-28 sm:pb-32">
          <Link href="/shop" className={`rounded text-sm font-semibold text-ink/60 [@media(hover:hover)]:hover:text-ink ${focusRing}`}>← Keep shopping</Link>
          <h1 className="mt-6 font-display text-[clamp(3.25rem,8vw,6.5rem)] font-bold uppercase leading-[.86] tracking-[-0.015em]">Your cart</h1>

          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[1fr_24rem] lg:gap-12">
            <div>
              {removed && (
                <p role="status" className="mb-4 flex items-center justify-between gap-4 rounded-2xl bg-ink/5 px-5 py-3.5 text-sm">
                  <span><span className="font-semibold">{removed.name}</span> removed.</span>
                  <button type="button" onClick={undo} className={`rounded-full px-3 py-1.5 font-semibold text-ink underline underline-offset-4 ${focusRing}`}>Undo</button>
                </p>
              )}

              {lines.length === 0 ? (
                <div className="rounded-[2rem] border border-dashed border-ink/20 px-6 py-16 text-center">
                  <p className="font-display text-3xl font-bold uppercase">Your cart is empty</p>
                  <p className="mx-auto mt-3 max-w-xs text-base leading-7 text-ink/60">Everything from the Revivals collection is in the shop.</p>
                  <Link href="/shop" className={`mt-7 inline-flex items-center gap-3 rounded-full bg-coral py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white [@media(hover:hover)]:hover:bg-[#b9382d] ${pressable} ${focusRing}`}>
                    See the collection
                    <PillArrow />
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-ink/10 border-y border-ink/10">
                  {lines.map(({ name, quantity, product }) => (
                    <li key={name} className="flex gap-4 py-5 sm:gap-6 sm:py-6">
                      {product ? (
                        <Link href={`/shop/${productSlug(name)}`} tabIndex={-1} aria-hidden="true" className="shrink-0">
                          <ProductImage product={product} className="aspect-[4/3] w-28 rounded-xl sm:w-40 sm:rounded-2xl" />
                        </Link>
                      ) : (
                        <div aria-hidden="true" className="aspect-[4/3] w-28 shrink-0 rounded-xl bg-ink/5 sm:w-40 sm:rounded-2xl" />
                      )}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            {product ? (
                              <Link href={`/shop/${productSlug(name)}`} className={`rounded font-display text-2xl font-bold uppercase leading-tight [@media(hover:hover)]:hover:text-coral ${focusRing}`}>{name}</Link>
                            ) : (
                              <p className="font-display text-2xl font-bold uppercase leading-tight">{name}</p>
                            )}
                            <p className="mt-1 text-sm text-ink/60">{product ? `${formatNaira(product.price)} each` : settled ? 'No longer available' : 'Loading…'}</p>
                          </div>
                          <p className="shrink-0 font-semibold tabular-nums">{product ? formatNaira(product.price * quantity) : ''}</p>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          {product ? <QuantityStepper value={quantity} onChange={(next) => cartActions.set(name, next)} name={name} max={product.stock && product.stock > 0 ? product.stock : undefined} /> : <span />}
                          <button type="button" onClick={() => remove(name, quantity)} className={`rounded-full px-3 py-2 text-sm font-semibold text-ink/60 [@media(hover:hover)]:hover:text-coral ${focusRing}`}>
                            Remove<span className="sr-only"> {name}</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <aside aria-label="Order summary" className="h-fit rounded-[2rem] bg-ink p-6 text-white sm:p-8 lg:sticky lg:top-28">
              <h2 className="text-sm font-semibold">Summary</h2>
              <dl className="mt-6 grid gap-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-white/65">Items</dt><dd className="tabular-nums">{count}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-white/65">Collection</dt><dd>At the venue, 23 January</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-white/65">Sizes</dt><dd>Chosen when you collect</dd></div>
                <div className="mt-3 flex items-end justify-between gap-4 border-t border-white/15 pt-5"><dt className="text-white/65">Total</dt><dd className="font-display text-4xl font-bold tabular-nums">{formatNaira(total)}</dd></div>
              </dl>
              <button
                type="button"
                onClick={() => void checkout()}
                disabled={!total}
                className={`mt-7 flex w-full items-center justify-between rounded-full bg-cream py-1.5 pl-6 pr-1.5 text-sm font-semibold text-ink disabled:pointer-events-none disabled:opacity-40 [@media(hover:hover)]:hover:bg-white ${pressable} ${focusRing}`}
              >
                {pay.state === 'sending' ? 'Opening Paystack…' : 'Pay with Paystack'}
                <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white">
                  {pay.state === 'sending' ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none" /> : <ArrowIcon className="h-4 w-4" />}
                </span>
              </button>
              <p className="mt-4 text-sm leading-6 text-white/65">{shop.checkoutNote}</p>
              {pay.state === 'signing-in' && <p role="status" className="mt-4 rounded-2xl bg-white/10 px-4 py-3 text-sm leading-6">Sign in with your email to continue. Your cart is saved.</p>}
              {pay.state === 'error' && <p role="alert" className="mt-4 rounded-2xl bg-coral/20 px-4 py-3 text-sm leading-6">{pay.message}</p>}
            </aside>
          </div>
        </div>
      </section>

      <HowItWorks />
    </ShopShell>
  );
}

