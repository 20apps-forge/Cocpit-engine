import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cocpit Docs',
  description: 'Documentation for the Cocpit micro-frontend runtime',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
