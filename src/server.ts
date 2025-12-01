import { buildApp } from './app.js';
import config from './config/index.js';

async function start() {
  const app = await buildApp();

  const host = config.get('server.host');
  const port = config.get('server.port');

  try {
    await app.listen({ host, port });
    console.log(`Server is running on http://${host}:${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }

  // Graceful shutdown
  const shutdown = async () => {
    app.log.info('Shutting down server...');
    await app.close();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start();
