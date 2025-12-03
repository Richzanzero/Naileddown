import type { Metadata } from 'next';
import { Outfit, JetBrains_Mono } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Naileddown — Free Contract Management for UK Trades',
  description: '100% free contract management for UK trades, contractors, and property owners. Create, sign, and manage construction contracts with digital signatures. No credit card required.',
  keywords: ['free construction contracts', 'free trade contracts', 'UK contractor software', 'free contract management', 'digital signatures UK'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-surface-950 font-sans antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'linear-gradient(135deg, rgba(15, 35, 56, 0.95) 0%, rgba(11, 28, 46, 0.98) 100%)',
              color: '#f1f5f9',
              border: '1px solid rgba(30, 58, 95, 0.5)',
              borderRadius: '12px',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
            },
            success: {
              iconTheme: {
                primary: '#0aa899',
                secondary: '#f1f5f9',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#f1f5f9',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
