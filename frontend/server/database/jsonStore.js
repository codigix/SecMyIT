import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

/**
 * Minimal JSON-file store. Each collection is one file: <dataDir>/<name>.json
 * Writes are serialized per collection and atomic (temp file + rename).
 * Swap this module for a real database driver later; repositories stay unchanged.
 */
const queues = new Map();

const fileOf = (name) => path.join(env.dataDir, `${name}.json`);

async function read(name) {
  try {
    return JSON.parse(await fs.readFile(fileOf(name), 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function write(name, data) {
  await fs.mkdir(env.dataDir, { recursive: true });
  const tmp = `${fileOf(name)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmp, fileOf(name));
}

export const jsonStore = {
  readAll: (name) => read(name),
  writeAll: (name, data) => write(name, data),

  /** Read-modify-write. mutator(list) => [nextList, result] */
  mutate(name, mutator) {
    const prev = queues.get(name) || Promise.resolve();
    const run = prev.then(async () => {
      const list = await read(name);
      const [next, result] = await mutator(list);
      await write(name, next);
      return result;
    });
    queues.set(name, run.catch(() => {}));
    return run;
  },
};
