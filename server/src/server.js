import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';

async function resolveMongoUri() {
  if (env.mongoUri !== 'memory') {
    return env.mongoUri;
  }

  if (env.isProduction) {
    throw new Error('MONGODB_URI=memory is not allowed in production');
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const memoryServer = await MongoMemoryServer.create();
  console.log('Using in-memory MongoDB for local development');
  return memoryServer.getUri();
}

async function start() {
  await connectDatabase(await resolveMongoUri());
  const app = createApp();

  app.listen(env.port, () => {
    console.log(`ApplyTrack API listening on port ${env.port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server', error.message);
  process.exit(1);
});
