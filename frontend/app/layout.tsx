import type { Metadata } from 'next';
import './globals.css';
import { iylc } from '../components/iylc/iylc-data';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  // Shown in browser tabs, search results and WhatsApp link previews.
  title: `IYLC ${iylc.year}: ${iylc.theme} | ${iylc.name}`,
  description: `${iylc.dateLabel}, Ibadan. ${iylc.audience}`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
