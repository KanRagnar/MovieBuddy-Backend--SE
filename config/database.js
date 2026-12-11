import mongoose from 'mongoose';

let isMongoConnected = false;

/**
 * Connects to MongoDB if MONGODB_URI is provided, otherwise falls back to mock data mode.
 * @returns {Promise<boolean>} True if connected to MongoDB, false if running in mock mode.
 */
export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI || mongoURI.trim() === '') {
<<<<<<< HEAD
=======
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGODB_URI is required in production');
    }
>>>>>>> main
    console.log('No MONGODB_URI provided. Running in Mock Data mode.');
    isMongoConnected = false;
    return false;
  }

  try {
<<<<<<< HEAD
    await mongoose.connect(mongoURI);
=======
    const timeout = Number(process.env.MONGODB_CONNECT_TIMEOUT_MS) || 5000;
    await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: timeout });
>>>>>>> main
    console.log('MongoDB connected successfully.');
    isMongoConnected = true;
    return true;
  } catch (error) {
<<<<<<< HEAD
    console.warn(`MongoDB connection failed (${error.message}). Falling back to Mock Data mode.`);
    isMongoConnected = false;
=======
    isMongoConnected = false;
    if (process.env.NODE_ENV === 'production') throw error;
    console.warn('MongoDB connection failed. Falling back to Mock Data mode.');
>>>>>>> main
    return false;
  }
};

/**
 * Returns whether the application is currently using MongoDB or mock data.
 * @returns {boolean} Connection state.
 */
export const getDbStatus = () => isMongoConnected;
