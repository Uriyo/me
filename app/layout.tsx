import './globals.css';
import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans, STIX_Two_Text } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { Navigation } from '@/components/navigation';
import { SiteFooter } from '@/components/site-footer';
import { Toaster } from '@/components/ui/toaster';
import { MotionProvider } from '@/components/motion/motion-provider';
import { ScrollProgress } from '@/components/motion/scroll-progress';
import { profile } from '@/lib/site';

import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

// STIX Two is the face of scientific journals; it carries the headlines.
const serif = STIX_Two_Text({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${profile.name} | RL environments, agent harnesses and model evaluation`,
    template: `%s | ${profile.name}`,
  },
  description: profile.metaDescription,
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#07171c',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <body>
        {/* Scroll reveals start hidden; without scripts, show everything. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-reward focus:px-4 focus:py-2 focus:text-ink"
          >
            Skip to content
          </a>
          <MotionProvider>
            <ScrollProgress />
            <Navigation />
            <main id="main">{children}</main>
            <SiteFooter />
          </MotionProvider>
          <Toaster />
          <Analytics />
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
}
