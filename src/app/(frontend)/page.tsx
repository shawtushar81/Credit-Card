import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { HeroSection } from '@/components/home/HeroSection'
import { PopularCardsSection } from '@/components/home/PopularCardsSection'
import { CategoryGridSection } from '@/components/home/CategoryGridSection'
import { GuidesSection } from '@/components/home/GuidesSection'
import { TrustSection } from '@/components/home/TrustSection'
import { getPublishedHomeData } from '@/lib/data/payload'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const { dbStatus, cards, guides, visibleCategories } = await getPublishedHomeData()

  return (
    <>
      <Navbar currentPath="/" />

      <main id="main-content" className="flex-1 min-w-0">
        <HeroSection publishedCardCount={cards.length} />
        <PopularCardsSection cards={cards} dbStatus={dbStatus} />
        <CategoryGridSection visibleCategories={visibleCategories} />
        <GuidesSection guides={guides} dbStatus={dbStatus} />
        <TrustSection />
      </main>

      <Footer />
    </>
  )
}
