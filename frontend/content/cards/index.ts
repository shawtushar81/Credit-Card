import type { CreditCard } from '@/types'
import { airtelAxisCard } from './airtel-axis'
import { amazonPayIciciCard } from './amazon-pay-icici'
import { axisAceCard } from './axis-ace'
import { bobcardCashbackCard } from './bobcard-cashback'
import { flipkartSbiCard } from './flipkart-sbi'
import { hdfcFreedomCard } from './hdfc-freedom'
import { hdfcMillenniaCard } from './hdfc-millennia'
import { hdfcMoneybackPlusCard } from './hdfc-moneyback-plus'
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
  // Draft cards held back pending direct official bank MITC/KFS PDF verification:
  kiwiRupayCard,
  flipkartSbiCard,
  hdfcMillenniaCard,
  axisAceCard,
  bobcardCashbackCard,
  hdfcMoneybackPlusCard,
  hdfcFreedomCard,
]
