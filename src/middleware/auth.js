const rateLimit = require('express-rate-limit');
const { generateCsrfToken, verifyCsrfToken } = require('../services/security');

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many login attempts. Please wait 15 minutes and try again.'
});

function attachLocals(appUrl) {
  return (req, res, next) => {
    res.locals.appUrl = appUrl;
    res.locals.currentPath = req.path;
    res.locals.currentUser = req.session?.user || null;
    res.locals.csrfToken = req.path.startsWith('/admin') && req.session ? generateCsrfToken(req.session) : '';
    next();
  };
}

function requireCsrf(req, res, next) {
  const token = req.body?._csrf || req.get('x-csrf-token');
  if (!verifyCsrfToken(req.session, token)) {
    return res.status(403).render('pages/error', {
      statusCode: 403,
      title: 'Session Security Check Failed',
      message: 'Your form security token expired or did not match. Please reload the page and try again.',
      seo: {
        title: '403 Security Check Failed',
        description: 'Form security validation failed.',
        canonicalUrl: `${res.locals.appUrl}${req.path}`,
        noindex: true,
        breadcrumbs: [],
        schemasJson: []
      }
    });
  }
  return next();
}

function requireAdminAuth(req, res, next) {
  const user = req.session?.user;
  if (!user) {
    return res.redirect('/admin/login');
  }
  if (!user.totpVerified) {
    if (req.path === '/2fa-verify' || req.path === '/2fa-setup' || req.path === '/logout') {
      return next();
    }
    return res.redirect(user.totpEnabled ? '/admin/2fa-verify' : '/admin/2fa-setup');
  }
  return next();
}

function requireRole(allowedRoles) {
  return (req, res, next) => {
    const role = req.session?.user?.role;
    if (!role || !allowedRoles.includes(role)) {
      return res.status(403).render('admin/forbidden', {
        title: 'Access Denied',
        requiredRole: allowedRoles.join(' or ')
      });
    }
    return next();
  };
}

module.exports = {
  adminLoginLimiter,
  attachLocals,
  requireCsrf,
  requireAdminAuth,
  requireRole
};
