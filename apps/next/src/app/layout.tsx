import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Navigation } from '@/components/layout/Navigation';
import { ConfirmModalProvider } from '@/components/ui/ConfirmModal';

export const metadata: Metadata = {
  title: 'Content Studio — Instagram Publishing Platform',
  description:
    'Automated watermark removal, PPTX & PDF slide extraction, draft staging, and Instagram publishing via Supabase and Vercel.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[#f7f6f2] dark:bg-[#090a0f] text-slate-900 dark:text-zinc-100 antialiased selection:bg-rose-600 selection:text-white flex flex-col min-h-screen transition-colors">
        <ConfirmModalProvider>
          <Navigation />
          <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
            {children}
          </main>
          <footer className="border-t border-stone-200/80 dark:border-white/5 bg-white/50 dark:bg-transparent py-5 text-center text-xs text-slate-500 dark:text-zinc-500">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span>Content Studio • Instagram Carousel & Infographic Publisher</span>
              <span className="text-slate-400 dark:text-zinc-600">Powered by Next.js, FastAPI & Supabase</span>
            </div>
          </footer>
        </ConfirmModalProvider>
      </body>
    </html>
  );
}
