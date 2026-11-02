import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Razorpay Monitoring', description: 'Payment and WhatsApp notification operations dashboard' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
