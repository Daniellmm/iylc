import type { ReactNode } from 'react';
import Footer2 from '../Footer2';
import Header2 from '../Header2';
import RegistrationModal2 from '../RegistrationModal2';
import SmoothScroll from '../SmoothScroll';

// The frame every shop page shares with the home page: header, footer, smooth scrolling, and the
// registration pop-up (checkout signs people in with it). Every top-level block passed in must be
// `relative z-10` so the footer stays hidden until the end, and the last one should be black and
// rounded so the page lifts off the white footer, as on the home page.
export default function ShopShell({ children }: { children: ReactNode }) {
  return (
    <main className="overflow-x-clip bg-white text-ink">
      <SmoothScroll />
      <RegistrationModal2 />
      <Header2 page="shop" />
      {children}
      <Footer2 page="shop" />
    </main>
  );
}
