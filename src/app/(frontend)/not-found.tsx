import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-16">
        <div className="max-w-xl mx-auto px-4 text-center space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[#687386] bg-[#FFFFFF]">HTTP 404</div>
          <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">Page Not Found</h1>
          <p className="text-sm text-[#687386] bg-[#FFFFFF]">
            This page has not been published yet or does not exist.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link href="/" className="px-5 py-2.5 rounded-md bg-[#101D35] text-[#FFFFFF] text-xs font-semibold">
              Go to Homepage
            </Link>
            <Link href="/search" className="px-5 py-2.5 rounded-md border border-[#E5E8ED] text-[#101D35] text-xs font-semibold">
              Search Site
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
