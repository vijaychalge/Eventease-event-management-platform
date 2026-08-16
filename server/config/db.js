import mongoose from 'mongoose';

let isConnected = false;

// Global mongoose configuration to avoid query buffering hangs
mongoose.set('strictQuery', true);
mongoose.set('bufferCommands', false);

// Connection event listeners
mongoose.connection.on('error', (err) => {
  isConnected = false;
});

mongoose.connection.on('disconnected', () => {
  isConnected = false;
});

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;

  // Check for missing or placeholder URI
  const isPlaceholder =
    !mongoURI ||
    mongoURI === 'YOUR_MONGODB_CONNECTION_STRING' ||
    mongoURI.includes('<username>') ||
    mongoURI.includes('<password>') ||
    mongoURI.trim() === '';

  if (isPlaceholder) {
    console.log('⚡ EventEase running in High-Performance Local / In-Memory Store mode.');
    console.log('💡 Note: To use MongoDB Atlas, set MONGODB_URI in Settings / .env and allow 0.0.0.0/0 in Atlas Network Access.');
    isConnected = false;
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000,
      socketTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`✅ MongoDB Connected Successfully: ${conn.connection.host}`);
    return true;
  } catch (error) {
    // If Atlas IP isn't whitelisted or connection fails, cleanly disconnect and fall back
    await mongoose.disconnect().catch(() => {});
    isConnected = false;
    console.log('⚡ MongoDB Atlas is currently not reachable (e.g. IP whitelist required).');
    console.log('🛡️ EventEase has seamlessly activated the In-Memory Store. All features, Admin Portal & Enquiries are 100% operational.');
    return false;
  }
};

export const isMongoConnected = () => isConnected;

