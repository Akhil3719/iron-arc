import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Iron Arc — Discipline & Habit-Challenge Platform',
  description:
    'Build unbreakable discipline. One day, one squad, one season at a time. Structured daily routine (wake, workout, meals, water, deep work, sleep) through seasonal challenges like Winter Arc.',
  keywords: [
    'discipline app',
    'winter arc',
    'habit tracker',
    'squad accountability',
    'daily plan',
    'routine',
    'india fitness',
  ],
  authors: [{ name: 'Iron Arc Team' }],
};

export const viewport: Viewport = {
  themeColor: '#0B0B0F',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="bg-[#0B0B0F] text-[#F5F5F7] min-h-screen font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
