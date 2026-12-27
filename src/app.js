const path = require('path');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const { getEnv } = require('./config/env');
const { attachLocals } = require('./middleware/auth');
const { createPublicRouter } = require('./routes/public');
const { createAdminRouter } = require('./routes/admin');
const { buildSeoMeta } = require('./services/seo');

function createApp(options = {}) {
  const env = getEnv();
  const app = express();

  if (env.trustProxy > 0) {
    app.set('trust proxy', env.trustProxy);
  }

  app.set('view engine', 'ejs');
  app.set('views', path.join(process.cwd(), 'views'));

  app.use(
    helmet({
      hsts: env.isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          fontSrc: ["'self'"],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          upgradeInsecureRequests: env.isProd ? [] : null
        }
      }
    })
  );
  app.use(compression());
  app.use(express.urlencoded({ extended: true, limit: '256kb' }));
  app.use(express.json({ limit: '128kb' }));
  app.use(cookieParser());

  app.use(
    express.static(path.join(process.cwd(), 'public'), {
      maxAge: env.isProd ? '30d' : '0',
      etag: true
    })
  );

  const sessionConfig = {
    name: 'ccc_sid',
    secret: env.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProd,
      maxAge: 2 * 60 * 60 * 1000
    }
  };

  if (options.useMemorySession) {
    // Used in automated tests without needing separate session store teardown
  } else {
    sessionConfig.store = MongoStore.create({
      mongoUrl: options.mongoUri || env.mongoUri,
      collectionName: 'sessions',
      ttl: 2 * 60 * 60
    });
  }

  app.use(session(sessionConfig));
  app.use(attachLocals(env.appUrl));

  app.use('/admin', createAdminRouter());
  app.use('/', createPublicRouter(env.appUrl));

  app.use((req, res) => {
    res.status(404).render('pages/404', {
      seo: buildSeoMeta({
        appUrl: env.appUrl,
        path: req.path,
        title: '404 Page Not Found — Cashback Credit Card',
        description: 'The requested page does not exist.',
        noindex: true
      })
    });
  });

  app.use((err, req, res, _next) => {
    console.error(err);
    res.status(500).render('pages/error', {
      statusCode: 500,
      title: 'Something Went Wrong',
      message: env.isProd ? 'An unexpected server error occurred. Please try again shortly.' : err.message,
      seo: buildSeoMeta({
        appUrl: env.appUrl,
        path: req.path,
        title: 'Server Error — Cashback Credit Card',
        description: 'Server error.',
        noindex: true
      })
    });
  });

  return app;
}

module.exports = { createApp };
