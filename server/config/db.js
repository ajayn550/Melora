import mongoose from 'mongoose';

/**
 * Connects Mongoose to the MongoDB database configured in MONGO_URI.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/melora';

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    console.error('Ensure your local MongoDB service is running on port 27017 or check MONGO_URI in server/.env');
    process.exit(1);
  }
}
