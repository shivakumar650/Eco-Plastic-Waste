require('dotenv').config();
const mongoose = require('mongoose');

const obsoleteFields = {
  ecoPoints: 1,
  ecoBadges: 1,
  ecoRewards: 1,
  footprint: 1,
  footprintPointsAwarded: 1,
  campaignPointAwards: 1
};

const run = async () => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to clean Eco gamification data in production.');
  }
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI must be configured.');
  }
  if (!process.argv.includes('--apply')) {
    throw new Error('This cleanup changes user documents. Rerun with --apply to confirm.');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const users = mongoose.connection.collection('users');
  const filter = {
    $or: Object.keys(obsoleteFields).map(field => ({ [field]: { $exists: true } }))
  };
  const result = await users.updateMany(filter, { $unset: obsoleteFields });

  console.log(`Database: ${mongoose.connection.name} (${mongoose.connection.host})`);
  console.log(`User records cleaned: ${result.modifiedCount}`);
};

run()
  .catch(error => {
    console.error(`Eco gamification cleanup failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });

