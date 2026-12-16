import { randomUUID } from '../common/utils/id.js';
import { jsonStore } from './jsonStore.js';

/** Generic data-access layer shared by every module's repository. */
export class BaseRepository {
  constructor(collection) {
    this.collection = collection;
  }

  findAll() {
    return jsonStore.readAll(this.collection);
  }

  async findById(id) {
    const all = await this.findAll();
    return all.find((r) => r.id === id) || null;
  }

  create(record) {
    const now = new Date().toISOString();
    const entity = { id: randomUUID(), ...record, createdAt: now, updatedAt: now };
    return jsonStore.mutate(this.collection, (list) => [[...list, entity], entity]);
  }

  /** Replaces the record's fields with `changes`; returns null if missing. */
  update(id, changes) {
    return jsonStore.mutate(this.collection, (list) => {
      const idx = list.findIndex((r) => r.id === id);
      if (idx === -1) return [list, null];
      const updated = { ...list[idx], ...changes, id, updatedAt: new Date().toISOString() };
      const next = [...list];
      next[idx] = updated;
      return [next, updated];
    });
  }

  remove(id) {
    return jsonStore.mutate(this.collection, (list) => {
      const exists = list.some((r) => r.id === id);
      return [list.filter((r) => r.id !== id), exists];
    });
  }
}
