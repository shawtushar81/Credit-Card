import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { DataErrorBanner } from '@/components/ui/DataErrorBanner'
import { getPublishedGuideBySlug } from '@/lib/data/payload'
import { formatDisplayDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const { guide } = await getPublishedGuideBySlug(slug)
  if (!guide) {
    return { title: 'Guide — Cashback Credit Card' }
  }
  return {
    title: guide.seo?.title || guide.title,
    description: guide.seo?.description || guide.summary,
  }
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { dbStatus, guide } = await getPublishedGuideBySlug(slug)

  if (dbStatus === 'ok' && !guide) {
    notFound()
  }

  if (dbStatus !== 'ok' || !guide) {
    return (
      <>
        <Navbar currentPath="/guides" />
        <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <DataErrorBanner status={dbStatus === 'unconfigured' ? 'unconfigured' : 'error'} />
          </div>
        </main>
        <Footer />
      </>
    )
  }

  const related = (guide.relatedCards || []).filter((item): item is Exclude<typeof item, string> => typeof item === 'object' && item !== null)

  return (
    <>
      <Navbar currentPath="/guides" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Guides', href: '/guides' },
              { label: guide.title },
            ]}
          />

          <header className="border-b border-[#E5E8ED] pb-6 space-y-2">
            <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">{guide.category}</div>
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">{guide.title}</h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF]">{guide.summary}</p>
            <div className="text-xs text-[#687386] bg-[#FFFFFF] pt-1">
              Last checked against official sources: <strong className="text-[#172033]">{formatDisplayDate(guide.lastCheckedAt)}</strong>
            </div>
          </header>

          <div className="space-y-6 text-sm text-[#172033] leading-relaxed">
            {(guide.sections || []).length === 0 ? (
              <p className="text-[#687386] bg-[#FFFFFF]">Not available.</p>
            ) : (
              guide.sections?.map((sec, idx) => (
                <section key={idx} className="space-y-2">
                  <h2 className="font-heading font-bold text-xl text-[#101D35]">{sec.heading}</h2>
                  <p>{sec.body}</p>
                </section>
              ))
            )}
          </div>

          <aside className="border border-[#E5E8ED] rounded-xl p-5 bg-[#F5F6F8] space-y-2 text-xs">
            <h2 className="font-heading font-bold text-sm text-[#101D35]">Official Sources</h2>
            {!guide.officialSources || guide.officialSources.length === 0 ? (
              <p className="text-[#172033]">Not available.</p>
            ) : (
              <ul className="list-disc pl-4 space-y-1 text-[#172033]">
                {guide.officialSources.map((src, idx) => (
                  <li key={idx}>
                    <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline text-[#101D35]">
                      {src.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          {related.length > 0 && (
            <section className="border-t border-[#E5E8ED] pt-6 space-y-3">
              <h2 className="font-heading font-bold text-lg text-[#101D35]">Related Credit Cards</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {related.map((rc) => (
                  <Link
                    key={rc.slug}
                    href={`/cards/${rc.slug}`}
                    className="border border-[#E5E8ED] rounded-lg p-4 hover:border-[#101D35] bg-[#FFFFFF] block"
                  >
                    <div className="font-bold text-sm text-[#101D35]">{rc.name}</div>
                    <div className="text-xs text-[#687386] bg-[#FFFFFF] mt-1">{rc.headlineBenefit}</div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </main>
      <Footer />
    </>
  )
}
