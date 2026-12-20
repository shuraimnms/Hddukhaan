import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import Hydrator from '@/components/Hydrator';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: { default: 'HD Dukaan | Everything You Need. One Store.', template: '%s | HD Dukaan' },
  description: 'HD Dukaan is an all-in-one online supermarket: fresh fruits and vegetables, dairy, staples, snacks, home care, electronics and more, delivered fast. Client demo designed and developed by Nextrova Labs.',
  icons: { icon: '/favicon.svg' },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#0B8049', width: 'device-width', initialScale: 1, maximumScale: 5 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <Hydrator />
        {children}
        <Toaster position="top-center" richColors closeButton toastOptions={{ style: { borderRadius: 14, fontFamily: 'Inter Variable' } }} />
      </body>
    </html>
  );
}
