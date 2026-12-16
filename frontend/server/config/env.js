import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const env = {
  port: Number(process.env.PORT) || 4000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  // JSON data lives in frontend/data (one file per collection).
  dataDir: process.env.DATA_DIR || path.resolve(here, '../../data'),
};
