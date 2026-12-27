function isValidHttpsUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function isValidIsoDate(value) {
  if (!value || typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}/.test(value.trim())) return false;
  const d = new Date(value.trim());
  return !Number.isNaN(d.getTime());
}

/**
 * Validates whether a card satisfies AGENTS.md Rules 1 & 2 before publishing.
 * Every published/verified fact must carry an official https:// source URL and last_checked_at date.
 */
function validateCardForPublish(card) {
  const errors = [];

  if (!card || typeof card !== 'object') {
    return { valid: false, errors: ['Card payload is missing.'] };
  }
  if (!card.name || !card.slug || !card.bank_name) {
    errors.push('Card name, slug, and issuing bank are required.');
  }
  if (!isValidIsoDate(card.last_verified_at)) {
    errors.push('Card-level last_verified_at date (YYYY-MM-DD) is required before publishing.');
  }
  if (card.official_product_url && !isValidHttpsUrl(card.official_product_url)) {
    errors.push('Official product URL must be a valid https:// URL.');
  }
  if (card.card_image_path && !isValidHttpsUrl(card.card_image_license_url)) {
    errors.push('Uploaded card images require a valid https:// license/issuer source URL (Rule 2).');
  }

  const facts = Array.isArray(card.verified_facts) ? card.verified_facts : [];
  if (facts.length === 0) {
    errors.push('At least one verified fact with an official source URL and date is required.');
  }

  facts.forEach((fact, idx) => {
    const label = fact?.label || `Fact #${idx + 1}`;
    const value = String(fact?.value || '').trim();
    // "Not available" slots are allowed per Rule 1 fallback; any concrete published claim must have official proof.
    if (value && value !== 'Not available') {
      if (!isValidHttpsUrl(fact?.source_url)) {
        errors.push(`"${label}" is missing a valid official https:// source_url.`);
      }
      if (!isValidIsoDate(fact?.last_checked_at)) {
        errors.push(`"${label}" is missing a valid last_checked_at date (YYYY-MM-DD).`);
      }
    }
  });

  return { valid: errors.length === 0, errors };
}

module.exports = { isValidHttpsUrl, isValidIsoDate, validateCardForPublish };
