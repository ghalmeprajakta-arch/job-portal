import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { BACKEND_ROOT, CLIENT_URL, UPLOADS_DIR } from './config.js';
import authRoutes from './routes/auth.js';
import jobsRoutes from './routes/jobs.js';
import applicationsRoutes from './routes/applications.js';
import savedJobsRoutes from './routes/savedJobs.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: [CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'hireflow-job-portal-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/jobs', jobsRoutes);
  app.use('/api/applications', applicationsRoutes);
  app.use('/api/saved-jobs', savedJobsRoutes);

  // Serve built frontend automatically in production when frontend/dist exists
  const frontendDist = path.resolve(BACKEND_ROOT, '..', 'frontend', 'dist');
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      return res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  app.use((req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err?.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size exceeds 5 MB limit' });
    }
    const status = err?.status || 400;
    return res
      .status(status)
      .json({ error: err?.message || 'Unexpected server error' });
  });

  return app;
}
