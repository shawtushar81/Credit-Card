import Link from 'next/link'
import { DataErrorBanner } from '@/components/ui/DataErrorBanner'
import type { PublicGuide } from '@/lib/data/payload'
import { formatDisplayDate } from '@/lib/format'

export function GuidesSection({
  guides,
  dbStatus,
}: {
  guides: PublicGuide[]
  dbStatus: 'ok' | 'unconfigured' | 'error'
}) {
  return (
    <section className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading font-bold text-2xl text-[#101D35]">Educational Guides</h2>
            <p className="text-sm text-[#172033] mt-1">
              Plain-English explainers on cashback caps, GST fee math, credit scores, and card exclusions.
            </p>
          </div>
          <Link href="/guides" className="text-sm font-semibold text-[#101D35] underline">
            Read all guides
          </Link>
        </div>

        {dbStatus !== 'ok' ? (
          <DataErrorBanner status={dbStatus} />
        ) : guides.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-6 text-sm text-[#687386]">
            No educational guides are published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {guides.map((guide) => (
              <article
                key={guide.id}
                className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">{guide.category}</div>
                  <h3 className="font-heading font-bold text-base text-[#101D35] mt-1.5">
                    <Link href={`/guides/${guide.slug}`} className="hover:underline">
                      {guide.title}
                    </Link>
                  </h3>
                  <p className="text-xs text-[#687386] bg-[#FFFFFF] mt-2 leading-relaxed">{guide.summary}</p>
                </div>
                <div className="text-xs flex items-center justify-between border-t border-[#E5E8ED] pt-3 bg-[#FFFFFF]">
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
    </section>
  )
}
