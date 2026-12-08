import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { ensureDemoUserExists } from './services/demoDataService.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectDB();
  await ensureDemoUserExists();

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`[API] Financial Digital Twin server listening on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    console.log('[API] Shutting down gracefully...');
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('[API] Failed to start server:', err);
  process.exit(1);
});
