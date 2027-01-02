import Link from 'next/link'
import { calculateVerifiedCardPresets } from '@/lib/calculator'
import { formatInrAmount } from '@/lib/format'

/**
 * Live "Rupee Reality Check" statement-receipt preview for the Neo-Mint Ledger Hero.
 * Computes exact GST-adjusted net rupee yield using our verified official-PDF calculator —
 * zero hardcoded guesses or fake stats.
 */
export function HeroRupeeReceipt() {
  // Realistic illustrative scenario: ₹15,000/mo eligible online spend (₹1,80,000/yr — under ₹2L waiver)
  const monthlyOnline = 15000
  const results = calculateVerifiedCardPresets({
    onlineInr: monthlyOnline,
    offlineInr: 0,
    swiggyInr: 0,
    airtelBillsInr: 0,
    utilitiesInr: 0,
    amazonInr: 0,
    excludedInr: 0,
    isAmazonPrime: true,
  })
  const sbi = results.find((r) => r.cardSlug === 'sbi-cashback')
  const mbp = results.find((r) => r.cardSlug === 'hdfc-moneyback-plus')

  if (!sbi) return null

  return (
    <div className="border border-[#D9DEE5] bg-[#FFFFFF] p-6 space-y-5">
      {/* Receipt Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#111827] pb-4">
        <div>
          <div className="swiss-label text-[#4B5563]">
            Rupee Reality Check
          </div>
          <div className="font-heading font-bold text-lg text-[#111827] tracking-[-0.02em] mt-1">
            Headline % vs. Net Cashback
          </div>
        </div>
        <span className="ledger-stamp shrink-0">MITC Math</span>
      </div>

      {/* Scenario Tag */}
      <div className="bg-[#F4F3EF] border border-[#D9DEE5] px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
        <span className="text-[#4B5563] font-medium">Sample online spend</span>
        <span className="font-mono font-semibold text-[#111827] tabular-nums">₹15,000 / mo (₹1.8L/yr)</span>
      </div>

      {/* Statement Ledger Rows — CASHBACK SBI Card */}
      <dl className="space-y-3 text-[13px] tabular-nums">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[#4B5563]">Gross Cashback (5% online)</dt>
          <dd className="font-mono font-semibold text-[#2F4A3E]">
            +{formatInrAmount(Math.round(sbi.annualCashbackInr))}/yr
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[#4B5563]">Annual Fee incl. 18% GST</dt>
          <dd className="font-mono font-semibold text-[#9A3412]">
            −{formatInrAmount(Math.round(sbi.annualFeeWithGstInr))}/yr
          </dd>
        </div>
        <div className="border-t border-[#111827] pt-3.5 flex flex-wrap items-baseline justify-between gap-2">
          <dt className="font-heading font-bold text-sm text-[#111827]">Est. Net Annual Benefit</dt>
          <dd className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] font-semibold bg-[#EEF2EF] text-[#2F4A3E] border border-[#758579]/50 px-2 py-0.5">
              {sbi.effectiveYieldPercent}% Yield
            </span>
            <span className="font-heading font-extrabold text-xl text-[#2F4A3E]">
              {formatInrAmount(Math.round(sbi.netAnnualBenefitInr))}
            </span>
          </dd>
        </div>
      </dl>

      {/* Honest Trap Contrast Note (MoneyBack+ 10X CashPoints vs Real Value) */}
      {mbp && (
        <div className="border-l-2 border-[#9A3412] bg-[#FFF6ED] px-4 py-3 text-[12px] text-[#9A3412] leading-relaxed">
          <strong>Why math matters:</strong> On the same ₹15k/mo spend, HDFC MoneyBack+&apos;s &ldquo;10X CashPoints&rdquo;
          equals 2.5% (capped @ ₹0.25/pt) — netting{' '}
          <strong className="tabular-nums font-mono">{formatInrAmount(Math.round(mbp.netAnnualBenefitInr))}/yr</strong> after fee waiver.
        </div>
      )}

      {/* Footer Link */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#D9DEE5] text-xs">
        <span className="text-[#4B5563]">Illustrative · excludes caps/MCCs</span>
        <Link href="/calculator" className="font-semibold text-[#111827] underline underline-offset-4 whitespace-nowrap">
          Full breakdown →
        </Link>
      </div>
    </div>
  )
}
