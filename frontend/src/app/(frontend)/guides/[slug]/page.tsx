import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { TrackView } from '@/components/ui/TrackView'
import { JsonLd } from '@/components/ui/JsonLd'
import { getGuidePillarBySlug, resolveGuidePillarSlug } from '@/data/guidePillars'
import { SITE_INFO, getSiteUrl } from '@/data/site'
import {
  getPublishedCardBySlug,
  getPublishedGuideBySlug,
  getPublishedGuides,
  getRelatedGuides,
} from '@/lib/content'
import { formatDisplayDate } from '@/lib/format'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export function generateStaticParams() {
  const published = getPublishedGuides()
  if (published.length === 0) {
    return [{ slug: 'coming-soon' }]
  }
  return published.map((guide) => ({ slug: guide.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const guide = getPublishedGuideBySlug(slug)
  if (!guide) {
    return {
      title: 'Guides Coming Soon — Cashback Credit Card',
      robots: { index: false, follow: false },
    }
  }
  return buildPageMetadata({
    title: guide.seoTitle || guide.title,
    description: guide.seoDescription || guide.description,
    path: `/guides/${guide.slug}`,
    type: 'article',
  })
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const guide = getPublishedGuideBySlug(slug)
  if (!guide) {
    if (getPublishedGuides().length === 0 && slug === 'coming-soon') {
      return (
        <>
          <Navbar currentPath="/guides" />
          <main id="main-content" className="flex-1 bg-[#FFFFFF] py-16">
            <div className="max-w-xl mx-auto px-4 text-center space-y-4">
              <h1 className="font-heading font-extrabold text-3xl text-[#111827]">Guides Coming Soon</h1>
              <p className="text-sm text-[#4B5563] bg-[#FFFFFF]">
                Educational guides will appear here once reviewed against official issuer documents.
              </p>
              <Link href="/cards" className="inline-block px-5 py-2.5 rounded-md bg-[#111827] text-[#FFFFFF] text-xs font-semibold">
                Explore Verified Cards
              </Link>
            </div>
          </main>
          <Footer />
        </>
      )
    }
    notFound()
  }

  const relatedCards = (guide.relatedCardSlugs || [])
    .map((cardSlug) => getPublishedCardBySlug(cardSlug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))

  const relatedGuides = getRelatedGuides(guide, 3)
  const pillarSlug = resolveGuidePillarSlug(guide)
  const pillar = getGuidePillarBySlug(pillarSlug)

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Guides', href: '/guides' },
    ...(pillar ? [{ label: pillar.shortTitle, href: `/guides/${pillar.slug}` }] : []),
    { label: guide.title },
  ]

  const siteUrl = getSiteUrl()
  const faqs = guide.faqs || []

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: guide.title,
          description: guide.description,
          image: guide.coverImage ? `${siteUrl}${guide.coverImage}` : `${siteUrl}/images/logo.png`,
          author: { '@type': 'Organization', name: guide.author },
          publisher: {
            '@type': 'Organization',
            name: SITE_INFO.name,
            logo: {
              '@type': 'ImageObject',
              url: `${siteUrl}/images/logo.png`,
            },
          },
          datePublished: guide.publishedAt || guide.lastVerifiedAt,
          dateModified: guide.updatedAt || guide.lastVerifiedAt,
          mainEntityOfPage: `${siteUrl}/guides/${guide.slug}/`,
        }}
      />
      {faqs.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          }}
        />
      )}
      <Navbar currentPath="/guides" />
      <TrackView
        event="guide_view"
        params={{
          guide_slug: guide.slug,
          guide_title: guide.title,
          category: guide.category,
        }}
      />
      <main id="main-content" className="flex-1 bg-[#FFFFFF]">
        <section className="bg-[#F4F3EF] border-b border-[#D9DEE5] py-10 sm:py-14">
          <div className="swiss-container space-y-6">
            <Breadcrumb items={breadcrumbs} />
            <header className="border-t border-[#111827] pt-5 space-y-4 max-w-4xl">
              <div className="swiss-label text-[#2F4A3E]">{guide.category}</div>
              <h1 className="swiss-display text-[clamp(2rem,4vw,3.4rem)] text-[#111827]">
                {guide.title}
              </h1>
              <p className="text-[15px] sm:text-lg text-[#4B5563] leading-relaxed max-w-3xl">
                {guide.description}
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[11px] text-[#4B5563] pt-2 border-t border-[#D9DEE5]">
                <span>Author: <strong className="text-[#111827]">{guide.author}</strong></span>
                <span>Published: <strong className="text-[#111827]">{formatDisplayDate(guide.publishedAt)}</strong></span>
                <span>Updated: <strong className="text-[#111827]">{formatDisplayDate(guide.updatedAt)}</strong></span>
                <span>{guide.readingTimeMinutes} min read</span>
              </div>
            </header>
          </div>
        </section>

        <section className="py-10 sm:py-14 bg-[#FFFFFF]">
          <div className="swiss-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <article className="lg:col-span-8 space-y-10 min-w-0">
              {/* Collapsible Mobile TOC */}
              {guide.toc.length > 0 && (
                <details className="lg:hidden border border-[#D9DEE5] p-5 bg-[#F4F3EF]">
                  <summary className="swiss-label text-[#111827] cursor-pointer">
                    Table of Contents
                  </summary>
                  <ul className="mt-3 space-y-2 text-xs">
                    {guide.toc.map((item) => (
                      <li key={item.id} className={item.level === 3 ? 'pl-4' : ''}>
                        <a href={`#${item.id}`} className="text-[#111827] underline underline-offset-2">
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              {guide.quickAnswer && (
                <aside className="border-l-2 border-[#2F4A3E] border-t border-r border-b border-t-[#D9DEE5] border-r-[#D9DEE5] border-b-[#D9DEE5] bg-[#EEF2EF] p-5 sm:p-6 space-y-1.5">
                  <div className="swiss-label text-[#2F4A3E]">Quick Answer</div>
                  <p className="text-[14px] sm:text-[15px] text-[#111827] leading-relaxed font-medium">
                    {guide.quickAnswer}
                  </p>
                </aside>
              )}

              <div className="max-w-[68ch]">
                <MarkdownContent markdown={guide.body} />
              </div>

              {faqs.length > 0 && (
                <section className="border-t border-[#111827] pt-8 space-y-4">
                  <h2 className="font-heading font-extrabold text-xl text-[#111827]">
                    Frequently Asked Questions
                  </h2>
                  <div className="border-t border-[#D9DEE5] divide-y divide-[#D9DEE5]">
                    {faqs.map((faq, idx) => (
                      <details key={idx} className="group py-4">
                        <summary className="font-heading font-bold text-[15px] text-[#111827] cursor-pointer list-none flex items-center justify-between gap-4">
                          <span>{faq.question}</span>
                          <span aria-hidden="true" className="font-mono text-[#4B5563] group-open:rotate-45 transition-transform text-xl leading-none shrink-0">+</span>
                        </summary>
                        <p className="text-[13px] sm:text-sm text-[#4B5563] mt-2.5 leading-relaxed max-w-2xl">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* Official Sources */}
              <aside className="border-l-2 border-[#D9BC80] border-t border-r border-b border-t-[#D9DEE5] border-r-[#D9DEE5] border-b-[#D9DEE5] p-6 bg-[#F4F3EF] space-y-3 text-xs">
                <h2 className="swiss-label text-[#111827]">Official Sources &amp; References</h2>
                <ul className="list-disc pl-4 space-y-1.5 text-[#4B5563]">
                  {guide.officialSources.map((src, idx) => (
                    <li key={idx}>
                      <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 text-[#111827] font-medium">
                        {src.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </aside>

              {/* Article Footer: Tools, Author & Disclaimers */}
              <section className="border border-[#D9DEE5] p-6 bg-[#FFFFFF] space-y-3 text-xs">
                <h2 className="swiss-label text-[#111827]">About This Guide &amp; Disclosures</h2>
                <p className="text-[#4B5563] leading-relaxed">
                  <strong className="text-[#111827]">Author:</strong> {guide.author} (last verified {formatDisplayDate(guide.lastVerifiedAt)}). All card-specific facts are checked against official issuing bank PDFs and product pages. Worked examples are illustrative only.
                </p>
                <p className="text-[#4B5563] leading-relaxed">
                  <strong className="text-[#111827]">Editorial Disclaimer &amp; Affiliate Disclosure:</strong> This article is for general education — not personal financial advice. Some links on this site may earn a referral commission at zero extra cost to you, without affecting facts or bank terms. See our{' '}
                  <Link href="/editorial-method" className="underline underline-offset-2 text-[#111827]">Editorial Policy</Link>,{' '}
                  <Link href="/how-we-review" className="underline underline-offset-2 text-[#111827]">How We Review Cards</Link>,{' '}
                  <Link href="/corrections-policy" className="underline underline-offset-2 text-[#111827]">Corrections Policy</Link>, and{' '}
                  <Link href="/affiliate-disclosure" className="underline underline-offset-2 text-[#111827]">Affiliate Disclosure</Link>.
                </p>
                <div className="flex flex-wrap gap-5 pt-3 border-t border-[#D9DEE5] font-semibold uppercase tracking-[0.06em] text-[11px]">
                  <Link href="/calculator" className="text-[#111827] underline underline-offset-4">Cashback Calculator</Link>
                  <Link href="/compare" className="text-[#111827] underline underline-offset-4">Compare Cards</Link>
                  <Link href="/#card-finder" className="text-[#111827] underline underline-offset-4">Smart Card Finder</Link>
                </div>
              </section>

              {relatedCards.length > 0 && (
                <section className="border-t border-[#111827] pt-8 space-y-4">
                  <h2 className="font-heading font-extrabold text-xl text-[#111827]">Relevant Verified Credit Cards</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#D9DEE5]">
                    {relatedCards.map((rc) => (
                      <Link
                        key={rc.slug}
                        href={`/cards/${rc.slug}`}
                        className="border-r border-b border-[#D9DEE5] p-5 hover:bg-[#F4F3EF] bg-[#FFFFFF] block transition-colors"
                      >
                        <div className="swiss-label text-[#4B5563]">{rc.bank}</div>
                        <div className="font-heading font-bold text-base text-[#111827] mt-1">{rc.name}</div>
                        <div className="text-xs text-[#2F4A3E] font-medium mt-1.5">{rc.headlineBenefit}</div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {relatedGuides.length > 0 && (
                <section className="border-t border-[#111827] pt-8 space-y-4">
                  <h2 className="font-heading font-extrabold text-xl text-[#111827]">Related Guides</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#D9DEE5]">
                    {relatedGuides.map((rg) => (
                      <Link
                        key={rg.slug}
                        href={`/guides/${rg.slug}`}
                        className="border-r border-b border-[#D9DEE5] p-5 hover:bg-[#F4F3EF] bg-[#FFFFFF] block transition-colors"
                      >
                        <div className="swiss-label text-[#2F4A3E]">{rg.category}</div>
                        <div className="font-heading font-bold text-base text-[#111827] mt-1">{rg.title}</div>
                        <div className="text-xs text-[#4B5563] mt-1.5">{rg.description}</div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </article>

            {/* Desktop Sticky TOC */}
            {guide.toc.length > 0 && (
              <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 space-y-5">
                <nav aria-label="Table of contents" className="border border-[#D9DEE5] p-6 bg-[#F4F3EF] space-y-3">
                  <div className="swiss-label text-[#111827] border-b border-[#D9DEE5] pb-2.5">On This Page</div>
                  <ul className="space-y-2.5 text-xs">
                    {guide.toc.map((item) => (
                      <li key={item.id} className={item.level === 3 ? 'pl-3' : ''}>
                        <a href={`#${item.id}`} className="text-[#4B5563] hover:text-[#111827] hover:underline underline-offset-2 leading-snug block">
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="border border-[#111827] p-6 bg-[#FFFFFF] space-y-3 text-xs">
                  <div className="swiss-label text-[#111827]">Practical Tools</div>
                  <div className="flex flex-col gap-2 font-semibold">
                    <Link href="/calculator" className="text-[#111827] underline underline-offset-4">Cashback Calculator →</Link>
                    <Link href="/compare" className="text-[#111827] underline underline-offset-4">Compare Cards →</Link>
                    <Link href="/#card-finder" className="text-[#111827] underline underline-offset-4">Smart Card Finder →</Link>
                  </div>
                </div>
              </aside>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
