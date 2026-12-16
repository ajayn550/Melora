import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { seedDatabaseIfEmpty } from './seedDatabase.js';

dotenv.config();

async function run() {
  await connectDB();
  await seedDatabaseIfEmpty();
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed runner error:', err);
  process.exit(1);
});
