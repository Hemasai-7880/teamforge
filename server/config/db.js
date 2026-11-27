
import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('[Database Error]: MONGO_URI is missing.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(
      `[Database] MongoDB connected successfully: ${conn.connection.host}`
    );

    return conn;
  } catch (error) {
    console.error('[Database Error]:', error.message);
    process.exit(1);
  }
};

export default connectDB;
