import Link from 'next/link'

interface CategoryItem {
  slug: string
  name: string
  description: string
}

export function CategoryGridSection({ visibleCategories }: { visibleCategories: CategoryItem[] }) {
  if (visibleCategories.length === 0) return null

  return (
    <section className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="font-heading font-bold text-2xl text-[#101D35] mb-2">Explore by Category</h2>
        <p className="text-sm text-[#172033] mb-6">
          Categories without verified published cards stay hidden automatically.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleCategories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/cards?category=${encodeURIComponent(cat.slug)}`}
              className="bg-[#FFFFFF] border border-[#E5E8ED] hover:border-[#101D35] rounded-lg p-5 transition block"
            >
              <h3 className="font-heading font-bold text-base text-[#101D35]">{cat.name}</h3>
              <p className="text-xs text-[#687386] bg-[#FFFFFF] mt-1.5 leading-relaxed">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
