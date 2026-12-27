(function () {
  // Accessible mobile drawer toggle
  const menuBtn = document.getElementById('mobileMenuToggle');
  const drawer = document.getElementById('mobileNavDrawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      drawer.classList.toggle('hidden');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.classList.contains('hidden')) {
        drawer.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
    });
  }

  // Compare checkbox tray (up to 4 cards)
  const checkboxes = document.querySelectorAll('.compare-checkbox');
  const tray = document.getElementById('compareTray');
  const trayText = document.getElementById('compareTrayText');
  const trayBtn = document.getElementById('compareTrayBtn');
  const trayClear = document.getElementById('compareTrayClear');

  function updateCompareTray() {
    if (!tray || !trayText || !trayBtn) return;
    const selected = Array.from(checkboxes).filter((cb) => cb.checked).map((cb) => cb.value);
    if (selected.length === 0) {
      tray.classList.add('hidden');
      return;
    }
    tray.classList.remove('hidden');
    trayText.textContent = `${selected.length} card${selected.length > 1 ? 's' : ''} selected`;
    trayBtn.href = `/compare?cards=${encodeURIComponent(selected.slice(0, 4).join(','))}`;
  }

  checkboxes.forEach((cb) => {
    cb.addEventListener('change', () => {
      const checked = Array.from(checkboxes).filter((item) => item.checked);
      if (checked.length > 4) {
        cb.checked = false;
      }
      updateCompareTray();
    });
  });

  if (trayClear) {
    trayClear.addEventListener('click', () => {
      checkboxes.forEach((cb) => {
        cb.checked = false;
      });
      updateCompareTray();
    });
  }

  // Live Homepage Interactive Cashback Calculator (matches verified server engine rules)
  const hcResults = document.getElementById('hcResultsList');
  if (hcResults) {
    const numVal = (id) => Math.max(0, Number(document.getElementById(id)?.value) || 0);
    const formatINR = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

    function recomputeHomeCalc() {
      const amazon = numVal('hcAmazon');
      const online = numVal('hcOnline');
      const food = numVal('hcFood');
      const bills = numVal('hcBills');
      const isPrime = Boolean(document.getElementById('hcPrime')?.checked);
      const ltfOnly = Boolean(document.getElementById('hcLtf')?.checked);

      const totalMo = amazon + online + food + bills;
      const totalLabel = document.getElementById('hcTotalLabel');
      if (totalLabel) totalLabel.textContent = `Spend: ${formatINR(totalMo)}/mo`;

      const eligibleBaseAnnual = (amazon + online + food) * 12;

      const models = [
        {
          slug: 'sbi-cashback',
          name: 'SBI Cashback Credit Card',
          isLtf: false,
          capText: '₹2,000/cycle (5% Online)',
          calc() {
            const mo = Math.min((amazon + online + food) * 0.05, 2000);
            const fee = eligibleBaseAnnual >= 200000 ? 0 : 1179;
            return { mo, net: mo * 12 - fee };
          }
        },
        {
          slug: 'hdfc-swiggy-blck',
          name: 'Swiggy BLCK HDFC Bank Credit Card',
          isLtf: false,
          capText: '₹1,500 Swiggy + ₹1,500 Online/cycle',
          calc() {
            const mo = Math.min(food * 0.10, 1500) + Math.min(amazon * 0.05, 1500) + Math.min(online * 0.01, 1000);
            return { mo, net: mo * 12 - 1180 };
          }
        },
        {
          slug: 'axis-airtel',
          name: 'Airtel Axis Bank Credit Card',
          isLtf: false,
          capText: '25%/10% capped at 2×/1× 1% base + partner caps',
          calc() {
            const base = (amazon + online) * 0.01;
            const utilCb = Math.min(bills * 0.10, base * 1);
            const foodCb = Math.min(food * 0.10, 200);
            const mo = base + utilCb + foodCb;
            const fee = (totalMo * 12) >= 200000 ? 0 : 590;
            return { mo, net: mo * 12 - fee };
          }
        },
        {
          slug: 'icici-amazon',
          name: 'Amazon Pay ICICI Credit Card',
          isLtf: true,
          capText: 'Uncapped Amazon Pay balance (₹0 fee)',
          calc() {
            const rate = isPrime ? 0.05 : 0.03;
            const mo = amazon * rate + (online + food) * 0.01;
            return { mo, net: mo * 12 };
          }
        }
      ];

      const ranked = models
        .filter((m) => !ltfOnly || m.isLtf)
        .map((m) => ({ ...m, ...m.calc() }))
        .sort((a, b) => b.net - a.net)
        .slice(0, 3);

      hcResults.innerHTML = ranked
        .map(
          (item) => `
          <div class="flex items-center justify-between border-t border-[#E5E8ED] pt-3 text-xs">
            <div class="min-w-0 pr-3">
              <a href="/cards/${item.slug}" class="font-bold text-[#101D35] hover:underline">${item.name}</a>
              <div class="text-[#687386] mt-0.5">${item.capText}</div>
            </div>
            <div class="text-right tabular-nums shrink-0">
              <div class="font-extrabold text-sm text-[#16865B]">${formatINR(item.net)}/yr</div>
              <div class="text-[#687386]">${formatINR(item.mo)}/mo gross</div>
            </div>
          </div>`
        )
        .join('');
    }

    document.querySelectorAll('.hc-input').forEach((el) => {
      el.addEventListener('input', recomputeHomeCalc);
      el.addEventListener('change', recomputeHomeCalc);
    });
    recomputeHomeCalc();
  }

  // Admin card image upload helper (validates license URL + uploads to /admin/uploads/card-image)
  const uploadBtn = document.getElementById('uploadCardArtBtn');
  if (uploadBtn) {
    uploadBtn.addEventListener('click', async () => {
      const fileInput = document.getElementById('cardArtFile');
      const licenseInput = document.getElementById('card_image_license_url');
      const pathInput = document.getElementById('card_image_path');
      const statusEl = document.getElementById('uploadStatus');
      const csrf = uploadBtn.dataset.csrf;

      if (!fileInput?.files?.length) {
        if (statusEl) statusEl.textContent = 'Select a PNG, JPEG, or WebP file first.';
        return;
      }
      const fd = new FormData();
      fd.append('image', fileInput.files[0]);
      fd.append('license_url', licenseInput?.value || '');
      fd.append('_csrf', csrf || '');

      try {
        const res = await fetch('/admin/uploads/card-image', {
          method: 'POST',
          headers: { 'x-csrf-token': csrf || '' },
          body: fd
        });
        const data = await res.json();
        if (!res.ok) {
          if (statusEl) statusEl.textContent = data.error || 'Upload failed.';
          return;
        }
        if (pathInput) pathInput.value = data.path;
        if (statusEl) statusEl.textContent = `Uploaded & converted to WebP: ${data.path}`;
      } catch (err) {
        if (statusEl) statusEl.textContent = 'Upload error: ' + err.message;
      }
    });
  }
})();
