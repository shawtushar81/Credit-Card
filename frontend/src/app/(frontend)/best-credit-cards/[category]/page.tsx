import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { LandingPageView } from '@/components/landing-pages/LandingPageView'
import { getLandingPageBySlug, PUBLISHED_LANDING_PAGES } from '@/data/landingPages'
import { getPublishedCards } from '@/lib/content'
import { buildPageMetadata } from '@/lib/seo'
import type { CreditCard } from '@/types'

export function generateStaticParams() {
  return PUBLISHED_LANDING_PAGES.map((page) => ({ category: page.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>
}): Promise<Metadata> {
  const { category } = await params
  const page = getLandingPageBySlug(category)
  if (!page) {
    return { title: 'Category Not Found — Cashback Credit Card' }
  }
  return buildPageMetadata({
    title: page.seoTitle,
    description: page.seoDescription,
    path: `/best-credit-cards/${page.slug}`,
  })
}

export default async function BestCreditCardCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>
}) {
  const { category } = await params
  const page = getLandingPageBySlug(category)
  if (!page) notFound()

  const allCards = getPublishedCards()
  const cards = page.cardSlugs
    .map((slug) => allCards.find((c) => c.slug === slug))
    .filter((c): c is CreditCard => Boolean(c))

  return (
    <>
      <Navbar currentPath="/best-credit-cards" />
      <LandingPageView page={page} cards={cards} />
      <Footer />
    </>
  )
}
