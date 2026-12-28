import type { CreditCard } from '@/types'
import { airtelAxisCard } from './airtel-axis'
import { amazonPayIciciCard } from './amazon-pay-icici'
import { kiwiRupayCard } from './kiwi-rupay'
import { sbiCashbackCard } from './sbi-cashback'
import { swiggyBlckHdfcCard } from './swiggy-blck-hdfc'

/**
 * Add new card files in `content/cards/` and register them here.
 * Only cards with `status: 'published'` AND `verificationStatus: 'VERIFIED'`
 * appear on public pages.
 */
export const ALL_CARDS: readonly CreditCard[] = [
  sbiCashbackCard,
  swiggyBlckHdfcCard,
  airtelAxisCard,
  amazonPayIciciCard,
  kiwiRupayCard,
]
