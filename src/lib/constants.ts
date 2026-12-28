export interface CardCategory {
  slug: string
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

export const SITE_INFO = {
  name: 'Cashback Credit Card',
  domain: 'cashbackcreditcard.store',
  ownerName: 'Tushar Shaw',
  email: 'official@cashbackcreditcard.store',
  address: 'PS IXL Building, 5th Flr, Room 511, Biswa Bangla Sarani, Atghara, New Town, Kolkata, WB 700136',
} as const

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || `https://${SITE_INFO.domain}`).replace(/\/+$/, '')
}
