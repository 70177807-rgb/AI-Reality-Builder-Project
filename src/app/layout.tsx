import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/providers/AppProvider';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://airealitybuilder.com'),
  title: 'AI Reality Builder | Your Land. Your Budget. Your Dream Home. Built with AI.',
  description:
    'From your empty plot in Lahore & across Pakistan to a fully furnished dream home in PKR. Interactive 3D architectural design, grey structure planning, Fantac Furniture catalog & LDA approval preparation.',
  openGraph: {
    title: 'AI Reality Builder — Design Your Dream Home. Before You Build It.',
    description:
      'Your Land. Your Budget. Your Dream Home. Built with AI. Tailored for Pakistan in PKR.',
    url: 'https://airealitybuilder.com',
    siteName: 'AI Reality Builder',
    locale: 'en_PK',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
