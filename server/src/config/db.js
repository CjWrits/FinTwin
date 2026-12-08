import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let memoryServer = null;

/**
 * Connects Mongoose to either a configured MONGODB_URI or a persistent
 * local embedded MongoDB instance (WiredTiger backed in server/.mongodb-data).
 */
export async function connectDB() {
  const configuredUri = process.env.MONGODB_URI?.trim();
  const useEmbedded = process.env.USE_EMBEDDED_MONGO !== 'false';

  if (configuredUri) {
    try {
      await mongoose.connect(configuredUri, { serverSelectionTimeoutMS: 5000 });
      console.log('[DB] Connected to external MongoDB');
      return { mode: 'external' };
    } catch (err) {
      if (!useEmbedded) {
        throw err;
      }
      console.warn(`[DB] External MongoDB unreachable (${err.message}); starting persistent embedded MongoDB...`);
    }
  }

  const dbPath = process.env.EMBEDDED_MONGO_DIR
    ? path.resolve(process.env.EMBEDDED_MONGO_DIR)
    : path.resolve(__dirname, '../../.mongodb-data');
  fs.mkdirSync(dbPath, { recursive: true });

  // Clean stale lock file if a prior embedded process exited abruptly
  const lockFile = path.join(dbPath, 'mongod.lock');
  if (fs.existsSync(lockFile)) {
    try {
      const content = fs.readFileSync(lockFile, 'utf8').trim();
      if (!content) fs.unlinkSync(lockFile);
    } catch {
      // ignore if locked by running process
    }
  }

  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'financial_digital_twin',
      dbPath,
      storageEngine: 'wiredTiger',
    },
  });

  const uri = memoryServer.getUri('financial_digital_twin');
  await mongoose.connect(uri);
  console.log(`[DB] Connected to persistent embedded MongoDB (${dbPath})`);
  return { mode: 'embedded-persistent', uri, dbPath };
}

export async function disconnectDB() {
  if (mongoose.connection.readyState === 1 && memoryServer) {
    try {
      await mongoose.connection.db.admin().command({ fsync: 1 });
    } catch {
      // ignore if already closing
    }
  }
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop({ doCleanup: false });
    memoryServer = null;
  }
}
