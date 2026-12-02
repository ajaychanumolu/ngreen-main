import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ngreen_mvp';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`[DB] Connected to MongoDB: ${uri}`);
    return { inMemory: false };
  } catch (err) {
    console.warn(`[DB] Local MongoDB unavailable (${err.message}). Starting in-memory MongoDB fallback...`);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`[DB] Connected to in-memory MongoDB: ${memUri}`);
    return { inMemory: true };
  }
}
