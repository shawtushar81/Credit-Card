import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { HeroSection } from '@/components/home/HeroSection'
import { FinderSection } from '@/components/home/FinderSection'
import { PopularCardsSection } from '@/components/home/PopularCardsSection'
import { CategoryGridSection } from '@/components/home/CategoryGridSection'
import { CompareBannerSection } from '@/components/home/CompareBannerSection'
import { CalculatorBannerSection } from '@/components/home/CalculatorBannerSection'
import { OffersSection } from '@/components/home/OffersSection'
import { GuidesSection } from '@/components/home/GuidesSection'
import { TrustSection } from '@/components/home/TrustSection'
import { getPublishedHomeData } from '@/lib/data/payload'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const { cards, offers, guides, visibleCategories } = await getPublishedHomeData()

  return (
    <>
      <Navbar currentPath="/" />

      <main id="main-content" className="flex-1 min-w-0">
        <HeroSection publishedCardCount={cards.length} />
        <FinderSection />
        <PopularCardsSection cards={cards} />
        <CategoryGridSection visibleCategories={visibleCategories} />
        <CompareBannerSection />
        <CalculatorBannerSection />
        <OffersSection offers={offers} />
        <GuidesSection guides={guides} />
        <TrustSection />
      </main>

      <Footer />
    </>
  )
}
