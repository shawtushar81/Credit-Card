import type { Metadata } from 'next'
import React from 'react'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/manrope/600.css'
import '@fontsource/manrope/700.css'
import '@fontsource/manrope/800.css'
import './globals.css'

export const metadata: Metadata = {
  title: 'Cashback Credit Card — Compare India\'s Credit Cards',
  description:
    'Explore, compare, and understand verified Indian credit cards, joining & annual fees with 18% GST, monthly caps, and exclusions.',
  icons: {
    icon: '/images/logo.png',
  },
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#FFFFFF] text-[#172033] antialiased min-h-screen flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#101D35] focus:text-[#FFFFFF] focus:rounded"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  )
}
