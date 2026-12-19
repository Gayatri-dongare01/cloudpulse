import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';

const app = createApp();

async function startServer() {
  try {
    await connectDatabase(env.mongoUri);
    console.log(`[DB] Connected to MongoDB at ${env.mongoUri}`);

    const server = app.listen(env.port, () => {
      console.log(`[API] CloudPulse server listening on http://localhost:${env.port}`);
    });

    const shutdown = async (signal) => {
      console.log(`[API] Received ${signal}. Closing server...`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[BOOT] Failed to start CloudPulse server:', error.message);
    process.exit(1);
  }
}

startServer();
