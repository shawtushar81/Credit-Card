'use client'

import { useCompareTray } from '@/components/comparison/CompareTrayProvider'

export function CompareToggleInline({
  slug,
  name,
  bank,
  className = '',
}: {
  slug: string
  name: string
  bank: string
  className?: string
}) {
  const tray = useCompareTray()
  const selected = tray.isInCompare(slug)
  const disabled = !selected && tray.items.length >= 3

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => tray.toggleCompare({ slug, name, bank }, 'home_card_gallery')}
      aria-pressed={selected}
      className={`inline-flex items-center justify-center rounded-none border text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
        selected
          ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]'
          : 'bg-transparent text-[#111827] border-[#D9DEE5] hover:border-[#111827]'
      } ${className}`}
    >
      {selected ? '✓ In Compare' : '+ Compare'}
    </button>
  )
}
