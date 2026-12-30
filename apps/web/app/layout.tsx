import type { Metadata, Viewport } from 'next';
import './globals.css';

const description = 'One contract in git becomes your mock server, your tests and your pull request check. Free, local, no account needed.';

export const metadata: Metadata = {
  title: 'MockMachina',
  description,
  // add metadataBase and an og:image once the site has its domain
  openGraph: { title: 'MockMachina', description: 'Stop waiting for the backend. ' + description }
};

export const viewport: Viewport = { themeColor: '#000000' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Geist is declared in globals.css, split by unicode-range; this is the file nearly every page needs */}
        <link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
