require('dotenv').config();
const connectDb = require('./config/db');
const Hub = require('./models/Hub');

async function seed() {
  await connectDb();
  const hubs = [
    { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Gateway', city: 'Surat', pincode: '395003', isOperational: true },
    { name: 'Vadodara North', city: 'Vadodara', pincode: '390001', isOperational: false },
  ];
  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true, runValidators: true });
  }
  console.log('Seeded three hubs');
  await require('mongoose').disconnect();
}

seed().catch(async (error) => {
  console.error('Hub seed failed:', error.message);
  await require('mongoose').disconnect();
  process.exitCode = 1;
});
