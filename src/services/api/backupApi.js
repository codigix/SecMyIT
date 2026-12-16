/** Backup / restore of every ERP collection kept in this browser. */
const store = async () => (await import('../../engine/database/jsonStore.js')).jsonStore;

export const backupApi = {
  exportAll: async () => (await store()).exportAll(),
  importAll: async (backup) => (await store()).importAll(backup),
  resetAll: async () => (await store()).resetAll(),
};
