import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { DataErrorBanner } from '@/components/ui/DataErrorBanner'
import { getPublishedGuidesList } from '@/lib/data/payload'
import { formatDisplayDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Financial Guides — Cashback Credit Card',
  description: 'Plain-English educational guides explaining Indian cashback credit card rules, 18% GST fees, and excluded spends.',
}

export default async function GuidesPage() {
  const { dbStatus, guides } = await getPublishedGuidesList()

  return (
    <>
      <Navbar currentPath="/guides" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Guides' },
            ]}
          />

          <div>
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">Educational Guides</h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1.5">
              Official-source explanations of credit card fees, cashback caps, and merchant exclusions.
            </p>
          </div>

          {dbStatus !== 'ok' ? (
            <DataErrorBanner status={dbStatus} />
          ) : guides.length === 0 ? (
            <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-8 text-center text-sm text-[#687386]">
              No published educational guides available yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {guides.map((guide) => (
                <article key={guide.id} className="border border-[#E5E8ED] rounded-xl p-5 bg-[#FFFFFF] flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">{guide.category}</div>
                    <h2 className="font-heading font-bold text-lg text-[#101D35] mt-1">
                      <Link href={`/guides/${guide.slug}`} className="hover:underline">
                        {guide.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-[#687386] bg-[#FFFFFF] mt-2 leading-relaxed">{guide.summary}</p>
                  </div>
                  <div className="border-t border-[#E5E8ED] pt-3 flex items-center justify-between text-xs">
                    <span className="text-[#687386] bg-[#FFFFFF]">Checked: {formatDisplayDate(guide.lastCheckedAt)}</span>
                    <Link href={`/guides/${guide.slug}`} className="font-semibold text-[#101D35] underline">
                      Read guide
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
