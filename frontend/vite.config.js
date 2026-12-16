import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import jsonApiPlugin from './vite/jsonApiPlugin.js';

// The JSON-file API runs inside Vite (see vite/jsonApiPlugin.js): one command, one port.
export default defineConfig({
  plugins: [react(), jsonApiPlugin()],
  server: {
    port: 5173,
    // The API writes frontend/data/*.json on every save: never watch or reload for those files.
    watch: { ignored: ['**/data/**'] },
  },
});
