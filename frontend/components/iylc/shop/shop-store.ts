'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { apiUrl } from '../../../lib/api';
import { productSlug } from '../../../lib/shop';
import { merch } from '../iylc-data';

export type Product = {
  id?: number;
  name: string;
  description?: string | null;
  price: number;
  image?: string | null;
  tag?: string | null;
  stock?: number | null;
  alt?: string;
};

export const formatNaira = (amount: number) => `₦${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

// Shown until the shop's products load, and whenever the backend can't be reached. Without ids these can be
// browsed and added to the cart, but paying needs the real products from Admin → Shop products.
const fallbackProducts: Product[] = merch.items.map(({ name, price, image, alt, description }) => ({ name, price, image, alt, description }));
const fallbackBySlug = new Map(fallbackProducts.map((product) => [productSlug(product.name), product]));

// Products from the backend, filling any gaps (photo, alt text, description) from the local list.
function normalise(product: Product): Product {
  const local = fallbackBySlug.get(productSlug(product.name));
  return {
    ...product,
    price: Number(product.price),
    image: product.image || local?.image || null,
    alt: product.alt || local?.alt || product.name,
    description: product.description || local?.description || null,
  };
}

// `settled` turns true once the backend has answered or failed, so a page can tell "still loading" from "not found".
export function useProducts() {
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(apiUrl('/shop/products'))
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error('Shop unavailable'))))
      .then((data) => {
        if (!cancelled && Array.isArray(data.products) && data.products.length) setProducts(data.products.map(normalise));
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setSettled(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { products, settled };
}

// The cart: product name → quantity, saved in the browser. The key is the old shop's, so carts carry over.
export type Cart = Record<string, number>;
const CART_KEY = 'jan-conf-cart';
const CART_CHANGE = 'iylc-cart-change';
// Fired with { product, quantity } whenever something is added, so the header can confirm it.
export const CART_ADDED = 'iylc-cart-added';
export type CartAdded = { product: Product; quantity: number };

const emptyCart: Cart = {};
let cachedRaw: string | null = null;
let cachedCart: Cart = emptyCart;

function readCart(): Cart {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CART_KEY);
  } catch {
    return cachedCart;
  }
  if (raw === cachedRaw) return cachedCart;
  cachedRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) : {};
    cachedCart = parsed && typeof parsed === 'object' ? parsed : emptyCart;
  } catch {
    cachedCart = emptyCart;
  }
  return cachedCart;
}

function writeCart(cart: Cart) {
  try {
    if (Object.keys(cart).length) window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    else window.localStorage.removeItem(CART_KEY);
  } catch {
    // Private mode or blocked storage: the cart just won't survive a reload.
  }
  window.dispatchEvent(new Event(CART_CHANGE));
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange); // other tabs
  window.addEventListener(CART_CHANGE, onChange); // this tab
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CART_CHANGE, onChange);
  };
}

export function useCart() {
  // The server (and the first render) sees an empty cart; the saved one arrives right after hydration.
  const cart = useSyncExternalStore(subscribe, readCart, () => emptyCart);
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  return { cart, count };
}

export const cartActions = {
  add(product: Product, quantity = 1) {
    const cart = { ...readCart() };
    cart[product.name] = (cart[product.name] || 0) + quantity;
    writeCart(cart);
    window.dispatchEvent(new CustomEvent<CartAdded>(CART_ADDED, { detail: { product, quantity } }));
  },
  set(name: string, quantity: number) {
    const cart = { ...readCart() };
    if (quantity > 0) cart[name] = quantity;
    else delete cart[name];
    writeCart(cart);
  },
  clear() {
    writeCart({});
  },
};

export const sessionToken = () => {
  try {
    return window.localStorage.getItem('jan-conf-session');
  } catch {
    return null;
  }
};
