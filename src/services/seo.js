function buildSeoMeta({
  appUrl,
  path = '/',
  title,
  description,
  type = 'website',
  image = '/images/logo.png',
  noindex = false,
  breadcrumbs = [],
  schema = null
}) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${appUrl}${cleanPath === '/' ? '/' : cleanPath}`;
  const imageUrl = image.startsWith('http') ? image : `${appUrl}${image.startsWith('/') ? image : `/${image}`}`;

  const schemas = [];
  if (breadcrumbs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.name,
        item: crumb.url ? (crumb.url.startsWith('http') ? crumb.url : `${appUrl}${crumb.url}`) : canonicalUrl
      }))
    });
  }
  if (Array.isArray(schema)) {
    schemas.push(...schema);
  } else if (schema) {
    schemas.push(schema);
  }

  return {
    title,
    description,
    canonicalUrl,
    type,
    imageUrl,
    noindex,
    breadcrumbs,
    schemasJson: schemas.map((s) => JSON.stringify(s))
  };
}

module.exports = { buildSeoMeta };
