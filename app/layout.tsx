import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AdBanner } from '@/components/ui/AdBanner'
import { CursorProvider } from '@/components/layout/CustomCursor'
import Navbar from '@/components/layout/Navbar'
import LenisProvider from '@/components/layout/LenisProvider'
import { Toaster } from 'sonner'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: {
    default: 'ECHOSnap — Web Photo Booth',
    template: '%s | ECHOSnap',
  },
  description:
    'A browser-based photo booth that lets you capture stunning photo strips with filters, stickers, and beautiful themes. No app needed.',
  openGraph: {
    type: 'website',
    siteName: 'ECHOSnap',
    title: 'ECHOSnap — Web Photo Booth',
    description: 'Capture beautiful photo strips right in your browser.',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={inter.variable}>
        <CursorProvider>
          <LenisProvider>
            <Navbar />
            <main>{children}</main>
            <div className="mt-auto pt-8 pb-4">
              <AdBanner slot="footer" />
            </div>
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                },
              }}
            />
          </LenisProvider>
        </CursorProvider>
      </body>
    </html>
  )
}
