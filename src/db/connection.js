const { MongoClient } = require('mongodb');
const { getEnv } = require('../config/env');

let client = null;
let dbInstance = null;

async function connectDb(customUri) {
  if (dbInstance) return dbInstance;
  const env = getEnv();
  const uri = customUri || env.mongoUri;
  client = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000
  });
  await client.connect();
  dbInstance = client.db();
  await ensureIndexes(dbInstance);
  return dbInstance;
}

function getDb() {
  if (!dbInstance) {
    throw new Error('Database not connected. Call connectDb() first.');
  }
  return dbInstance;
}

async function ensureIndexes(db) {
  await Promise.all([
    db.collection('banks').createIndex({ slug: 1 }, { unique: true }),
    db.collection('categories').createIndex({ slug: 1 }, { unique: true }),
    db.collection('cards').createIndex({ slug: 1 }, { unique: true }),
    db.collection('cards').createIndex({ status: 1, category_slugs: 1 }),
    db.collection('offers').createIndex({ slug: 1 }, { unique: true }),
    db.collection('offers').createIndex({ status: 1, ends_at: 1 }),
    db.collection('guides').createIndex({ slug: 1 }, { unique: true }),
    db.collection('guides').createIndex({ status: 1, category: 1 }),
    db.collection('affiliate_links').createIndex({ card_slug: 1 }, { unique: true }),
    db.collection('clicks').createIndex({ card_slug: 1, clicked_at: -1 }),
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('admin_audit_logs').createIndex({ created_at: -1 })
  ]);
}

async function closeDb() {
  if (client) {
    await client.close();
    client = null;
    dbInstance = null;
  }
}

module.exports = { connectDb, getDb, ensureIndexes, closeDb };
