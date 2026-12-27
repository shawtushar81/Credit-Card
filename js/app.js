// December 2026 Indian Cashback Credit Card Dataset
    // Site owner: replace each card's affiliateUrl with your Cuelinks / EarnKaro / ClariFi tracking link.
    const CARDS = [
      {
        id: 'sbi-cashback',
        name: 'SBI Cashback Credit Card',
        bank: 'SBI Card',
        categories: ['Online Shopping'],
        badge: 'Best Overall Online',
        gradient: 'from-blue-900 via-blue-800 to-indigo-900',
        headlineRate: '5% Online Cashback',
        secondaryRate: '1% on Offline Spends',
        monthlyCapText: '₹2,000/cycle online + ₹2,000/cycle offline (Apr 2026 rule)',
        annualFee: 999,
        annualFeeGst: 1179,
        waiverSpend: 200000,
        isLtf: false,
        bestFor: 'All-round online shoppers across websites & apps',
        eligibility: 'Salaried / Self-employed • Good CIBIL (750+)',
        pros: [
          'Flat 5% cashback on eligible online spends without merchant restrictions',
          'Auto-credited directly to card statement within 2 working days',
          'Renewal fee waived on ₹2,00,000 annual spend'
        ],
        exclusions: 'Fuel, utilities, rent, insurance, wallet loads, education, jewellery, railways, EMIs, digital gaming, tolls, and govt payments.',
        affiliateUrl: 'https://www.sbicard.com/en/personal/credit-cards/cashback-sbi-card.html',
        calcYearlyCashback: (s) => {
          const onlineCb = Math.min((s.amazon + s.online) * 0.05, 2000);
          const foodCb = Math.min(s.food * 0.05, Math.max(0, 2000 - onlineCb));
          const offlineCb = Math.min(s.upi * 0.00, 2000); // UPI QR excluded unless eligible
          return (onlineCb + foodCb + offlineCb) * 12;
        }
      },
      {
        id: 'hdfc-swiggy-blck',
        name: 'Swiggy BLCK HDFC Bank Card',
        bank: 'HDFC Bank',
        categories: ['Food & Bills', 'Online Shopping'],
        badge: '10% Swiggy + 5% Online',
        gradient: 'from-slate-900 via-orange-950 to-orange-700',
        headlineRate: '10% on Swiggy App',
        secondaryRate: '5% Online • 1% Others',
        monthlyCapText: '₹1,500/mo Swiggy + ₹1,500/mo Online + ₹1,000/mo Others',
        annualFee: 1000,
        annualFeeGst: 1180,
        waiverSpend: 200000,
        isLtf: false,
        bestFor: 'Swiggy Food, Instamart, Dineout & Amazon/Flipkart/Myntra',
        eligibility: 'Age 21–65 • Min Swiggy order ₹249 for 10%',
        pros: [
          '10% cashback on Swiggy Food, Instamart & Dineout (min txn ₹249)',
          '5% cashback on 1,000+ top online apps (Amazon, Flipkart, Myntra, Uber)',
          'Swiggy Ornge variant also available at ₹500 + GST (5% Swiggy & Online)'
        ],
        exclusions: 'Swiggy Money wallet loads, Swiggy Liquor, fuel, rent, and wallet loads.',
        affiliateUrl: 'https://www.hdfc.bank.in/credit-cards/swiggy-blck-hdfc-bank-credit-card',
        calcYearlyCashback: (s) => {
          const swiggyCb = Math.min(s.food * 0.10, 1500);
          const onlineCb = Math.min((s.amazon + s.online) * 0.05, 1500);
          const otherCb = Math.min(s.bills * 0.01, 1000);
          return (swiggyCb + onlineCb + otherCb) * 12;
        }
      },
      {
        id: 'axis-airtel',
        name: 'Airtel Axis Bank Credit Card',
        bank: 'Axis Bank',
        categories: ['Food & Bills'],
        badge: 'Best For Bills & Airtel',
        gradient: 'from-rose-900 via-red-800 to-rose-700',
        headlineRate: '25% Airtel • 10% Utilities',
        secondaryRate: '10% Zomato, Blinkit & District',
        monthlyCapText: '₹200/mo per partner (Zomato/Blinkit/District; MOV ₹499)',
        annualFee: 500,
        annualFeeGst: 590,
        waiverSpend: 200000,
        isLtf: false,
        bestFor: 'Airtel bills, electricity/gas utilities & Zomato/Blinkit orders',
        eligibility: 'Salaried / Self-employed • Airtel Thanks App required',
        pros: [
          '25% cashback on Airtel Mobile, Broadband & DTH via Airtel Thanks app',
          '10% cashback on electricity, water & gas utility bills via Airtel Thanks',
          '10% value back on Zomato, Blinkit & District Movies (₹200/partner cap)'
        ],
        exclusions: 'Fuel, rent, wallet loads, gift cards; note April 2026 capping rules on 25% tier.',
        affiliateUrl: 'https://www.axis.bank.in/cards/credit-card/airtel-axis-bank-credit-card',
        calcYearlyCashback: (s) => {
          const billsCb = Math.min(s.bills * 0.15, 500); // blended Airtel 25% + Utility 10%
          const foodCb = Math.min(s.food * 0.10, 400); // Zomato ₹200 + Blinkit ₹200
          const otherCb = (s.amazon + s.online) * 0.01;
          return (billsCb + foodCb + otherCb) * 12;
        }
      },
      {
        id: 'icici-amazon',
        name: 'Amazon Pay ICICI Credit Card',
        bank: 'ICICI Bank',
        categories: ['Online Shopping', 'Lifetime Free'],
        badge: 'Lifetime Free • Unlimited',
        gradient: 'from-zinc-900 via-neutral-800 to-amber-700',
        headlineRate: '5% Unlimited on Amazon',
        secondaryRate: '3% Non-Prime • 1% Others',
        monthlyCapText: 'No upper cap on Amazon.in cashback (credited as Amazon Pay)',
        annualFee: 0,
        annualFeeGst: 0,
        waiverSpend: 0,
        isLtf: true,
        bestFor: 'Regular Amazon.in shoppers wanting ₹0 annual fee forever',
        eligibility: 'Min ₹30,000/month income • Invite-only via Amazon App',
        pros: [
          '₹0 Joining Fee & ₹0 Annual Fee for life (no spend condition)',
          'Unlimited 5% back for Prime members (3% non-Prime) on Amazon.in',
          'Low 1.99% forex markup on international spends'
        ],
        exclusions: 'Fuel, EMI transactions, and wallet loads; rewards credit to Amazon Pay balance.',
        affiliateUrl: 'https://www.icici.bank.in/personal-banking/cards/credit-card/amazon-pay-credit-card',
        calcYearlyCashback: (s, isPrime) => {
          const amazonRate = isPrime ? 0.05 : 0.03;
          const amazonCb = s.amazon * amazonRate;
          const otherOnlineCb = s.online * 0.01;
          const otherCb = (s.food + s.bills) * 0.01;
          return (amazonCb + otherOnlineCb + otherCb) * 12;
        }
      },
      {
        id: 'kiwi-rupay',
        name: 'Kiwi RuPay Credit Card',
        bank: 'YES Bank / AU / PNB',
        categories: ['UPI Cashback', 'Lifetime Free'],
        badge: 'Best UPI Scan & Pay',
        gradient: 'from-emerald-900 via-teal-800 to-emerald-600',
        headlineRate: '1.5% on UPI Scan & Pay',
        secondaryRate: 'Up to 5% with Kiwi Neon',
        monthlyCapText: 'Capped at 1% of credit limit / month (4 Kiwis = ₹1)',
        annualFee: 0,
        annualFeeGst: 0,
        waiverSpend: 0,
        isLtf: true,
        bestFor: 'Daily QR code UPI payments at local shops & cafes',
        eligibility: '100% digital approval via Kiwi app • Great for beginners',
        pros: [
          '₹0 Joining & ₹0 Annual Fee lifetime free RuPay virtual card',
          '1.5% cashback on QR Scan & Pay via Kiwi app (min ₹100 txn)',
          'Optional Kiwi Neon (₹999+GST/yr) unlocks 2%–5% milestone cashback + 3 lounges'
        ],
        exclusions: 'Fuel, utilities, insurance, jewellery, gift cards, and government payments earn no Kiwis.',
        affiliateUrl: 'https://www.paisabazaar.com/credit-card/kiwi-credit-card/',
        calcYearlyCashback: (s) => {
          const upiCb = Math.min(s.upi * 0.015, 1000); // conservative 1% limit proxy
          const onlineCb = (s.amazon + s.online) * 0.005;
          return (upiCb + onlineCb) * 12;
        }
      }
    ];

    const GUIDES = [
      {
        id: 'first-cashback-card',
        tag: 'Beginner Guide • 3 Min Read',
        title: 'How to Pick Your First Cashback Credit Card in India (2026)',
        summary: 'Lifetime free vs paid cards, break-even math, and how to pick a card that actually gets approved.',
        content: `
          <p><strong>1. Start with your biggest monthly expense, not the highest headline %.</strong> A card offering 10% on Swiggy is useless if you rarely order food online, whereas a flat 5% online card or 1.5% UPI RuPay card saves money every week.</p>
          <p><strong>2. Do the simple fee break-even test:</strong> If a card charges ₹999 + GST (₹1,179/year), you need to earn more than ₹1,179 in cashback just to break even. On a 5% cashback card, that takes ₹23,580 in annual eligible spend (~₹2,000/month). If you spend less than that, stick to a <strong>Lifetime Free (₹0)</strong> card like Amazon Pay ICICI or Kiwi RuPay.</p>
          <p><strong>3. Protect your credit score:</strong> Never apply for 3–4 cards together. Check eligibility first, pick 1 card that matches your income and CIBIL score (750+ ideal), and wait 3–6 months before adding a second card.</p>
        `
      },
      {
        id: 'upi-rupay-guide',
        tag: 'UPI Cashback • 3 Min Read',
        title: 'How UPI RuPay Credit Card Cashback Actually Works in 2026',
        summary: 'Why normal Visa/Mastercard cards fail on UPI, and how to earn 1.5% to 5% on local QR scans.',
        content: `
          <p><strong>Only RuPay Credit Cards work on UPI.</strong> Once linked to an app like Kiwi, PhonePe, or GPay, you can scan merchant QR codes at grocery stores, cafes, and medical shops and pay directly from your credit limit.</p>
          <p><strong>Scan &amp; Pay vs Online UPI:</strong> On the <strong>Kiwi RuPay Credit Card</strong> (₹0 annual fee), scanning a merchant QR via the Kiwi app earns <strong>1.5% cashback</strong> (min ₹100 spend), while online UPI redirects earn 0.5%. Upgrading to optional Kiwi Neon (₹999 + GST/yr) boosts milestone returns up to 5% on ₹1.5L yearly spend.</p>
          <p><strong>Watch the exclusions:</strong> Peer-to-peer transfers (sending money to friends/family), fuel, rent, utilities, jewellery, and wallet loads do <em>not</em> earn UPI cashback.</p>
        `
      },
      {
        id: 'hidden-exclusions',
        tag: 'Pro Tips • 4 Min Read',
        title: 'Hidden Traps That Kill Your Cashback (Caps & Exclusions)',
        summary: 'Understand MCC exclusions, April 2026 monthly caps, and minimum transaction thresholds before swiping.',
        content: `
          <p><strong>1. Merchant Category Code (MCC) exclusions:</strong> Almost every cashback card in India excludes <strong>fuel, rent, wallet loads, insurance, education, jewellery, and government payments</strong>. Even if you pay online, an excluded MCC earns ₹0 cashback.</p>
          <p><strong>2. Respect the 2026 monthly caps:</strong> From 1 April 2026, SBI Cashback caps 5% online cashback at <strong>₹2,000/cycle</strong> (₹40,000 spend). Swiggy BLCK caps 10% Swiggy cashback at <strong>₹1,500/cycle</strong> (₹15,000 spend). Once you hit a card's monthly cap, shift extra spends to your second card.</p>
          <p><strong>3. Minimum transaction rules:</strong> Swiggy HDFC requires orders of <strong>₹249+</strong> for 10% cashback, and Airtel Axis requires <strong>₹499+</strong> on Zomato/Blinkit. Always check the minimum order value so you don't drop down to 1%.</p>
        `
      }
    ];

    const FAQS = [
      {
        q: 'Konsa lifetime free cashback credit card India me sabse best hai (2026)?',
        a: 'Agar aap Amazon par regular shopping karte hain toh Amazon Pay ICICI Bank Credit Card (5% unlimited for Prime, ₹0 fee) best hai. Agar aap daily QR code UPI payments par cashback chahte hain toh Kiwi RuPay Credit Card (1.5% on Scan & Pay, ₹0 fee) best option hai.'
      },
      {
        q: 'UPI payments par credit card cashback kaise milta hai?',
        a: 'Sirf RuPay Credit Cards hi UPI apps (Kiwi, GPay, PhonePe, Paytm) se link ho sakte hain. Kiwi RuPay Credit Card ko Kiwi app par link karke QR Scan & Pay karne par 1.5% base cashback (min ₹100 spend) milta hai.'
      },
      {
        q: 'Kya 2026 me SBI Cashback Credit Card ke rules change hue hain?',
        a: 'Haan. 1 April 2026 se SBI Cashback Credit Card ki online 5% cashback limit ₹2,000 per statement cycle (approx ₹40,000 online spend) aur offline 1% limit ₹2,000 per cycle kar di gayi hai (total ₹4,000/cycle). Moderate online spenders ke liye ye ab bhi top card hai.'
      },
      {
        q: 'Credit card apply karne se CIBIL score kam hota hai kya?',
        a: 'Har application par bank ek "hard inquiry" karta hai jisse CIBIL score temporarily 5–10 points dip ho sakta hai. Isliye ek saath 4–5 cards par apply mat kijiye — pehle eligibility aur income criteria check karke sirf 1 best-match card apply karein.'
      },
      {
        q: 'Is cashbackcreditcard.store free to use?',
        a: 'Yes, 100% free. We compare cards independently and redirect you directly to official bank or authorized partner pages. We may earn a referral commission when your card is approved, at zero extra cost to you.'
      }
    ];

    const LEGAL_CONTENT = {
      about: {
        title: 'About cashbackcreditcard.store',
        body: '<p><strong>cashbackcreditcard.store</strong> is an independent Indian personal finance comparison platform focused exclusively on cashback credit cards.</p><p>Our goal is simple: cut through confusing reward-point math and show you clear cashback percentages, monthly caps, exclusions, and annual fee waivers so you pick the right card on your first try.</p>'
      },
      disclosure: {
        title: 'Affiliate Disclosure',
        body: '<p><strong>Transparency matters to us.</strong> Some of the "Check Eligibility &amp; Apply" links on cashbackcreditcard.store are affiliate links.</p><p>If you click a link and your credit card application is approved by the bank, we may earn a referral commission from the bank or affiliate network at <strong>no extra cost to you</strong>. This helps keep our calculators and 2026 card data updated and free.</p><p>Our rankings are based on published cashback rates, caps, and fee structures — never on commission alone.</p>'
      },
      privacy: {
        title: 'Privacy Policy',
        body: '<p>We respect your privacy. <strong>cashbackcreditcard.store does not collect your PAN, Aadhaar, income documents, or credit card numbers.</strong></p><p>All calculator inputs stay strictly inside your browser and are never sent to any server. When you click "Apply", you are redirected directly to the official bank or authorized partner website, governed by their privacy policy.</p>'
      },
      contact: {
        title: 'Contact Us',
        body: '<p>Have a question about a card update, cap revision, or partnership inquiry?</p><p><strong>Email:</strong> contact@cashbackcreditcard.store<br /><strong>Location:</strong> India</p><p>Note: For card application status, billing disputes, or lost cards, please contact your issuing bank directly.</p>'
      }
    };

    // App State
    const state = {
      category: 'All',
      sortBy: 'savings',
      ltfOnly: false,
      isPrime: true,
      spends: { amazon: 5000, online: 10000, food: 6000, upi: 10000, bills: 3000 },
      activeCardId: null
    };

    const formatINR = (num) => '₹' + Math.round(num).toLocaleString('en-IN');

    function evaluateCard(card) {
      const totalAnnualSpend = (state.spends.amazon + state.spends.online + state.spends.food + state.spends.upi + state.spends.bills) * 12;
      const grossYearly = card.calcYearlyCashback(state.spends, state.isPrime);
      const feeWaived = card.isLtf || (card.waiverSpend > 0 && totalAnnualSpend >= card.waiverSpend);
      const effectiveFee = feeWaived ? 0 : card.annualFeeGst;
      const netYearly = Math.max(0, grossYearly - effectiveFee);
      return { grossYearly, effectiveFee, feeWaived, netYearly };
    }

    function renderCalculator() {
      const { amazon, online, food, upi, bills } = state.spends;
      document.getElementById('valAmazon').textContent = `${formatINR(amazon)} / mo`;
      document.getElementById('valOnline').textContent = `${formatINR(online)} / mo`;
      document.getElementById('valFood').textContent = `${formatINR(food)} / mo`;
      document.getElementById('valUpi').textContent = `${formatINR(upi)} / mo`;
      document.getElementById('valBills').textContent = `${formatINR(bills)} / mo`;
      document.getElementById('calcTotalSpend').textContent = `Total: ${formatINR(amazon + online + food + upi + bills)}/mo`;

      const pool = state.ltfOnly ? CARDS.filter(c => c.isLtf) : CARDS;
      const ranked = pool
        .map(c => ({ card: c, stats: evaluateCard(c) }))
        .sort((a, b) => b.stats.netYearly - a.stats.netYearly);

      const best = ranked[0];
      if (!best) return;

      document.getElementById('winnerName').textContent = best.card.name;
      document.getElementById('winnerReason').textContent = `${best.card.headlineRate} • ${best.card.bestFor}`;
      document.getElementById('winnerGross').textContent = formatINR(best.stats.grossYearly);
      document.getElementById('winnerNet').textContent = formatINR(best.stats.netYearly);
      document.getElementById('winnerFee').textContent = best.card.isLtf ? '₹0 (Lifetime Free)' : `${formatINR(best.card.annualFeeGst)} (incl. GST)`;
      document.getElementById('winnerWaiver').textContent = best.card.isLtf
        ? 'No fee ever'
        : best.stats.feeWaived
          ? `Waived (Annual spend ≥ ₹2L)`
          : `Spend ₹2L/yr to waive`;

      const winnerBtn = document.getElementById('winnerApplyBtn');
      winnerBtn.dataset.applyId = best.card.id;

      const runnerEl = document.getElementById('runnerUps');
      runnerEl.innerHTML = ranked.slice(1, 3).map(r => `
        <div class="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200">
          <div>
            <div class="font-bold text-slate-800">${r.card.name}</div>
            <div class="text-[11px] text-slate-500">${r.card.headlineRate}</div>
          </div>
          <div class="text-right">
            <div class="font-extrabold text-emerald-700">${formatINR(r.stats.netYearly)}/yr</div>
            <button type="button" data-apply-id="${r.card.id}" class="text-[11px] font-semibold text-slate-600 underline hover:text-emerald-700">Apply →</button>
          </div>
        </div>
      `).join('');
    }

    function renderCards() {
      let list = CARDS.filter(c =>
        (state.category === 'All' || c.categories.includes(state.category)) &&
        (!state.ltfOnly || c.isLtf)
      );
      const withStats = list.map(c => ({ card: c, stats: evaluateCard(c) }));

      if (state.sortBy === 'savings') {
        withStats.sort((a, b) => b.stats.netYearly - a.stats.netYearly);
      } else if (state.sortBy === 'fee') {
        withStats.sort((a, b) => a.card.annualFee - b.card.annualFee);
      }

      const grid = document.getElementById('cardsGrid');
      if (withStats.length === 0) {
        grid.innerHTML = `
          <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <p class="text-sm font-semibold text-slate-700">No cards match both "${state.category}" and Lifetime Free (₹0 Fee).</p>
            <button type="button" id="resetFiltersBtn" class="mt-3 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700">
              Show All Cards
            </button>
          </div>
        `;
        return;
      }
      grid.innerHTML = withStats.map(({ card, stats }) => `
        <article class="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden">
          <!-- Visual Credit Card Header -->
          <div class="p-5 bg-gradient-to-br ${card.gradient} text-white relative">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold uppercase tracking-wider bg-white/15 backdrop-blur px-2.5 py-1 rounded-full">
                ${card.badge}
              </span>
              <span class="text-xs font-semibold text-white/80">${card.bank}</span>
            </div>
            <div class="mt-5 flex items-center justify-between">
              <div class="w-10 h-7 rounded-md card-chip opacity-90"></div>
              <div class="text-right">
                <div class="text-[11px] text-white/75 uppercase">Headline Rate</div>
                <div class="text-base font-extrabold">${card.headlineRate}</div>
              </div>
            </div>
            <div class="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs">
              <span class="font-semibold text-white/90">${card.name}</span>
              <span class="font-bold text-emerald-300">${card.isLtf ? '₹0 Fee' : '₹' + card.annualFee + '+GST'}</span>
            </div>
          </div>

          <!-- Card Body -->
          <div class="p-5 flex-1 flex flex-col justify-between space-y-4">
            <div class="space-y-3">
              <div class="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-xl px-3.5 py-2.5">
                <span class="text-xs font-semibold text-emerald-900">Your Est. Net Savings</span>
                <span class="text-sm font-extrabold text-emerald-700">${formatINR(stats.netYearly)} / yr</span>
              </div>

              <div class="text-xs text-slate-600 space-y-1.5">
                <div class="flex items-start gap-2">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"></i>
                  <span><strong>Extra:</strong> ${card.secondaryRate}</span>
                </div>
                <div class="flex items-start gap-2">
                  <i data-lucide="info" class="w-4 h-4 text-slate-400 shrink-0 mt-0.5"></i>
                  <span><strong>Cap:</strong> ${card.monthlyCapText}</span>
                </div>
                <div class="flex items-start gap-2">
                  <i data-lucide="user-check" class="w-4 h-4 text-slate-400 shrink-0 mt-0.5"></i>
                  <span><strong>Eligibility:</strong> ${card.eligibility}</span>
                </div>
              </div>
            </div>

            <div class="pt-2 flex gap-2">
              <button type="button" data-details-id="${card.id}" class="px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition">
                Full Details
              </button>
              <button type="button" data-apply-id="${card.id}" class="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm">
                Check Eligibility &amp; Apply
              </button>
            </div>
          </div>
        </article>
      `).join('');

      if (window.lucide) lucide.createIcons();
    }

    function renderCompareTable() {
      const tbody = document.getElementById('compareTableBody');
      const list = CARDS.filter(c => !state.ltfOnly || c.isLtf);
      tbody.innerHTML = list.map(card => `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3.5 px-4">
            <div class="font-bold text-slate-900">${card.name}</div>
            <div class="text-xs text-slate-500">${card.bank}</div>
          </td>
          <td class="py-3.5 px-4 text-slate-700 text-xs max-w-[200px]">${card.bestFor}</td>
          <td class="py-3.5 px-4 font-bold text-emerald-700">${card.headlineRate}</td>
          <td class="py-3.5 px-4 text-xs text-slate-600 max-w-[220px]">${card.monthlyCapText}</td>
          <td class="py-3.5 px-4 font-semibold text-slate-800">
            ${card.isLtf ? '<span class="text-emerald-700 font-bold">₹0 (LTF)</span>' : `₹${card.annualFee} + GST`}
            ${card.waiverSpend ? `<div class="text-[11px] text-slate-500">Waived at ₹2L/yr</div>` : ''}
          </td>
          <td class="py-3.5 px-4 text-right">
            <button type="button" data-apply-id="${card.id}" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold transition">
              Apply Free
            </button>
          </td>
        </tr>
      `).join('');
    }

    function renderGuides() {
      const grid = document.getElementById('guidesGrid');
      grid.innerHTML = GUIDES.map(g => `
        <article class="bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-emerald-300 transition">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-700">${g.tag}</span>
            <h3 class="text-base font-extrabold text-slate-900 mt-2 leading-snug">${g.title}</h3>
            <p class="text-xs text-slate-600 mt-2 leading-relaxed">${g.summary}</p>
          </div>
          <button type="button" data-guide-id="${g.id}" class="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800">
            Read Full Guide <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
          </button>
        </article>
      `).join('');
      if (window.lucide) lucide.createIcons();
    }

    function openGuideModal(guideId) {
      const g = GUIDES.find(item => item.id === guideId);
      if (!g) return;
      document.getElementById('guideModalTag').textContent = g.tag;
      document.getElementById('guideModalTitle').textContent = g.title;
      document.getElementById('guideModalBody').innerHTML = g.content;
      document.getElementById('guideModal').classList.remove('hidden');
    }

    function renderFaqs() {
      const faqEl = document.getElementById('faqList');
      faqEl.innerHTML = FAQS.map((item, idx) => `
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <button type="button" data-faq-idx="${idx}" class="faq-toggle w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition">
            <span class="font-bold text-sm sm:text-base text-slate-900">${item.q}</span>
            <i data-lucide="chevron-down" class="w-4 h-4 text-slate-500 shrink-0 transition-transform"></i>
          </button>
          <div id="faq-ans-${idx}" class="hidden px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
            ${item.a}
          </div>
        </div>
      `).join('');
      if (window.lucide) lucide.createIcons();
    }

    function setCategory(cat) {
      state.category = cat;
      document.querySelectorAll('.cat-btn').forEach(btn => {
        const active = btn.dataset.cat === cat;
        btn.className = active
          ? 'cat-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white'
          : 'cat-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100';
      });
      renderCards();
    }

    function openDetailsModal(cardId) {
      const card = CARDS.find(c => c.id === cardId);
      if (!card) return;
      state.activeCardId = cardId;
      document.getElementById('modalCardTitle').textContent = card.name;
      document.getElementById('modalCardBody').innerHTML = `
        <div class="flex flex-wrap gap-2">
          <span class="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 text-xs font-bold">${card.headlineRate}</span>
          <span class="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-bold">${card.isLtf ? '₹0 Lifetime Free' : '₹' + card.annualFee + ' + GST'}</span>
        </div>
        <div>
          <h4 class="font-bold text-slate-900 mb-1.5">Key Benefits (2026)</h4>
          <ul class="list-disc pl-5 space-y-1 text-slate-700">
            ${card.pros.map(p => `<li>${p}</li>`).join('')}
          </ul>
        </div>
        <div class="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900">
          <strong>Important Caps &amp; Exclusions:</strong> ${card.monthlyCapText}. Excluded: ${card.exclusions}
        </div>
        <div class="text-xs text-slate-600">
          <strong>Eligibility Snapshot:</strong> ${card.eligibility}
        </div>
      `;
      document.getElementById('detailsModal').classList.remove('hidden');
    }

    function openApplyModal(cardId) {
      const card = CARDS.find(c => c.id === cardId);
      if (!card) return;
      document.getElementById('applyModalTitle').textContent = `Apply for ${card.name}`;
      document.getElementById('applyModalDesc').textContent = `You are being redirected to the official ${card.bank} partner page for ${card.name} (${card.isLtf ? '₹0 Lifetime Free' : '₹' + card.annualFee + ' + GST'}).`;
      document.getElementById('confirmApplyLink').href = card.affiliateUrl;
      document.getElementById('detailsModal').classList.add('hidden');
      document.getElementById('applyModal').classList.remove('hidden');
    }

    function openLegalModal(key) {
      const item = LEGAL_CONTENT[key];
      if (!item) return;
      document.getElementById('legalModalTitle').textContent = item.title;
      document.getElementById('legalModalBody').innerHTML = item.body;
      document.getElementById('legalModal').classList.remove('hidden');
    }

    // Event Listeners
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      document.getElementById('mobileMenu').classList.toggle('hidden');
    });
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => document.getElementById('mobileMenu').classList.add('hidden'));
    });

    ['Amazon', 'Online', 'Food', 'Upi', 'Bills'].forEach(key => {
      const lower = key.toLowerCase();
      document.getElementById(`spend${key}`).addEventListener('input', (e) => {
        state.spends[lower] = Number(e.target.value) || 0;
        renderCalculator();
        renderCards();
      });
    });

    document.getElementById('amazonPrimeToggle').addEventListener('change', (e) => {
      state.isPrime = e.target.checked;
      renderCalculator();
      renderCards();
    });

    document.getElementById('ltfOnlyToggle').addEventListener('change', (e) => {
      state.ltfOnly = e.target.checked;
      renderCalculator();
      renderCards();
      renderCompareTable();
    });

    document.getElementById('sortSelect').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCards();
    });

    document.getElementById('categoryFilterBar').addEventListener('click', (e) => {
      const btn = e.target.closest('.cat-btn');
      if (btn) setCategory(btn.dataset.cat);
    });

    document.getElementById('heroCategoryPills').addEventListener('click', (e) => {
      const btn = e.target.closest('.hero-pill');
      if (!btn) return;
      setCategory(btn.dataset.heroCat);
      document.getElementById('top-cards').scrollIntoView({ behavior: 'smooth' });
    });

    // Delegated clicks for Apply, Details, Legal & FAQs
    document.body.addEventListener('click', (e) => {
      const applyBtn = e.target.closest('[data-apply-id]');
      if (applyBtn) {
        openApplyModal(applyBtn.dataset.applyId);
        return;
      }
      const detailsBtn = e.target.closest('[data-details-id]');
      if (detailsBtn) {
        openDetailsModal(detailsBtn.dataset.detailsId);
        return;
      }
      const guideBtn = e.target.closest('[data-guide-id]');
      if (guideBtn) {
        openGuideModal(guideBtn.dataset.guideId);
        return;
      }
      const legalBtn = e.target.closest('[data-open-legal]');
      if (legalBtn) {
        openLegalModal(legalBtn.dataset.openLegal);
        return;
      }
      const faqBtn = e.target.closest('.faq-toggle');
      if (faqBtn) {
        const idx = faqBtn.dataset.faqIdx;
        const ans = document.getElementById(`faq-ans-${idx}`);
        if (ans) ans.classList.toggle('hidden');
        return;
      }
      if (e.target.id === 'resetFiltersBtn') {
        state.ltfOnly = false;
        document.getElementById('ltfOnlyToggle').checked = false;
        setCategory('All');
        renderCalculator();
        renderCompareTable();
      }
    });

    document.getElementById('modalApplyBtn').addEventListener('click', () => {
      if (state.activeCardId) openApplyModal(state.activeCardId);
    });
    document.getElementById('closeDetailsModal').addEventListener('click', () => document.getElementById('detailsModal').classList.add('hidden'));
    document.getElementById('closeDetailsModalBtn').addEventListener('click', () => document.getElementById('detailsModal').classList.add('hidden'));
    document.getElementById('closeApplyModal').addEventListener('click', () => document.getElementById('applyModal').classList.add('hidden'));
    document.getElementById('cancelApplyBtn').addEventListener('click', () => document.getElementById('applyModal').classList.add('hidden'));
    document.getElementById('closeLegalModal').addEventListener('click', () => document.getElementById('legalModal').classList.add('hidden'));
    document.getElementById('closeGuideModal').addEventListener('click', () => document.getElementById('guideModal').classList.add('hidden'));
    document.getElementById('guideModalCta').addEventListener('click', () => {
      document.getElementById('guideModal').classList.add('hidden');
      document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
    });

    // Init
    renderCalculator();
    renderCards();
    renderCompareTable();
    renderGuides();
    renderFaqs();
    if (window.lucide) lucide.createIcons();
