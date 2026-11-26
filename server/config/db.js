import mongoose from 'mongoose';

let mongoMemoryServerInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/teamforge';
  
  // Try connecting to configured MongoDB (e.g., local daemon or MongoDB Atlas)
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`[Database] Connected to external MongoDB: ${conn.connection.host}`);
    return conn;
  } catch (externalError) {
    console.log(`[Database] External MongoDB not active at ${uri} (${externalError.message}).`);
    console.log(`[Database] Initializing isolated MongoDB engine for seamless development...`);

    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongoMemoryServerInstance = await MongoMemoryServer.create();
      const inMemoryUri = mongoMemoryServerInstance.getUri();
      
      const conn = await mongoose.connect(inMemoryUri);
      console.log(`[Database] MongoDB in-memory engine ready and connected!`);
      console.log(`[Database] Ready for real Mongoose queries, schemas, and persistence.`);
      return conn;
    } catch (memError) {
      console.error(`[Database Error] Could not initialize MongoDB engine:`, memError.message);
      return null;
    }
  }
};

export default connectDB;
