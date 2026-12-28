import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { CardProductTile } from '@/components/cards/CardProductTile'
import { searchPublishedContent } from '@/lib/data/payload'

export const dynamic = 'force-dynamic'

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q = '' } = await searchParams
  const result = await searchPublishedContent(q)

  return (
    <>
      <Navbar currentPath="/search" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
          <div>
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">
              Search Credit Cards &amp; Guides
            </h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1.5">
              Searches only verified published cards and guides stored in Payload.
            </p>
          </div>

          <form action="/search" method="get" role="search" className="flex flex-col sm:flex-row gap-3">
            <label htmlFor="site-search-input" className="sr-only">
              Search keyword
            </label>
            <input
              id="site-search-input"
              type="search"
              name="q"
              defaultValue={result.query}
              placeholder="Try SBI, Swiggy, Airtel, Amazon, GST..."
              className="flex-1 px-4 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-md bg-[#101D35] hover:bg-[#192B49] text-[#FFFFFF] text-sm font-semibold cursor-pointer"
            >
              Search
            </button>
          </form>

          {!result.dbConnected ? (
            <div className="border border-[#E5E8ED] rounded-xl p-6 text-sm text-[#687386] bg-[#FFFFFF]">
              Database connection is not configured yet. Once <code>DATABASE_URL</code> and <code>PAYLOAD_SECRET</code> are set and verified content is published, results will appear here.
            </div>
          ) : result.query.length > 0 && result.cards.length === 0 && result.guides.length === 0 ? (
            <div className="border border-[#E5E8ED] rounded-xl p-6 text-sm text-[#687386] bg-[#FFFFFF]">
              No published credit cards or guides matched &quot;<strong className="text-[#172033]">{result.query}</strong>&quot;.
            </div>
          ) : (
            <div className="space-y-8">
              {result.cards.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-heading font-bold text-xl text-[#101D35]">
                    Matching Cards ({result.cards.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {result.cards.map((card) => (
                      <CardProductTile key={card.slug} card={card} />
                    ))}
                  </div>
                </section>
              )}

              {result.guides.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-heading font-bold text-xl text-[#101D35]">
                    Matching Guides ({result.guides.length})
                  </h2>
                  <div className="space-y-3">
                    {result.guides.map((guide) => (
                      <Link
                        key={guide.id}
                        href={`/guides/${guide.slug}`}
                        className="block border border-[#E5E8ED] rounded-lg p-4 hover:border-[#101D35] bg-[#FFFFFF]"
                      >
                        <div className="font-heading font-bold text-sm text-[#101D35]">{guide.title}</div>
                        <p className="text-xs text-[#687386] bg-[#FFFFFF] mt-1">{guide.summary}</p>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
