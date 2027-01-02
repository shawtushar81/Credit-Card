import type { CardCategorySlug } from '@/types'

export interface CardCategory {
  slug: CardCategorySlug
  name: string
  description: string
}

export const CARD_CATEGORIES: readonly CardCategory[] = [
  { slug: 'cashback', name: 'Cashback Cards', description: 'Direct statement or wallet cashback on everyday spends.' },
  { slug: 'shopping', name: 'Shopping Cards', description: 'Higher rates on online retail and marketplaces.' },
  { slug: 'fuel', name: 'Fuel Cards', description: 'Co-branded fuel savings and surcharge waiver cards.' },
  { slug: 'travel', name: 'Travel Cards', description: 'Cards built for flights, hotels, and airport lounge benefits.' },
  { slug: 'lifetime-free', name: 'Lifetime Free Cards', description: 'Cards with ₹0 joining and ₹0 annual renewal fee.' },
  { slug: 'beginner', name: 'Beginner-Friendly Cards', description: 'Transparent starter cards with low or zero fixed fees.' },
  { slug: 'premium', name: 'Premium Cards', description: 'Higher-tier cards with concierge and travel privileges.' },
  { slug: 'upi', name: 'UPI Credit Cards', description: 'RuPay credit cards linked for eligible UPI QR merchant spends.' },
  { slug: 'dining', name: 'Dining Cards', description: 'Savings on food delivery, dining, and quick commerce.' },
]

export const HOMEPAGE_CATEGORY_SLUGS: readonly CardCategorySlug[] = [
  'cashback',
  'shopping',
  'dining',
  'lifetime-free',
  'beginner',
  'fuel',
  'upi',
]

export interface NavLinkItem {
  href: string
  label: string
}

export const PRIMARY_NAV_LINKS: readonly NavLinkItem[] = [
  { href: '/', label: 'Home' },
  { href: '/cards', label: 'Credit Cards' },
  { href: '/compare', label: 'Compare' },
  { href: '/calculator', label: 'Cashback Calculator' },
  { href: '/guides', label: 'Guides' },
  { href: '/about', label: 'About' },
]

export const MOBILE_NAV_LINKS: readonly NavLinkItem[] = [
  ...PRIMARY_NAV_LINKS,
  { href: '/offers', label: 'Offers' },
  { href: '/editorial-method', label: 'Editorial Policy' },
  { href: '/contact', label: 'Contact Us' },
]

export const FOOTER_PLATFORM_LINKS: readonly NavLinkItem[] = [
  { href: '/', label: 'Home' },
  { href: '/cards', label: 'Credit Cards' },
  { href: '/compare', label: 'Compare' },
  { href: '/calculator', label: 'Calculator' },
  { href: '/guides', label: 'Guides' },
]

export const FOOTER_COMPANY_LINKS: readonly NavLinkItem[] = [
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact Us' },
  { href: '/editorial-method', label: 'Editorial Policy' },
]

export const FOOTER_LEGAL_LINKS: readonly NavLinkItem[] = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms and Conditions' },
  { href: '/affiliate-disclosure', label: 'Affiliate Disclosure' },
]

export const SITE_INFO = {
  name: 'Cashback Credit Card',
  domain: 'cashbackcreditcard.in',
  tagline: 'Compare credit cards in India, understand cashback benefits and discover the right card for your spending habits.',
  ownerName: 'Tushar Shaw',
  email: 'official@cashbackcreditcard.in',
  address: 'PS IXL Building, 5th Flr, Room 511, Biswa Bangla Sarani, Atghara, New Town, Kolkata, WB 700136',
} as const

export function getSiteUrl(): string {
  const fallback = `https://${SITE_INFO.domain}`
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!raw) return fallback

  const cleaned = raw.replace(/\/+$/, '')
  try {
    const parsed = new URL(cleaned)
    const isLocalHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'
    // Guard against accidentally baking localhost URLs into production static exports
    if (isLocalHost && process.env.NODE_ENV === 'production') {
      return fallback
    }
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '')
  } catch {
    return fallback
  }
}
