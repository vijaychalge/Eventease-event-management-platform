import mongoose from 'mongoose';

let isConnected = false;

// Global mongoose configuration
mongoose.set('strictQuery', true);
mongoose.set('bufferCommands', false);

// Connection event listeners
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err.message);
  isConnected = false;
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️ MongoDB disconnected');
  isConnected = false;
});

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;

  // MongoDB is required for production
  if (!mongoURI || mongoURI.trim() === '') {
    console.error('❌ MONGODB_URI is not configured.');
    isConnected = false;
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 10000,
    });

    isConnected = true;

    console.log(
      `✅ MongoDB Connected Successfully: ${conn.connection.host}`
    );

    return true;
  } catch (error) {
    isConnected = false;

    console.error(
      '❌ MongoDB connection failed:',
      error.message
    );

    await mongoose.disconnect().catch(() => {});

    return false;
  }
};

export const isMongoConnected = () => isConnected;