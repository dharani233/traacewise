import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { getEnvConfig } from './server/config/env';
import { connectMongoDB } from './server/integrations/mongodb';
import { apiRouter } from './server/routes/api';
import { seedDemoAndSyncHindsight } from './server/services/decisionEngine';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers without breaking AI Studio preview iframe
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  // Mount REST API routes
  app.use('/api', apiRouter);

  const { nodeEnv } = getEnvConfig();
  if (nodeEnv !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  return app;
}

async function startServer() {
  const { port } = getEnvConfig();

  // Attempt MongoDB connection cleanly; never crash server if URI is unconfigured
  await connectMongoDB();

  // Seed FreshBite Foods baseline sample experience if not already present
  await seedDemoAndSyncHindsight();

  const app = await createApp();
  app.listen(port, '0.0.0.0', () => {
    console.log(`TRACEWISE AI server listening on http://0.0.0.0:${port}`);
  });
}

// Start server only when executed directly (allows test harness to import createApp cleanly)
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.js'));

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('Failed to start TRACEWISE AI server:', err);
    process.exit(1);
  });
}
