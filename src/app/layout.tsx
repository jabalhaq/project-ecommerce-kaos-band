import type { Metadata } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import './globals.css';
import StoreLayoutShell from '@/components/layout/StoreLayoutShell';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '600', '700', '900'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SALAH SKENA | Band Merch & Underground Music Archive',
  description:
    'Curated band merch for the analog soul. Authentic vintage-styled merchandise from your favourite bands — metal, punk, grunge, and classic rock.',
  keywords: ['salah skena', 'band merch', 'music merchandise', 'vinyl', 'rock', 'punk', 'metal', 'grunge', 'kaos band'],
  openGraph: {
    title: 'SALAH SKENA | Band Merch & Underground Music Archive',
    description: 'Curated band merch for the analog soul by Salah Skena.',
    type: 'website',
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <head>
        {/* Midtrans Snap */}
        <script
          src="https://app.sandbox.midtrans.com/snap/snap.js"
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? ''}
          async
        />
      </head>
      <body
        className={`${inter.className} bg-[#121212] text-[#F4EBD9] min-h-screen flex flex-col antialiased`}
      >
        <StoreLayoutShell>{children}</StoreLayoutShell>
      </body>
    </html>
  );
}
