import { clean } from './validation.js';

export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;

/** Accepts { name, type, size, dataUrl } from the client; null when nothing attached. */
export function parseAttachment(raw, v, field = 'attachment') {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.dataUrl !== 'string' || !raw.dataUrl.startsWith('data:')) {
    v.fail(field, 'Attached file could not be read');
    return null;
  }
  const size = Number(raw.size) || Math.round((raw.dataUrl.length * 3) / 4);
  if (size > MAX_ATTACHMENT_BYTES) {
    v.fail(field, 'File must be 2 MB or smaller');
    return null;
  }
  return { name: clean(raw.name) || 'attachment', type: clean(raw.type), size, dataUrl: raw.dataUrl };
}

/** Lists only need the file name; the data itself is served by the detail endpoint. */
export const withoutFileData = (file) => (file ? { name: file.name, type: file.type, size: file.size } : null);
