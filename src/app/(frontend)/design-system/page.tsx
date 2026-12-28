import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { FormField, SelectInput, TextInput } from '@/components/ui/FormFields'
import { DataTable } from '@/components/ui/DataTable'
import { NeutralCardVisual } from '@/components/ui/NeutralCardVisual'

const COLOR_TOKENS = [
  { name: 'Primary Navy', hex: '#101D35', usage: 'Primary buttons, navigation, headings' },
  { name: 'Secondary Navy', hex: '#192B49', usage: 'Hover states, secondary dark accents' },
  { name: 'Premium Gold', hex: '#C7A45C', usage: 'Non-text accents/borders only (never text on white)' },
  { name: 'Primary Background', hex: '#FFFFFF', usage: 'Main page & card surfaces' },
  { name: 'Secondary Background', hex: '#F5F6F8', usage: 'Alternating editorial bands' },
  { name: 'Primary Text', hex: '#172033', usage: 'Body copy & numeric data (16.27:1 on white)' },
  { name: 'Secondary Text', hex: '#687386', usage: 'Muted labels on white ONLY (4.79:1)' },
  { name: 'Border', hex: '#E5E8ED', usage: 'Subtle dividers & card borders' },
  { name: 'Success Green', hex: '#16865B', usage: 'Positive savings indicators on white ONLY (4.57:1)' },
  { name: 'Error Red', hex: '#C94343', usage: 'Validation errors & exclusions (4.81:1)' },
]

export default function DesignSystemPage() {
  return (
    <>
      <Navbar currentPath="/design-system" />
      <main id="main-content" className="flex-1 bg-[#FFFFFF] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="border-b border-[#E5E8ED] pb-6 space-y-2">
            <h1 className="font-heading font-extrabold text-3xl text-[#101D35]">
              Design System — Brand Tokens &amp; UI Primitives
            </h1>
            <p className="text-sm text-[#687386] bg-[#FFFFFF]">
              Brief Section 3 tokens using self-hosted Manrope (headings) and Inter (body, forms, tables) with WCAG 2.2 AA contrast rules.
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="font-heading font-bold text-xl text-[#101D35]">1. Colour Palette</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {COLOR_TOKENS.map((t) => (
                <div key={t.name} className="border border-[#E5E8ED] rounded-lg p-3 bg-[#FFFFFF] space-y-2 text-xs">
                  <div className="h-12 rounded border border-[#E5E8ED]" style={{ backgroundColor: t.hex }} />
                  <div className="font-bold text-[#101D35]">{t.name}</div>
                  <div className="font-mono text-[#172033]">{t.hex}</div>
                  <div className="text-[#687386] bg-[#FFFFFF]">{t.usage}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-heading font-bold text-xl text-[#101D35]">2. Typography &amp; Buttons</h2>
            <div className="border border-[#E5E8ED] rounded-xl p-6 space-y-5 bg-[#FFFFFF]">
              <div>
                <div className="font-heading font-extrabold text-2xl text-[#101D35]">
                  Manrope Heading Example — Transparent Indian Card Comparison
                </div>
                <p className="text-sm text-[#172033] mt-1">
                  Inter body text with tabular numbers: <span className="tabular-nums font-semibold">₹1,179 (₹999 + 18% GST)</span>.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">Primary Navy CTA</Button>
                <Button variant="secondary">Secondary Navy</Button>
                <Button variant="outline">Outline Action</Button>
                <Button variant="subtle">Subtle Control</Button>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-heading font-bold text-xl text-[#101D35]">3. Form Controls &amp; Neutral Card Placeholder</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="border border-[#E5E8ED] rounded-xl p-5 bg-[#FFFFFF] space-y-4">
                <FormField id="ds-input" label="Sample Spend Input" hint="On white background for WCAG 2.2 AA">
                  <TextInput id="ds-input" type="number" defaultValue={10000} />
                </FormField>
                <FormField id="ds-select" label="Sample Category Select">
                  <SelectInput id="ds-select">
                    <option>Cashback Cards</option>
                    <option>Lifetime Free Cards</option>
                  </SelectInput>
                </FormField>
              </div>
              <div className="border border-[#E5E8ED] rounded-xl p-5 bg-[#FFFFFF]">
                <NeutralCardVisual
                  cardName="Neutral Sample Card Placeholder"
                  bankName="Issuing Bank Name"
                  cardType="Cashback"
                  feeLabel="₹999 + 18% GST"
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-heading font-bold text-xl text-[#101D35]">4. Financial Comparison Table</h2>
            <DataTable
              caption="Design system comparison table example"
              columns={[
                { key: 'attr', label: 'Attribute', sticky: true },
                { key: 'colA', label: 'Card A' },
                { key: 'colB', label: 'Card B' },
              ]}
              rows={[
                { attr: 'Annual Fee (+GST)', colA: '₹1,179', colB: '₹0 (Lifetime Free)' },
                { attr: 'Official Source', colA: 'Verified MITC/KFS', colB: 'Verified MITC/KFS' },
                { attr: 'Missing Field Rule', colA: 'Not available', colB: 'Not available' },
              ]}
            />
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
