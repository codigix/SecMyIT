import fs from 'node:fs';
import path from 'node:path';

// Vercel's filesystem is read-only except /tmp: copy the seed JSON there once per cold start.
const src = path.resolve(process.cwd(), 'data');
const tmp = '/tmp/data';
if (!fs.existsSync(tmp)) fs.cpSync(src, tmp, { recursive: true });
process.env.DATA_DIR = tmp;

const { createApp } = await import('../server/app.js');
export default createApp();
