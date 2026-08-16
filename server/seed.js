import dotenv from 'dotenv';
import { connectDB, isMongoConnected } from './config/db.js';
import { StorageAdapter } from './services/storageAdapter.js';

dotenv.config();

const runSeed = async () => {
  console.log('🌱 Starting EventEase Database Seed Process...');
  
  await connectDB();
  
  const adminEmail = process.env.ADMIN_EMAIL || 'adminviju@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'vijuChalge123';
  
  await StorageAdapter.seedAll({
    name: 'Viju Chalge (Admin)',
    email: adminEmail,
    password: adminPassword,
  });

  console.log('✅ Database successfully seeded!');
  console.log(`👤 Admin Email: ${adminEmail}`);
  console.log(`🔑 Admin Password: ${adminPassword}`);
  console.log(`📦 MongoDB Active: ${isMongoConnected() ? 'YES (Atlas/Cloud)' : 'NO (Using In-Memory/Fallback)'}`);
  
  process.exit(0);
};

runSeed().catch((err) => {
  console.error('❌ Seed Failed:', err);
  process.exit(1);
});
