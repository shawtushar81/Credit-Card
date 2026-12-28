import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { JsonLd } from '@/components/ui/JsonLd'
import { getSiteUrl } from '@/data/site'
import { getPublishedCardBySlug, getPublishedGuideBySlug, getPublishedGuides } from '@/lib/content'
import { formatDisplayDate } from '@/lib/format'
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo'

export function generateStaticParams() {
  return getPublishedGuides().map((guide) => ({ slug: guide.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const guide = getPublishedGuideBySlug(slug)
  if (!guide) {
    return { title: 'Guide Not Found — Cashback Credit Card' }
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
  if (!guide) notFound()

  const relatedCards = (guide.relatedCardSlugs || [])
    .map((cardSlug) => getPublishedCardBySlug(cardSlug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))

  const relatedGuides = (guide.relatedGuideSlugs || [])
    .map((gSlug) => getPublishedGuideBySlug(gSlug))
    .filter((g): g is NonNullable<typeof g> => Boolean(g))

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Guides', href: '/guides' },
    { label: guide.title },
  ]

  const siteUrl = getSiteUrl()

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: guide.title,
          description: guide.description,
          author: { '@type': 'Organization', name: guide.author },
          datePublished: guide.publishedAt || guide.lastVerifiedAt,
          dateModified: guide.updatedAt || guide.lastVerifiedAt,
          mainEntityOfPage: `${siteUrl}/guides/${guide.slug}`,
        }}
      />
      <Navbar currentPath="/guides" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <Breadcrumb items={breadcrumbs} />

          <header className="border-b border-[#E5E8ED] pb-6 space-y-2.5">
            <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">{guide.category}</div>
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35] leading-tight">
              {guide.title}
            </h1>
            <p className="text-sm sm:text-base text-[#687386] bg-[#FFFFFF] leading-relaxed">
              {guide.description}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#687386] bg-[#FFFFFF] pt-1">
              <span>Author: <strong className="text-[#172033]">{guide.author}</strong></span>
              <span>Reading time: <strong className="text-[#172033]">{guide.readingTimeMinutes} min</strong></span>
              <span>Updated: <strong className="text-[#172033]">{formatDisplayDate(guide.updatedAt)}</strong></span>
              <span>Last verified: <strong className="text-[#172033]">{formatDisplayDate(guide.lastVerifiedAt)}</strong></span>
            </div>
          </header>

          {guide.toc.length > 0 && (
            <nav aria-label="Table of contents" className="border border-[#E5E8ED] rounded-xl p-5 bg-[#F5F6F8] space-y-2">
              <div className="font-heading font-bold text-sm text-[#101D35]">Table of Contents</div>
              <ul className="space-y-1 text-xs">
                {guide.toc.map((item) => (
                  <li key={item.id} className={item.level === 3 ? 'pl-4' : ''}>
                    <a href={`#${item.id}`} className="text-[#101D35] underline">
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="max-w-[72ch]">
            <MarkdownContent markdown={guide.body} />
          </div>

          <aside className="border border-[#E5E8ED] rounded-xl p-5 bg-[#F5F6F8] space-y-2 text-xs">
            <h2 className="font-heading font-bold text-sm text-[#101D35]">Official Sources &amp; References</h2>
            <ul className="list-disc pl-4 space-y-1 text-[#172033]">
              {guide.officialSources.map((src, idx) => (
                <li key={idx}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline text-[#101D35]">
                    {src.label}
                  </a>
                </li>
              ))}
            </ul>
          </aside>

          {relatedCards.length > 0 && (
            <section className="border-t border-[#E5E8ED] pt-6 space-y-3">
              <h2 className="font-heading font-bold text-lg text-[#101D35]">Related Credit Cards</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedCards.map((rc) => (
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

          {relatedGuides.length > 0 && (
            <section className="border-t border-[#E5E8ED] pt-6 space-y-3">
              <h2 className="font-heading font-bold text-lg text-[#101D35]">Related Guides</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedGuides.map((rg) => (
                  <Link
                    key={rg.slug}
                    href={`/guides/${rg.slug}`}
                    className="border border-[#E5E8ED] rounded-lg p-4 hover:border-[#101D35] bg-[#FFFFFF] block"
                  >
                    <div className="font-bold text-sm text-[#101D35]">{rg.title}</div>
                    <div className="text-xs text-[#687386] bg-[#FFFFFF] mt-1">{rg.description}</div>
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
