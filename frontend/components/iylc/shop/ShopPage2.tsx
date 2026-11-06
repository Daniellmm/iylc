'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { productSlug } from '../../../lib/shop';
import { merch, shop } from '../iylc-data';
import HowItWorks from './HowItWorks';
import ProductCard from './ProductCard';
import ShopShell from './ShopShell';
import { useProducts } from './shop-store';

const facts = ['Pay securely with Paystack', 'Collect at the venue', shop.sizeNote];

export default function ShopPage2() {
  const { products } = useProducts();
  const router = useRouter();

  // Paystack can send buyers back here after paying: take them to their pickup pass.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get('reference');
    if (params.get('payment') === 'success' && reference) router.replace(`/shop/orders/${encodeURIComponent(reference)}`);
  }, [router]);

  // The cap shows as "coming soon" until Admin adds it as a real product.
  const capListed = products.some((product) => productSlug(product.name).includes('cap'));

  return (
    <ShopShell>
      <section data-header-theme="black" className="relative z-10 bg-black pb-24 pt-36 text-white sm:pb-28 sm:pt-40 lg:pb-32 lg:pt-44">
        <div className="container-shell">
          <p className="text-sm font-semibold">Shop</p>
          <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
          <h1 className="mt-8 max-w-4xl font-display text-[clamp(3.5rem,11vw,9.5rem)] font-bold uppercase leading-[.84] tracking-[-0.02em]">{merch.title}</h1>
          <p className="mt-8 max-w-md text-base leading-7 text-white/70 sm:text-lg sm:leading-8">{merch.pickup}</p>
          <ul className="mt-8 flex flex-col gap-1.5 text-sm text-white/70 sm:flex-row sm:flex-wrap sm:gap-x-3">
            {facts.map((fact, index) => (
              <li key={fact} className="flex items-center gap-3">
                <span aria-hidden="true" className={`h-1 w-1 shrink-0 rounded-full bg-white/40 ${index === 0 ? 'sm:hidden' : ''}`} />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Products" data-header-theme="light" className="relative z-10 -mt-10 rounded-t-[2.5rem] bg-white sm:-mt-12 sm:rounded-t-[3rem]">
        <div className="container-shell pb-28 pt-16 sm:pb-32 sm:pt-20 lg:pt-24">
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <li key={product.id ?? product.name}>
                <ProductCard product={product} eager={index < 3} />
              </li>
            ))}
            {!capListed && (
              <li>
                <article>
                  <div className="grid aspect-[4/3] place-items-center rounded-[1.5rem] border border-dashed border-ink/20 bg-ink/[.03]">
                    <span className="text-sm font-semibold text-ink/50">Photo coming soon</span>
                  </div>
                  <div className="mt-4">
                    <h2 className="font-display text-2xl font-bold uppercase leading-tight sm:text-[1.75rem]">{merch.cap.name}</h2>
                    <p className="mt-1 text-sm text-ink/60">{merch.cap.priceLabel} · Coming soon</p>
                  </div>
                </article>
              </li>
            )}
          </ul>
        </div>
      </section>

      <HowItWorks />
    </ShopShell>
  );
}
