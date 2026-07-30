import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#0284c7',
};

export const metadata: Metadata = {
  title: 'RailGaadi - Live Indian Train Tracker',
  description:
    'Track live Indian railway trains with real-time position, delay analytics, interactive maps, weather insights, and route intelligence.',
  keywords: ['Indian Railways', 'live train tracker', 'train status', 'PNR status', 'IRCTC', 'train delay'],
  authors: [{ name: 'RailGaadi Team' }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
