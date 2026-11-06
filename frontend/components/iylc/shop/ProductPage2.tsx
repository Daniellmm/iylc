'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { productSlug } from '../../../lib/shop';
import { PillArrow, focusRing, pressable } from '../ConferenceAtoms2';
import { merch, shop } from '../iylc-data';
import ProductCard from './ProductCard';
import { CheckIcon, ProductImage, QuantityStepper } from './ShopAtoms';
import ShopShell from './ShopShell';
import { cartActions, formatNaira, useProducts, type Product } from './shop-store';

function AddButton({ product, quantity, className = '' }: { product: Product; quantity: number; className?: string }) {
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef(0);
  const soldOut = product.stock === 0;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const add = () => {
    cartActions.add(product, quantity);
    setJustAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={add}
      disabled={soldOut}
      className={`group inline-flex items-center justify-between gap-3 rounded-full py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white disabled:pointer-events-none disabled:opacity-40 ${justAdded ? 'bg-[#2f7a51]' : 'bg-coral [@media(hover:hover)]:hover:bg-[#b9382d]'} ${pressable} ${focusRing} ${className}`}
    >
      <span className="tabular-nums">{soldOut ? 'Sold out' : justAdded ? 'Added to cart' : `Add to cart · ${formatNaira(product.price * quantity)}`}</span>
      {justAdded ? <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20"><CheckIcon /></span> : <PillArrow />}
    </button>
  );
}

export default function ProductPage2({ slug }: { slug: string }) {
  const { products, settled } = useProducts();
  const product = products.find((item) => productSlug(item.name) === slug) ?? null;
  const others = products.filter((item) => item !== product).slice(0, 3);
  const [quantity, setQuantity] = useState(1);
  const inlineAddRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  const maxQuantity = product?.stock && product.stock > 0 ? product.stock : undefined;

  // Phones: once the main Add button has scrolled up out of view, a bar with it stays at the bottom of the
  // screen until the footer arrives. Checked on every scroll frame, so even a jump straight past the button counts.
  useEffect(() => {
    const inline = inlineAddRef.current;
    if (!inline) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const footer = document.querySelector('footer');
      const passed = inline.getBoundingClientRect().bottom < 0;
      const footerInView = footer ? footer.getBoundingClientRect().top < window.innerHeight : false;
      setShowBar(passed && !footerInView);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [product]);

  if (!product) {
    return (
      <ShopShell>
        <section data-header-theme="black" className="relative z-10 rounded-b-[2.5rem] bg-black pb-24 pt-36 text-white sm:rounded-b-[3rem] sm:pt-40">
          <div className="container-shell">
            {settled ? (
              <>
                <p className="text-sm font-semibold">Shop</p>
                <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
                <h1 className="mt-8 font-display text-[clamp(3rem,8vw,6.5rem)] font-bold uppercase leading-[.88]">We can&apos;t find that item</h1>
                <p className="mt-6 max-w-md text-base leading-7 text-white/70">It may have been renamed or sold out. Everything we have is in the shop.</p>
                <Link href="/shop" className={`mt-8 inline-flex items-center gap-3 rounded-full bg-coral py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white ${pressable} ${focusRing}`}>
                  See the collection
                  <PillArrow />
                </Link>
              </>
            ) : (
              <p role="status" className="text-sm text-white/60">Loading…</p>
            )}
          </div>
        </section>
      </ShopShell>
    );
  }

  const stockLabel = product.stock === null || product.stock === undefined ? null : product.stock > 0 ? `${product.stock} left` : 'Sold out';

  return (
    <ShopShell>
      <section data-header-theme="light" className="relative z-10 bg-white pt-28 sm:pt-32">
        <div className="container-shell pb-28 sm:pb-32">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-sm text-ink/60">
              <li><Link href="/shop" className={`rounded [@media(hover:hover)]:hover:text-ink ${focusRing}`}>Shop</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="truncate font-medium text-ink">{product.name}</li>
            </ol>
          </nav>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="lg:sticky lg:top-28">
                <ProductImage product={product} eager className="aspect-[4/3] rounded-[2rem]" />
              </div>
            </div>

            <div className="lg:col-span-5 lg:pt-2">
              <p className="text-sm font-semibold">{product.tag || merch.title}</p>
              <span aria-hidden="true" className="mt-3 block h-px w-10 bg-coral" />
              <h1 className="mt-6 font-display text-[clamp(3rem,6vw,5.5rem)] font-bold uppercase leading-[.88] tracking-[-0.01em]">{product.name}</h1>
              <p className="mt-4 text-2xl font-semibold tabular-nums">{formatNaira(product.price)}</p>
              {product.description && <p className="mt-6 max-w-md text-pretty text-base leading-7 text-ink/65">{product.description}</p>}

              <dl className="mt-8 divide-y divide-ink/10 border-y border-ink/10 text-sm">
                <div className="flex justify-between gap-6 py-3.5"><dt className="text-ink/60">Size</dt><dd className="text-right font-medium">{shop.sizeNote}</dd></div>
                <div className="flex justify-between gap-6 py-3.5"><dt className="text-ink/60">Pickup</dt><dd className="text-right font-medium">At the venue, 23 January</dd></div>
                {stockLabel && <div className="flex justify-between gap-6 py-3.5"><dt className="text-ink/60">Availability</dt><dd className="text-right font-medium">{stockLabel}</dd></div>}
              </dl>

              <div ref={inlineAddRef} className="mt-8 flex flex-wrap items-center gap-3">
                <QuantityStepper value={quantity} onChange={setQuantity} name={product.name} max={maxQuantity} />
                <AddButton product={product} quantity={quantity} className="flex-1 sm:flex-none" />
              </div>
              <Link href="/shop/cart" className={`mt-5 inline-block rounded text-sm font-semibold text-ink/70 underline decoration-ink/25 underline-offset-4 [@media(hover:hover)]:hover:text-ink ${focusRing}`}>View cart</Link>
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section data-header-theme="black" className="relative z-10 -mt-10 rounded-[2.5rem] bg-black text-white sm:-mt-12 sm:rounded-[3rem]">
          <div className="container-shell py-20 sm:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] font-bold uppercase leading-[.9]">More from the collection</h2>
              <Link href="/shop" className={`rounded text-sm font-semibold text-white/70 underline decoration-white/30 underline-offset-4 [@media(hover:hover)]:hover:text-white ${focusRing}`}>See everything</Link>
            </div>
            <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((item) => (
                <li key={item.id ?? item.name}><ProductCard product={item} tone="dark" heading="h3" /></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Phones only. inert when hidden, so it can't be tabbed to or read out. */}
      <div
        inert={!showBar}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/85 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-[transform,opacity] duration-300 ease-out lg:hidden [@media(prefers-reduced-transparency:reduce)]:bg-white ${showBar ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}
      >
        <div className="container-shell flex items-center gap-3">
          <p className="min-w-0 flex-1 truncate font-display text-xl font-bold uppercase leading-tight">{product.name}</p>
          <AddButton product={product} quantity={quantity} />
        </div>
      </div>
    </ShopShell>
  );
}
