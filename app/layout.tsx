import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Casino Lounge (Virtual Credits Only)',
  description: 'A neon virtual casino simulation using in-app credits only.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
