import { MongoClient, Db } from 'mongodb';

const DEFAULT_DB_NAME = 'om_photo_frames';

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _mongoIndexesReady: Promise<void> | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Missing MONGODB_URI environment variable.');
  }

  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      });
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  }

  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    global._mongoClientPromise = client.connect();
  }
  return global._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  const dbName = process.env.MONGODB_DB || DEFAULT_DB_NAME;
  const db = client.db(dbName);

  if (!global._mongoIndexesReady) {
    global._mongoIndexesReady = (async () => {
      await Promise.all([
        db.collection('users').createIndex({ email: 1 }, { unique: true }),
        db.collection('users').createIndex({ id: 1 }, { unique: true }),
        db.collection('orders').createIndex({ id: 1 }, { unique: true }),
        db.collection('orders').createIndex({ userId: 1, createdAt: -1 }),
        db.collection('orders').createIndex({ 'customer.email': 1 }),
        db.collection('carts').createIndex({ userId: 1 }, { unique: true }),
      ]);
    })().catch((err) => {
      global._mongoIndexesReady = undefined;
      console.error('[mongodb] index initialization failed:', err);
    });
  }
  await global._mongoIndexesReady;

  return db;
}

export async function getPortfolioDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(process.env.MONGODB_PORTFOLIO_DB || 'om_photography');
}
