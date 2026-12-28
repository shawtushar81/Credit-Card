'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { GuideSummary } from '@/lib/content'
import { formatDisplayDate } from '@/lib/format'
import { filterGuidesByQuery } from '@/lib/search'

export function GuidesClient({ guides }: { guides: readonly GuideSummary[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')

  const categories = useMemo(
    () => Array.from(new Set(guides.map((g) => g.category))).sort(),
    [guides]
  )

  const filtered = useMemo(() => {
    const byQuery = filterGuidesByQuery(guides, query)
    return category ? byQuery.filter((g) => g.category === category) : byQuery
  }, [guides, query, category])

  if (guides.length === 0) {
    return (
      <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-8 text-center space-y-2">
        <p className="text-sm font-semibold text-[#172033]">No educational guides are published yet.</p>
        <p className="text-xs text-[#687386] bg-[#FFFFFF] max-w-xl mx-auto">
          New guides are published here after official issuer documents are verified. Draft guides are kept unpublished until reviewed.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          aria-label="Search guides"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search guides..."
          className="flex-1 px-4 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
        />
        {categories.length > 1 && (
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-6 text-sm text-[#687386]">
          No guides matched your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((guide) => (
            <article key={guide.slug} className="border border-[#E5E8ED] rounded-xl p-5 bg-[#FFFFFF] flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-[#16865B] bg-[#FFFFFF]">{guide.category}</div>
                <h2 className="font-heading font-bold text-lg text-[#101D35] mt-1">
                  <Link href={`/guides/${guide.slug}`} className="hover:underline">
                    {guide.title}
                  </Link>
                </h2>
                <p className="text-xs text-[#687386] bg-[#FFFFFF] mt-2 leading-relaxed">{guide.description}</p>
              </div>
              <div className="border-t border-[#E5E8ED] pt-3 flex items-center justify-between text-xs">
                <span className="text-[#687386] bg-[#FFFFFF]">
                  {guide.readingTimeMinutes} min • Checked {formatDisplayDate(guide.lastVerifiedAt)}
                </span>
                <Link href={`/guides/${guide.slug}`} className="font-semibold text-[#101D35] underline">
                  Read
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
