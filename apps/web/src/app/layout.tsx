import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { AuthShell } from '@/components/AuthShell';

export const metadata: Metadata = {
  title: 'Reflective Journal',
  description: 'Your personal journal for text, photos, audio, and video reflections',
  keywords: ['journal', 'diary', 'reflection', 'personal', 'blog', 'video journal'],
  authors: [{ name: 'Reflective Journal' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFEF5' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1a1f' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen font-journal antialiased">
        <AuthShell>{children}</AuthShell>
      </body>
    </html>
  );
}
