import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Static app only: no server and no API. The ERP logic runs in the browser (src/engine)
// and starts from the JSON files in public/data. Deploys to Vercel as a static site.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
