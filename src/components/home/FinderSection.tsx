export function FinderSection() {
  return (
    <section id="card-finder" className="bg-[#F5F6F8] border-b border-[#E5E8ED] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-[#FFFFFF] border border-[#E5E8ED] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="max-w-2xl">
            <h2 className="font-heading font-bold text-2xl text-[#101D35]">
              Not Sure Which Card Is Right for You?
            </h2>
            <p className="text-sm text-[#687386] bg-[#FFFFFF] mt-1.5">
              Select preferences below or skip nonessential questions. Answers are used only to filter verified cards and are never stored. Approval and credit limits are never guaranteed.
            </p>
          </div>

          <form action="/cards" method="get" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="finder-spend" className="block text-xs font-semibold text-[#172033] mb-1.5">
                1. What do you primarily spend on?
              </label>
              <select
                id="finder-spend"
                name="category"
                className="w-full px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
              >
                <option value="">Skip this question</option>
                <option value="cashback">Everyday cashback</option>
                <option value="shopping">Online shopping</option>
                <option value="dining">Food delivery &amp; dining</option>
                <option value="travel">Travel</option>
                <option value="fuel">Fuel</option>
              </select>
            </div>
            <div>
              <label htmlFor="finder-benefit" className="block text-xs font-semibold text-[#172033] mb-1.5">
                2. Preferred benefit type
              </label>
              <select
                id="finder-benefit"
                name="benefit"
                className="w-full px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
              >
                <option value="">Skip this question</option>
                <option value="cashback">Direct statement/wallet cashback</option>
                <option value="ltf">Lifetime Free (₹0 fee)</option>
              </select>
            </div>
            <div>
              <label htmlFor="finder-monthly" className="block text-xs font-semibold text-[#172033] mb-1.5">
                3. Approximate monthly spend
              </label>
              <select
                id="finder-monthly"
                name="monthly"
                className="w-full px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
              >
                <option value="">Skip this question</option>
                <option value="under-10k">Under ₹10,000 / month</option>
                <option value="10k-25k">₹10,000 – ₹25,000 / month</option>
                <option value="above-25k">Above ₹25,000 / month</option>
              </select>
            </div>
            <div>
              <label htmlFor="finder-first" className="block text-xs font-semibold text-[#172033] mb-1.5">
                4. First credit card? (optional)
              </label>
              <select
                id="finder-first"
                name="firstCard"
                className="w-full px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
              >
                <option value="">Skip this question</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
            <div>
              <label htmlFor="finder-fee" className="block text-xs font-semibold text-[#172033] mb-1.5">
                5. Annual fee comfort
              </label>
              <select
                id="finder-fee"
                name="fee"
                className="w-full px-3 py-2.5 text-sm border border-[#E5E8ED] rounded-md bg-[#FFFFFF] text-[#172033]"
              >
                <option value="">Skip this question</option>
                <option value="0">₹0 Lifetime Free only</option>
                <option value="600">Up to ₹600 (incl. GST)</option>
                <option value="1500">Up to ₹1,500 (incl. GST)</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-md bg-[#101D35] hover:bg-[#192B49] text-[#FFFFFF] text-sm font-semibold transition cursor-pointer"
              >
                Filter Matching Cards
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
