
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // Get MongoDB connection string from environment variables
    const uri = process.env.MONGO_URI;

    // Check whether MongoDB URI is available
    if (!uri) {
      throw new Error(
        'MONGO_URI is missing. Please add it in Render Environment Variables.'
      );
    }

    // Connect to MongoDB Atlas
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(
      `[Database] MongoDB connected successfully: ${conn.connection.host}`
    );

    return conn;

  } catch (error) {
    console.error('[Database Error]:', error.message);

    // Stop the server if database connection fails
    process.exit(1);
  }
};

// Export database connection function
export default connectDB;
