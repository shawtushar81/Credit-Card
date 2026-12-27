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
