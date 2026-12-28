import { ButtonLink } from '@/components/ui/Button'

export function CompareBannerSection() {
  return (
    <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="font-heading font-bold text-2xl text-[#101D35]">Compare Credit Cards</h2>
          <p className="text-sm text-[#687386] bg-[#FFFFFF]">
            Compare up to four cards across joining fees, annual fees (+18% GST), cashback rates, caps, waivers, eligibility, and exclusions.
          </p>
        </div>
        <ButtonLink href="/compare" variant="primary" size="lg" className="shrink-0">
          Compare Cards
        </ButtonLink>
      </div>
    </section>
  )
}
