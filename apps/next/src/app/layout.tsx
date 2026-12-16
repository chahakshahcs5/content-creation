import type { Metadata } from 'next';
import './globals.css';
import { Navigation } from '../components/Navigation';

export const metadata: Metadata = {
  title: 'Content Creator — Instagram Publishing Platform',
  description: 'AI-assisted Instagram content publishing platform. Automated watermark removal, PPTX & PDF slide conversion, and instant Instagram publishing via Supabase.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#090a0f] text-zinc-100 antialiased selection:bg-pink-500 selection:text-white flex flex-col min-h-screen">
        <Navigation />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-white/5 py-6 text-center text-xs text-zinc-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>Content Creator Platform • Powered by Supabase & Next.js</span>
            <span className="text-zinc-600">Designed for Seamless Vercel Deployment</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
