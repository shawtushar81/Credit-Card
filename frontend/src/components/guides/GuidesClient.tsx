'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { trackEvent } from '@/lib/analytics'
import type { GuideSummary } from '@/lib/content'
import { formatDisplayDate } from '@/lib/format'
import { filterGuidesByQuery } from '@/lib/search'

function GuideCard({ guide, badge, featured = false }: { guide: GuideSummary; badge?: string; featured?: boolean }) {
  return (
    <article
      className={`h-full p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors ${
        featured
          ? 'bg-[#111827] text-[#F4F3EF] border-t border-[#D9BC80]'
          : 'border-r border-b border-[#D9DEE5] bg-[#FFFFFF] hover:bg-[#F4F3EF]/60'
      }`}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className={`swiss-label ${featured ? 'text-[#D9BC80]' : 'text-[#2F4A3E]'}`}>
            {guide.category}
          </span>
          {badge && (
            <span className={`font-mono text-[10px] uppercase tracking-[0.08em] px-2 py-0.5 border ${
              featured ? 'border-[#D9BC80]/50 text-[#D9BC80]' : 'border-[#D9DEE5] bg-[#F4F3EF] text-[#111827]'
            }`}>
              {badge}
            </span>
          )}
        </div>
        <h3 className={`font-heading font-bold leading-snug tracking-[-0.02em] ${
          featured ? 'text-2xl text-[#FFFFFF]' : 'text-lg text-[#111827]'
        }`}>
          <Link
            href={`/guides/${guide.slug}`}
            onClick={() =>
              trackEvent('related_guide_clicked', {
                guide_slug: guide.slug,
                category: guide.category,
                cta_location: 'guides_index',
              })
            }
            className="hover:underline underline-offset-4"
          >
            {guide.title}
          </Link>
        </h3>
        <p className={`text-[13px] leading-relaxed ${featured ? 'text-[#D1D5DB]' : 'text-[#4B5563]'}`}>
          {guide.description}
        </p>
      </div>
      <div className={`border-t pt-3.5 space-y-2 text-xs ${featured ? 'border-[#374151]' : 'border-[#D9DEE5]'}`}>
        <div className={`flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] ${
          featured ? 'text-[#D1D5DB]' : 'text-[#4B5563]'
        }`}>
          <span>{guide.author} · {guide.readingTimeMinutes} min read</span>
          <span>{formatDisplayDate(guide.updatedAt || guide.publishedAt)}</span>
        </div>
        <Link
          href={`/guides/${guide.slug}`}
          className={`inline-block font-semibold underline underline-offset-4 ${
            featured ? 'text-[#D9BC80] hover:text-[#FFFFFF]' : 'text-[#111827]'
          }`}
        >
          Read Article →
        </Link>
      </div>
    </article>
  )
}

export function GuidesClient({ guides }: { guides: readonly GuideSummary[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const lastSearchRef = useRef('')

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2 || trimmed === lastSearchRef.current) return
    const timer = window.setTimeout(() => {
      lastSearchRef.current = trimmed
      trackEvent('guide_search', { query_length: trimmed.length })
    }, 600)
    return () => window.clearTimeout(timer)
  }, [query])

  const categories = useMemo(
    () => Array.from(new Set(guides.map((g) => g.category))).sort(),
    [guides]
  )

  const isFiltering = query.trim().length > 0 || Boolean(category)

  const filtered = useMemo(() => {
    const byQuery = filterGuidesByQuery(guides, query)
    return category ? byQuery.filter((g) => g.category === category) : byQuery
  }, [guides, query, category])

  const featured = useMemo(() => guides.filter((g) => g.featured), [guides])
  const popular = useMemo(() => guides.filter((g) => g.popular), [guides])

  if (guides.length === 0) {
    return (
      <div className="border border-[#D9DEE5] bg-[#F4F3EF] p-10 text-center space-y-2">
        <p className="text-sm font-semibold text-[#111827]">No educational guides are published yet.</p>
        <p className="text-xs text-[#4B5563] max-w-xl mx-auto">
          New guides are published here after official issuer documents are verified. Draft guides remain unpublished until reviewed.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-12">
      {/* Search & Category Navigation */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor="guides-search" className="sr-only">
              Search guides
            </label>
            <input
              id="guides-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cashback caps, 18% GST, MCC exclusions..."
              className="w-full px-4 py-3 text-sm border border-[#111827] rounded-none bg-[#FFFFFF] text-[#111827] placeholder:text-[#687386]"
            />
          </div>
          {isFiltering && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setCategory('')
              }}
              className="swiss-btn-secondary px-5 py-3 text-xs uppercase tracking-[0.06em] rounded-none cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        <nav aria-label="Guide categories" className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`px-3.5 py-2 border font-semibold cursor-pointer rounded-none transition-colors ${
              !category
                ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]'
                : 'bg-[#FFFFFF] text-[#4B5563] border-[#D9DEE5] hover:border-[#111827] hover:text-[#111827]'
            }`}
          >
            All Topics ({guides.length})
          </button>
          {categories.map((cat) => {
            const count = guides.filter((g) => g.category === cat).length
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat)
                  trackEvent('guide_category_selected', { category: cat })
                }}
                className={`px-3.5 py-2 border font-semibold cursor-pointer rounded-none transition-colors ${
                  category === cat
                    ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]'
                    : 'bg-[#FFFFFF] text-[#4B5563] border-[#D9DEE5] hover:border-[#111827] hover:text-[#111827]'
                }`}
              >
                {cat} ({count})
              </button>
            )
          })}
        </nav>
      </div>

      {isFiltering ? (
        <section className="space-y-5">
          <h2 className="font-heading font-extrabold text-2xl text-[#111827] border-b border-[#111827] pb-3">
            Matching Guides ({filtered.length})
          </h2>
          {filtered.length === 0 ? (
            <div className="border border-[#D9DEE5] bg-[#F4F3EF] p-8 text-sm text-[#4B5563]">
              No guides matched your search. Try clearing filters or searching a broader keyword.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[#D9DEE5]">
              {filtered.map((guide) => (
                <GuideCard key={guide.slug} guide={guide} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Featured Guides */}
          {featured.length > 0 && (
            <section className="space-y-5">
              <div className="flex items-center gap-3 border-b border-[#111827] pb-3">
                <span className="swiss-index text-[#7A602B]">01</span>
                <h2 className="font-heading font-extrabold text-2xl text-[#111827] tracking-[-0.025em]">
                  Featured Essays
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {featured.map((guide) => (
                  <GuideCard key={guide.slug} guide={guide} badge="Featured" featured />
                ))}
              </div>
            </section>
          )}

          {/* Latest Guides */}
          <section className="space-y-5">
            <div className="flex items-center gap-3 border-b border-[#111827] pb-3">
              <span className="swiss-index text-[#7A602B]">02</span>
              <h2 className="font-heading font-extrabold text-2xl text-[#111827] tracking-[-0.025em]">
                Latest Articles
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[#D9DEE5]">
              {guides.map((guide) => (
                <GuideCard key={guide.slug} guide={guide} />
              ))}
            </div>
          </section>

          {/* Popular / Essential Guides (manually curated via frontmatter flag — no invented traffic metrics) */}
          {popular.length > 0 && (
            <section className="border border-[#D9DEE5] bg-[#F4F3EF] p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-heading font-extrabold text-xl text-[#111827]">Essential Reading</h2>
                <p className="text-xs text-[#4B5563] mt-1">
                  Core guides selected by our editorial team (no synthetic popularity or view counts).
                </p>
              </div>
              <ul className="border-t border-[#111827] divide-y divide-[#D9DEE5] text-sm">
                {popular.map((guide, i) => (
                  <li key={guide.slug} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-baseline gap-3.5">
                      <span className="swiss-index text-[#7A602B]">{String(i + 1).padStart(2, '0')}</span>
                      <Link href={`/guides/${guide.slug}`} className="font-heading font-bold text-[#111827] hover:underline underline-offset-4">
                        {guide.title}
                      </Link>
                    </div>
                    <span className="font-mono text-[11px] text-[#4B5563]">{guide.category} · {guide.readingTimeMinutes} min</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}
