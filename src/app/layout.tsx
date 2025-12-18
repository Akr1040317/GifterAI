import type { Metadata } from 'next';
import { DM_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'GiftCart AI - Find Perfect Gifts for Everyone',
  description:
    'AI-powered gift recommendations that match your recipients perfectly. Build your gift list, get personalized suggestions, and shop across multiple retailers.',
  keywords: [
    'gift finder',
    'gift recommendations',
    'AI gifts',
    'personalized gifts',
    'gift shopping',
  ],
  openGraph: {
    title: 'GiftCart AI - Find Perfect Gifts for Everyone',
    description: 'AI-powered gift recommendations that match your recipients perfectly.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
