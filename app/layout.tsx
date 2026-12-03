import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'HYDRA Accounting | O Level 7707',
  description: 'A paper-style Cambridge O Level Accounting practice workspace.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}