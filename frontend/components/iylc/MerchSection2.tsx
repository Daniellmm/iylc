'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PillLink, focusRing, pressable } from './ConferenceAtoms2';
import { merch } from './iylc-data';
import { apiUrl } from '../../lib/api';
import { productSlug } from '../../lib/shop';

const formatNaira = (amount: number) => `₦${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

export default function MerchSection2() {
  // The shop's live prices win whenever the backend is reachable; the list in iylc-data is the fallback.
  const [livePrices, setLivePrices] = useState<Record<string, number>>({});

  useEffect(() => {
    void fetch(apiUrl('/shop/products'))
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error('Shop unavailable'))))
      .then((data) => {
        if (Array.isArray(data.products)) setLivePrices(Object.fromEntries(data.products.map((product: { name: string; price: number }) => [productSlug(product.name), Number(product.price)])));
      })
      .catch(() => undefined);
  }, []);

  const priceFor = (name: string, fallback: number) => formatNaira(livePrices[productSlug(name)] ?? fallback);
  const capPrice = livePrices[productSlug(merch.cap.name)];

  return (
    <section id="merch" data-header-theme="light" className="relative z-10 -mt-10 scroll-mt-16 rounded-t-[2.5rem] bg-white text-ink sm:-mt-12 sm:rounded-t-[3rem]">
      <div className="container-shell py-20 sm:py-28 lg:py-36">
        <p className="text-sm font-semibold">Merch</p>
        <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
        <h2 className="mt-6 font-display text-[clamp(3rem,7vw,6.5rem)] font-bold uppercase leading-[.88] tracking-[-0.015em]">{merch.title}</h2>
        <p className="mt-5 max-w-md text-base leading-7 text-ink/65">{merch.note}</p>

        <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {merch.items.map((item, index) => (
            <li key={item.name} className={index === 0 ? 'sm:row-span-2' : ''}>
              <Link href={`/shop/${productSlug(item.name)}`} className={`group flex h-full flex-col rounded-[1.75rem] ${pressable} ${focusRing}`}>
                <div className={`relative overflow-hidden rounded-[1.5rem] bg-ink/5 ${index === 0 ? 'aspect-[4/5] sm:aspect-auto sm:min-h-[22rem] sm:flex-1' : 'aspect-[16/10]'}`}>
                  <img src={item.image} alt={item.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:motion-safe:group-hover:scale-[1.03]" />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="text-base font-semibold">{item.name}</h3>
                  <p className="shrink-0 text-base font-semibold tabular-nums">{priceFor(item.name, item.price)}</p>
                </div>
              </Link>
            </li>
          ))}

          <li>
            <Link href={`/shop/${productSlug(merch.cap.name)}`} className={`flex h-full min-h-[14rem] flex-col justify-between gap-6 rounded-[1.5rem] bg-ink/5 p-6 sm:p-8 ${pressable} ${focusRing}`}>
              <h3 className="font-display text-5xl font-bold uppercase leading-[.9] tracking-[-0.01em]">{merch.cap.name}</h3>
              <p className="text-base font-semibold tabular-nums">{capPrice ? formatNaira(capPrice) : merch.cap.priceLabel}</p>
            </Link>
          </li>
          <li data-header-theme="dark" className="lg:col-span-2">
            <div className="flex h-full min-h-[14rem] flex-col justify-between gap-8 rounded-[1.5rem] bg-ink p-6 text-white sm:p-8">
              <p className="max-w-lg text-balance font-display text-3xl font-bold uppercase leading-[.95] sm:text-4xl">{merch.pickup}</p>
              <PillLink href="https://miv-reg-portal.vercel.app/shop" className="self-start">Visit the shop</PillLink>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
