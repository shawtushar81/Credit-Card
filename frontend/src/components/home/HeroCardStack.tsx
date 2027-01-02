'use client'

import Link from 'next/link'
import { useState, type PointerEvent } from 'react'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'
import { formatRoundedEffectiveFee } from '@/lib/format'
import type { CreditCard } from '@/types'

interface HeroCardStackProps {
  cards: readonly CreditCard[]
}

/**
 * Architectural asymmetric card composition using real published card entries
 * and trademark-safe NeutralCardVisual faces. Responds subtly to pointer movement
 * (automatically neutralized under prefers-reduced-motion via CSS).
 */
export function HeroCardStack({ cards }: HeroCardStackProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const featured = cards.slice(0, 3)
  if (featured.length === 0) return null

  const primary = featured[0]
  const secondary = featured[1]
  const tertiary = featured[2]

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({
      x: Math.max(-5, Math.min(5, -ny * 8)),
      y: Math.max(-6, Math.min(6, nx * 10)),
    })
  }

  const onPointerLeave = () => setTilt({ x: 0, y: 0 })

  return (
    <div
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative w-full"
    >
      {/* Architectural frame on Warm Paper */}
      <div className="relative border border-[#D9DEE5] bg-[#FFFFFF] p-6 sm:p-8 lg:p-10">
        <div className="flex items-center justify-between gap-2 pb-5 mb-6 border-b border-[#D9DEE5]">
          <span className="swiss-index text-[#4B5563]">EDITION {new Date().getFullYear()}</span>
          <span className="swiss-label text-[#2F4A3E]">MITC Verified</span>
        </div>

        {/* Perspective stage */}
        <div
          className="relative mx-auto max-w-[440px] py-2 sm:py-4"
          style={{ perspective: '1100px' }}
        >
          <div
            className="relative transition-transform duration-300 ease-out"
            style={{
              transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Background layer card (offset architectural stack) */}
            {tertiary && (
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -top-5 -right-5 w-[82%] opacity-85 pointer-events-none"
                style={{ transform: 'translateZ(-24px)' }}
              >
                <NeutralCardVisual
                  cardName={tertiary.name}
                  bankName={tertiary.bank}
                  cardType="Verified"
                  feeLabel={formatRoundedEffectiveFee(tertiary.annualFee)}
                  imageUrl={tertiary.cardImage}
                  imageAlt={tertiary.cardImageAlt}
                />
              </div>
            )}

            {/* Primary featured interactive card */}
            <Link
              href={`/cards/${primary.slug}`}
              className="relative z-10 block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111827]"
              aria-label={`View details for ${primary.name}`}
            >
              <NeutralCardVisual
                cardName={primary.name}
                bankName={primary.bank}
                cardType="Featured"
                feeLabel={formatRoundedEffectiveFee(primary.annualFee)}
                imageUrl={primary.cardImage}
                imageAlt={primary.cardImageAlt}
                priority
              />
            </Link>

            {/* Secondary companion card overlapping cleanly below on larger screens */}
            {secondary && (
              <Link
                href={`/cards/${secondary.slug}`}
                className="mt-4 sm:-mt-10 sm:ml-auto sm:w-[76%] relative z-20 block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111827]"
                style={{ transform: 'translateZ(20px)' }}
                aria-label={`View details for ${secondary.name}`}
              >
                <NeutralCardVisual
                  cardName={secondary.name}
                  bankName={secondary.bank}
                  cardType="Compare"
                  feeLabel={formatRoundedEffectiveFee(secondary.annualFee)}
                  imageUrl={secondary.cardImage}
                  imageAlt={secondary.cardImageAlt}
                  compact
                />
              </Link>
            )}
          </div>
        </div>

        {/* Minimal typographic index footer */}
        <div className="mt-6 pt-5 border-t border-[#D9DEE5] flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <span className="font-mono uppercase tracking-[0.08em] text-[#4B5563]">
            {cards.length} Published Cards
          </span>
          <span className="text-[#4B5563]">
            MITC verified · 18% GST incl.
          </span>
        </div>
      </div>
    </div>
  )
}
