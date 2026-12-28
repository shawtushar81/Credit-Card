import { ButtonLink } from '@/components/ui/Button'

export function CalculatorBannerSection() {
  return (
    <section className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-heading font-bold text-2xl text-[#101D35]">Cashback Calculator</h2>
            <p className="text-sm text-[#687386] bg-[#FFFFFF]">
              Estimate monthly cashback, annual gross savings, and net benefit after 18% GST fees using official billing-cycle caps and exclusions. Theoretical outputs are estimates, not guaranteed earnings.
            </p>
          </div>
          <ButtonLink href="/calculator" variant="outline" size="lg" className="shrink-0">
            Open Cashback Calculator
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
