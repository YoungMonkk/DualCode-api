import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'DualCode',
  description: 'Bridge NAMASTE terms with ICD-11 (FHIR Condition)'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
        <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
          <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary-600 text-white grid place-items-center font-bold">D</div>
              <span className="text-lg font-semibold text-primary-700">DualCode</span>
            </Link>
            <nav className="text-sm text-gray-600">
              <a className="hover:text-primary-700 transition-colors" href="#">Docs</a>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}


