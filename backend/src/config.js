import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const BACKEND_ROOT = path.resolve(__dirname, '..');
export const DATA_DIR = path.join(BACKEND_ROOT, 'data');
export const UPLOADS_DIR = path.join(BACKEND_ROOT, 'uploads');
export const DB_PATH = path.join(DATA_DIR, 'jobportal.db');

export const PORT = Number(process.env.PORT) || 5000;
export const JWT_SECRET =
  process.env.JWT_SECRET || 'hireflow-dev-secret-change-in-production';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
