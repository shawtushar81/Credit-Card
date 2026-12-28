import { ButtonLink } from '@/components/ui/Button'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'

export function HeroSection({ publishedCardCount }: { publishedCardCount: number }) {
  return (
    <section className="bg-[#FFFFFF] border-b border-[#E5E8ED] py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5 min-w-0">
          <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-md border border-[#E5E8ED] bg-[#FFFFFF] text-[#101D35]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16865B]" aria-hidden="true" />
            India Credit Card Discovery • Official Source Verification
          </div>

          <h1 className="font-heading font-extrabold text-[clamp(1.75rem,3.4vw,2.75rem)] text-[#101D35] leading-[1.15]">
            Find the Right Credit Card. Make Every Spend Count.
          </h1>

          <p className="text-base text-[#687386] bg-[#FFFFFF] max-w-2xl leading-relaxed">
            Explore, compare and understand credit cards from leading banks. Find rewards, cashback opportunities and benefits that match your lifestyle.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <ButtonLink href="/cards" variant="primary" size="lg">
              Explore Credit Cards
            </ButtonLink>
            <ButtonLink href="/compare" variant="outline" size="lg">
              Compare Cards
            </ButtonLink>
          </div>
        </div>

        <div className="lg:col-span-5 min-w-0">
          <div className="bg-[#F5F6F8] border border-[#E5E8ED] rounded-xl p-5 sm:p-6 space-y-4">
            <NeutralCardVisual
              cardName="Editorial Card Comparison Standard"
              bankName="Neutral Card Preview"
              cardType="Official MITC Backed"
              feeLabel="Fees include 18% GST"
            />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-lg p-3">
                <div className="text-[#687386] bg-[#FFFFFF]">Missing facts</div>
                <div className="font-bold text-[#172033] mt-0.5">Shown as Not available</div>
              </div>
              <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-lg p-3">
                <div className="text-[#687386] bg-[#FFFFFF]">Published cards</div>
                <div className="font-bold text-[#16865B] bg-[#FFFFFF] mt-0.5 tabular-nums">
                  {publishedCardCount > 0 ? `${publishedCardCount} Verified` : 'Verification pending'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
