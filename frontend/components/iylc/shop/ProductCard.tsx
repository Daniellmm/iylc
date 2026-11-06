'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { productSlug } from '../../../lib/shop';
import { focusRing, pressable } from '../ConferenceAtoms2';
import { CheckIcon, PlusIcon, ProductImage } from './ShopAtoms';
import { cartActions, formatNaira, type Product } from './shop-store';

// A product in the grid: the photo and name open the product; the round + adds one straight away and
// briefly turns into a tick (the header confirms it too).
export default function ProductCard({ product, eager = false, tone = 'light', heading: Heading = 'h2' }: { product: Product; eager?: boolean; tone?: 'light' | 'dark'; heading?: 'h2' | 'h3' }) {
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef(0);
  const soldOut = product.stock === 0;
  const dark = tone === 'dark';

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const add = () => {
    cartActions.add(product);
    setJustAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="group relative">
      <Link href={`/shop/${productSlug(product.name)}`} className={`block rounded-[1.75rem] ${focusRing}`}>
        <div className="relative">
          <ProductImage product={product} eager={eager} className="aspect-[4/3] rounded-[1.5rem]" />
          {product.tag && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink backdrop-blur [@media(prefers-reduced-transparency:reduce)]:bg-white">{product.tag}</span>}
        </div>
        <div className="mt-4 pr-14">
          <Heading className="font-display text-2xl font-bold uppercase leading-tight sm:text-[1.75rem]">{product.name}</Heading>
          <p className={`mt-1 text-sm tabular-nums ${dark ? 'text-white/60' : 'text-ink/60'}`}>{soldOut ? 'Sold out' : formatNaira(product.price)}</p>
        </div>
      </Link>
      <button
        type="button"
        onClick={add}
        disabled={soldOut}
        aria-label={`Add ${product.name} to cart`}
        className={`absolute bottom-0.5 right-0 grid h-11 w-11 place-items-center rounded-full disabled:pointer-events-none disabled:opacity-30 ${justAdded ? 'bg-[#2f7a51] text-white' : dark ? 'bg-white text-black [@media(hover:hover)]:hover:bg-white/85' : 'bg-black text-white [@media(hover:hover)]:hover:bg-black/80'} ${pressable} ${focusRing}`}
      >
        {justAdded ? <CheckIcon /> : <PlusIcon />}
      </button>
    </article>
  );
}
