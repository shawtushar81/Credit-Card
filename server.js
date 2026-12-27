const { getEnv } = require('./src/config/env');
const { connectDb } = require('./src/db/connection');
const { createApp } = require('./src/app');

async function start() {
  const env = getEnv();
  await connectDb(env.mongoUri);
  const app = createApp({ mongoUri: env.mongoUri });
  app.listen(env.port, () => {
    console.log(`cashbackcreditcard.store running at ${env.appUrl} (PORT=${env.port})`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
