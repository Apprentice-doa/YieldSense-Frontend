import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { APP_NAME } from '@/lib/constants';
import AmbientWeather from '@/components/weather/AmbientWeather';

const heading = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-heading',
  display: 'swap',
});

const body = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const mono = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} — Know Your Harvest Before It Happens`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    'AI-powered crop yield forecasting and advisory for African smallholder farmers. Built at Carnegie Mellon University Africa.',
  keywords: [
    'yield forecasting', 'African agriculture', 'smallholder farmers',
    'crop prediction', 'agritech', 'CMU Africa',
  ],
  authors: [{ name: 'Carnegie Mellon University Africa' }],
  openGraph: {
    title: `${APP_NAME} — Know Your Harvest Before It Happens`,
    description: 'AI-powered yield forecasting for African smallholder farmers.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#1A3C5E',
  width: 'device-width',
  initialScale: 1,
  // Mobile-first: never trap a farmer who needs to zoom.
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} ${mono.variable}`}>
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only z-50 focus:not-sr-only focus:fixed focus:left-4 focus:top-4
                     focus:rounded-lg focus:bg-soil focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        {/* Ambient particle field, fixed behind everything at z-0. */}
        <AmbientWeather />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
