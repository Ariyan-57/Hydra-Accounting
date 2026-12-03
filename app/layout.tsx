import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'HYDRA Accounting | O Level Practice', description: 'Cambridge O Level Accounting practice workspace.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
