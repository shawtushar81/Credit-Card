import type { CardCategorySlug } from '@/types'

export interface CardCategory {
  slug: CardCategorySlug
  name: string
  description: string
}

export const CARD_CATEGORIES: readonly CardCategory[] = [
  { slug: 'cashback', name: 'Cashback Cards', description: 'Direct statement or wallet cashback on everyday spends.' },
  { slug: 'lifetime-free', name: 'Lifetime Free Cards', description: 'Cards with ₹0 joining and ₹0 annual renewal fee.' },
  { slug: 'shopping', name: 'Shopping Cards', description: 'Higher rates on online retail and marketplaces.' },
  { slug: 'travel', name: 'Travel Cards', description: 'Cards built for flights, hotels, and airport lounge benefits.' },
  { slug: 'fuel', name: 'Fuel Cards', description: 'Co-branded fuel savings and surcharge waiver cards.' },
  { slug: 'dining', name: 'Dining Cards', description: 'Savings on food delivery, dining, and quick commerce.' },
  { slug: 'premium', name: 'Premium Cards', description: 'Higher-tier cards with concierge and travel privileges.' },
  { slug: 'beginner', name: 'Beginner Cards', description: 'Transparent starter cards with low or zero fixed fees.' },
]

export interface NavLinkItem {
  href: string
  label: string
}

export const PRIMARY_NAV_LINKS: readonly NavLinkItem[] = [
  { href: '/cards', label: 'Credit Cards' },
  { href: '/compare', label: 'Compare' },
  { href: '/calculator', label: 'Calculator' },
  { href: '/offers', label: 'Offers' },
  { href: '/guides', label: 'Guides' },
]

export const MOBILE_NAV_LINKS: readonly NavLinkItem[] = [
  { href: '/', label: 'Home' },
  ...PRIMARY_NAV_LINKS,
  { href: '/editorial-method', label: 'Editorial Method' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
]

export const FOOTER_EXPLORE_LINKS: readonly NavLinkItem[] = [
  { href: '/cards', label: 'Credit Cards' },
  { href: '/compare', label: 'Compare Cards' },
  { href: '/calculator', label: 'Cashback Calculator' },
  { href: '/offers', label: 'Latest Offers' },
  { href: '/guides', label: 'Financial Guides' },
  { href: '/search', label: 'Site Search' },
]

export const FOOTER_POLICY_LINKS: readonly NavLinkItem[] = [
  { href: '/about', label: 'About Us' },
  { href: '/editorial-method', label: 'Editorial Method' },
  { href: '/contact', label: 'Contact Us' },
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms and Conditions' },
  { href: '/affiliate-disclosure', label: 'Affiliate Disclosure' },
  { href: '/disclaimer', label: 'Disclaimer' },
]

export const SITE_INFO = {
  name: 'Cashback Credit Card',
  domain: 'cashbackcreditcard.store',
  tagline: 'Explore and understand verified Indian credit card fees, cashback caps, and exclusions.',
  ownerName: 'Tushar Shaw',
  email: 'official@cashbackcreditcard.store',
  address: 'PS IXL Building, 5th Flr, Room 511, Biswa Bangla Sarani, Atghara, New Town, Kolkata, WB 700136',
} as const

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || `https://${SITE_INFO.domain}`).replace(/\/+$/, '')
}
