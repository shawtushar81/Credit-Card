import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JsonLd } from '@/components/ui/JsonLd'
import { GUIDE_PILLARS, type GuidePillar } from '@/data/guidePillars'
import { formatDisplayDate } from '@/lib/format'
import { buildBreadcrumbJsonLd } from '@/lib/seo'
import type { GuideSummary } from '@/lib/content'

export function PillarHubView({
  pillar,
  guides,
}: {
  pillar: GuidePillar
  guides: readonly GuideSummary[]
}) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Guides', href: '/guides' },
    { label: pillar.title },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <Navbar currentPath="/guides" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-10 sm:py-14">
          <div className="swiss-container space-y-6">
            <Breadcrumb items={breadcrumbs} />
            <header className="border-t border-[#111827] pt-5 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="swiss-label text-[#7A602B]">Content Pillar</span>
                <span className="font-mono text-[11px] text-[#4B5563]">
                  {guides.length} Published Guide{guides.length === 1 ? '' : 's'}
                </span>
              </div>
              <h1 className="swiss-display text-[clamp(2rem,4.2vw,3.5rem)] text-[#111827]">
                {pillar.title}
              </h1>
              <p className="text-[15px] sm:text-base text-[#4B5563] max-w-2xl leading-relaxed">
                {pillar.description}
              </p>
            </header>

            <nav aria-label="All content pillars" className="flex flex-wrap gap-2 pt-2">
              <Link
                href="/guides"
                className="px-3.5 py-2 border border-[#D9DEE5] bg-[#FFFFFF] hover:border-[#111827] text-xs font-semibold text-[#4B5563] hover:text-[#111827] transition-colors"
              >
                All Guides
              </Link>
              {GUIDE_PILLARS.map((item) => {
                const active = item.slug === pillar.slug
                return (
                  <Link
                    key={item.slug}
                    href={`/guides/${item.slug}`}
                    aria-current={active ? 'page' : undefined}
                    className={`px-3.5 py-2 border text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#111827] border-[#111827] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] border-[#D9DEE5] text-[#4B5563] hover:border-[#111827] hover:text-[#111827]'
                    }`}
                  >
                    {item.shortTitle}
                  </Link>
                )
              })}
            </nav>
          </div>
        </section>

        <section className="py-10 sm:py-14 bg-[#FFFFFF]">
          <div className="swiss-container space-y-10">
            {guides.length === 0 ? (
              <div className="border border-[#D9DEE5] bg-[#F4F3EF] p-8 sm:p-10 space-y-4">
                <h2 className="font-heading font-bold text-xl text-[#111827]">
                  Verified guides in this pillar are in editorial review.
                </h2>
                <p className="text-sm text-[#4B5563] max-w-xl leading-relaxed">
                  We publish guides only after checking every fact against official issuing bank PDFs and policy pages. In the meantime, explore our live cards, comparisons, and calculator below.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link href="/cards" className="swiss-btn-primary px-5 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none">
                    Explore Credit Cards →
                  </Link>
                  <Link href="/compare" className="swiss-btn-secondary px-5 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none">
                    Compare Cards
                  </Link>
                  <Link href="/calculator" className="swiss-btn-secondary px-5 py-2.5 text-xs uppercase tracking-[0.06em] rounded-none">
                    Cashback Calculator
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D9DEE5]">
                {guides.map((guide, i) => (
                  <article
                    key={guide.slug}
                    className="border-r border-b border-[#D9DEE5] p-6 bg-[#FFFFFF] hover:bg-[#F4F3EF]/60 flex flex-col justify-between gap-5 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="swiss-index text-[#7A602B]">{String(i + 1).padStart(2, '0')}</span>
                        <span className="swiss-label text-[#2F4A3E]">{guide.category}</span>
                      </div>
                      <h2 className="font-heading font-bold text-lg text-[#111827] leading-snug tracking-[-0.02em]">
                        <Link href={`/guides/${guide.slug}`} className="hover:underline underline-offset-4">
                          {guide.title}
                        </Link>
                      </h2>
                      <p className="text-[13px] text-[#4B5563] leading-relaxed">{guide.description}</p>
                    </div>
                    <div className="border-t border-[#D9DEE5] pt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#4B5563]">
                      <span>{guide.readingTimeMinutes} min · {formatDisplayDate(guide.updatedAt || guide.publishedAt)}</span>
                      <Link href={`/guides/${guide.slug}`} className="font-sans font-semibold text-[#111827] underline underline-offset-4">
                        Read →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
