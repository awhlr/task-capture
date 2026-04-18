import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SVT Task Capture',
  description: 'Log execution steps and references for field verification.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="light">
      <body className="bg-surface font-body text-on-surface">
        {children}
      </body>
    </html>
  )
}
