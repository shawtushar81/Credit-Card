'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { calculateCustomCashback, calculateVerifiedCardPresets } from '@/lib/calculator'
import { formatInrAmount } from '@/lib/format'

function parseNumber(raw: string): number {
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? n : 0
}

export function CalculatorClient({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<'presets' | 'custom'>('presets')

  // Preset monthly spend inputs (INR)
  const [onlineInr, setOnlineInr] = useState('15000')
  const [offlineInr, setOfflineInr] = useState('5000')
  const [swiggyInr, setSwiggyInr] = useState('3000')
  const [airtelInr, setAirtelInr] = useState('1000')
  const [utilitiesInr, setUtilitiesInr] = useState('2500')
  const [amazonInr, setAmazonInr] = useState('4000')
  const [excludedInr, setExcludedInr] = useState('2000')
  const [isAmazonPrime, setIsAmazonPrime] = useState(true)

  // Custom rule inputs
  const [customSpend, setCustomSpend] = useState('20000')
  const [customExcluded, setCustomExcluded] = useState('3000')
  const [customRate, setCustomRate] = useState('5')
  const [customCap, setCustomCap] = useState('2000')
  const [customAnnualFee, setCustomAnnualFee] = useState('999')
  const [customGst, setCustomGst] = useState('18')

  const presetResults = useMemo(
    () =>
      calculateVerifiedCardPresets({
        onlineInr: parseNumber(onlineInr),
        offlineInr: parseNumber(offlineInr),
        swiggyInr: parseNumber(swiggyInr),
        airtelBillsInr: parseNumber(airtelInr),
        utilitiesInr: parseNumber(utilitiesInr),
        amazonInr: parseNumber(amazonInr),
        excludedInr: parseNumber(excludedInr),
        isAmazonPrime,
      }),
    [onlineInr, offlineInr, swiggyInr, airtelInr, utilitiesInr, amazonInr, excludedInr, isAmazonPrime]
  )

  const customResult = useMemo(
    () =>
      calculateCustomCashback({
        monthlySpendInr: parseNumber(customSpend),
        excludedSpendInr: parseNumber(customExcluded),
        cashbackRatePercent: parseNumber(customRate),
        monthlyCapInr: customCap.trim() === '' ? null : parseNumber(customCap),
        annualFeeInr: parseNumber(customAnnualFee),
        gstPercent: parseNumber(customGst),
      }),
    [customSpend, customExcluded, customRate, customCap, customAnnualFee, customGst]
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Calculator mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'presets'}
          onClick={() => setMode('presets')}
          className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold border cursor-pointer ${
            mode === 'presets'
              ? 'bg-[#101D35] text-[#FFFFFF] border-[#101D35]'
              : 'bg-[#FFFFFF] text-[#172033] border-[#E5E8ED] hover:border-[#101D35]'
          }`}
        >
          Verified Card Estimates
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'custom'}
          onClick={() => setMode('custom')}
          className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold border cursor-pointer ${
            mode === 'custom'
              ? 'bg-[#101D35] text-[#FFFFFF] border-[#101D35]'
              : 'bg-[#FFFFFF] text-[#172033] border-[#E5E8ED] hover:border-[#101D35]'
          }`}
        >
          Custom Rule Calculator
        </button>
      </div>

      {mode === 'presets' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 border border-[#E5E8ED] rounded-xl bg-[#F5F6F8] p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-[#101D35]">Monthly Spend (₹)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                { id: 'calc-online', label: 'Other Online Shopping', value: onlineInr, set: setOnlineInr },
                { id: 'calc-amazon', label: 'Amazon.in', value: amazonInr, set: setAmazonInr },
                { id: 'calc-swiggy', label: 'Swiggy Food/Instamart', value: swiggyInr, set: setSwiggyInr },
                { id: 'calc-offline', label: 'Offline POS Spends', value: offlineInr, set: setOfflineInr },
                { id: 'calc-airtel', label: 'Airtel Bills (Thanks App)', value: airtelInr, set: setAirtelInr },
                { id: 'calc-utils', label: 'Other Utilities (Thanks App)', value: utilitiesInr, set: setUtilitiesInr },
                { id: 'calc-excl', label: 'Excluded (Rent/Fuel/Wallet)', value: excludedInr, set: setExcludedInr },
              ].map((field) => (
                <div key={field.id}>
                  <label htmlFor={field.id} className="block font-semibold text-[#101D35] mb-1">
                    {field.label}
                  </label>
                  <input
                    id={field.id}
                    type="number"
                    min="0"
                    step="100"
                    value={field.value}
                    onChange={(e) => field.set(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033] tabular-nums"
                  />
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-[#172033] pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={isAmazonPrime}
                onChange={(e) => setIsAmazonPrime(e.target.checked)}
                className="rounded border-[#E5E8ED]"
              />
              <span>Active Amazon Prime member (5% vs 3% on Amazon Pay ICICI)</span>
            </label>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {presetResults.map((res, idx) => (
              <div
                key={res.cardSlug}
                className={`border rounded-xl p-4 bg-[#FFFFFF] space-y-2 ${
                  idx === 0 ? 'border-[#16865B]' : 'border-[#E5E8ED]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-[#687386] bg-[#FFFFFF]">{res.bank}</div>
                    <Link href={`/cards/${res.cardSlug}`} className="font-heading font-bold text-base text-[#101D35] hover:underline">
                      {res.cardName}
                    </Link>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-[11px] text-[#687386] bg-[#FFFFFF]">Est. Net Annual Benefit</div>
                    <div className={`font-heading font-extrabold text-lg bg-[#FFFFFF] ${res.netAnnualBenefitInr >= 0 ? 'text-[#16865B]' : 'text-[#C94343]'}`}>
                      {formatInrAmount(res.netAnnualBenefitInr)}
                    </div>
                  </div>
                </div>

                <dl className="grid grid-cols-3 gap-2 text-xs border-t border-b border-[#E5E8ED] py-2 tabular-nums">
                  <div>
                    <dt className="text-[#687386] bg-[#FFFFFF]">Monthly CB</dt>
                    <dd className="font-bold text-[#172033]">{formatInrAmount(res.monthlyCashbackInr)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#687386] bg-[#FFFFFF]">Annual CB</dt>
                    <dd className="font-bold text-[#172033]">{formatInrAmount(res.annualCashbackInr)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#687386] bg-[#FFFFFF]">Fee (+18% GST)</dt>
                    <dd className="font-bold text-[#172033]">
                      {res.feeWaived ? '₹0 (Waived)' : formatInrAmount(res.annualFeeWithGstInr)}
                    </dd>
                  </div>
                </dl>

                {!compact && (
                  <p className="text-[11px] text-[#687386] bg-[#FFFFFF]">{res.breakdownNote}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 border border-[#E5E8ED] rounded-xl bg-[#F5F6F8] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="custom-spend" className="block font-semibold text-[#101D35] mb-1">
                Total Monthly Spend (₹)
              </label>
              <input
                id="custom-spend"
                type="number"
                min="0"
                value={customSpend}
                onChange={(e) => setCustomSpend(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="custom-excluded" className="block font-semibold text-[#101D35] mb-1">
                Excluded Monthly Spend (₹)
              </label>
              <input
                id="custom-excluded"
                type="number"
                min="0"
                value={customExcluded}
                onChange={(e) => setCustomExcluded(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="custom-rate" className="block font-semibold text-[#101D35] mb-1">
                Cashback Rate (%)
              </label>
              <input
                id="custom-rate"
                type="number"
                min="0"
                max="100"
                step="0.25"
                value={customRate}
                onChange={(e) => setCustomRate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="custom-cap" className="block font-semibold text-[#101D35] mb-1">
                Monthly Cap (₹, blank = none)
              </label>
              <input
                id="custom-cap"
                type="number"
                min="0"
                value={customCap}
                onChange={(e) => setCustomCap(e.target.value)}
                placeholder="Uncapped"
                className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="custom-fee" className="block font-semibold text-[#101D35] mb-1">
                Annual Fee before GST (₹)
              </label>
              <input
                id="custom-fee"
                type="number"
                min="0"
                value={customAnnualFee}
                onChange={(e) => setCustomAnnualFee(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="custom-gst" className="block font-semibold text-[#101D35] mb-1">
                GST on Fee (%)
              </label>
              <input
                id="custom-gst"
                type="number"
                min="0"
                max="100"
                value={customGst}
                onChange={(e) => setCustomGst(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033] tabular-nums"
              />
            </div>
          </div>

          <div className="lg:col-span-6 border border-[#E5E8ED] rounded-xl bg-[#FFFFFF] p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-[#101D35]">Estimated Results</h3>
            <dl className="grid grid-cols-2 gap-4 text-xs tabular-nums">
              <div className="border border-[#E5E8ED] rounded-lg p-3">
                <dt className="text-[#687386] bg-[#FFFFFF]">Eligible Monthly Spend</dt>
                <dd className="font-bold text-base text-[#172033] mt-0.5">{formatInrAmount(customResult.eligibleMonthlySpendInr)}</dd>
              </div>
              <div className="border border-[#E5E8ED] rounded-lg p-3">
                <dt className="text-[#687386] bg-[#FFFFFF]">Est. Monthly Cashback</dt>
                <dd className="font-bold text-base text-[#16865B] bg-[#FFFFFF] mt-0.5">{formatInrAmount(customResult.monthlyCashbackInr)}</dd>
              </div>
              <div className="border border-[#E5E8ED] rounded-lg p-3">
                <dt className="text-[#687386] bg-[#FFFFFF]">Est. Annual Cashback</dt>
                <dd className="font-bold text-base text-[#172033] mt-0.5">{formatInrAmount(customResult.annualCashbackInr)}</dd>
              </div>
              <div className="border border-[#E5E8ED] rounded-lg p-3">
                <dt className="text-[#687386] bg-[#FFFFFF]">Annual Fee incl. GST</dt>
                <dd className="font-bold text-base text-[#172033] mt-0.5">{formatInrAmount(customResult.annualFeeWithGstInr)}</dd>
              </div>
            </dl>
            <div className="border-t border-[#E5E8ED] pt-3 flex items-center justify-between tabular-nums">
              <span className="text-sm font-semibold text-[#101D35]">Est. Net Annual Benefit</span>
              <span className={`font-heading font-extrabold text-2xl bg-[#FFFFFF] ${customResult.netAnnualBenefitInr >= 0 ? 'text-[#16865B]' : 'text-[#C94343]'}`}>
                {formatInrAmount(customResult.netAnnualBenefitInr)}
              </span>
            </div>
            <ul className="list-disc pl-4 text-xs text-[#687386] bg-[#FFFFFF] space-y-1">
              {customResult.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <p className="text-[11px] text-[#687386] bg-[#FFFFFF] leading-relaxed">
        <strong>Assumptions &amp; Limitations:</strong> Calculations are illustrative estimates only — cashback is not guaranteed. Real returns depend on merchant MCC coding, bank exclusions, minimum transaction thresholds, and current issuer MITCs. Runs 100% in your browser; no inputs are stored.
      </p>
    </div>
  )
}
