const { connectDb, closeDb } = require('../db/connection');
const { invalidatePrefix } = require('../services/cache');

async function expireOffers(db, referenceDate = new Date()) {
  const isoNow = referenceDate.toISOString().slice(0, 10);
  const res = await db.collection('offers').updateMany(
    {
      status: 'active',
      ends_at: { $lt: isoNow }
    },
    {
      $set: {
        status: 'expired',
        updated_at: new Date().toISOString()
      }
    }
  );
  if (res.modifiedCount > 0) {
    invalidatePrefix('offers:');
    invalidatePrefix('home:');
  }
  return { expiredCount: res.modifiedCount, checkedDate: isoNow };
}

if (require.main === module) {
  connectDb()
    .then(async (db) => {
      const result = await expireOffers(db);
      console.log(`Offer expiry check complete (${result.checkedDate}): ${result.expiredCount} marked expired.`);
      await closeDb();
    })
    .catch(async (err) => {
      console.error('Offer expiry failed:', err);
      await closeDb();
      process.exit(1);
    });
}

module.exports = { expireOffers };
