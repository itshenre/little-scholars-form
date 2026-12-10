import mongoose from 'mongoose';

/**
 * Global cache for Mongoose connection across serverless / lambda invocations.
 * Prevents opening new connections on every request in Vercel / serverless environments.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Connects to Azure DocumentDB (Cosmos DB for MongoDB).
 * Applies required TLS/SSL configurations, retryWrites, and timeouts for Azure.
 */
export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      'Missing MONGODB_URI environment variable. Please configure it in your .env or Vercel Environment Variables.'
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    // Azure Cosmos DB / DocumentDB (MongoDB API) required settings
    const opts = {
      bufferCommands: false,
      dbName: process.env.MONGODB_DB_NAME || 'littlescholars',
      // Azure Cosmos DB strictly requires TLS/SSL
      tls: true,
      // Azure Cosmos DB (RU-based) does not support retryable writes by default
      retryWrites: false,
      // Aggressive socket idle timeout to avoid dropped connection errors on Azure
      maxIdleTimeMS: 120000,
      serverSelectionTimeoutMS: 15000,
    };

    cached.promise = mongoose.connect(uri, opts).then((mongooseInstance) => {
      console.log('Successfully connected to Azure DocumentDB (MongoDB)');
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    console.error('Failed to connect to Azure DocumentDB:', error);
    throw error;
  }

  return cached.conn;
}
