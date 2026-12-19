import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import search from './api/certificates.js';

function registerSearch(server) {
  process.env.CERTIFICATE_ROSTER = loadEnv(server.config.mode, server.config.root, 'CERTIFICATE_').CERTIFICATE_ROSTER || '';
  server.middlewares.use('/api/certificates', search);
}

export default defineConfig({
  base: './',
  plugins: [react(), {
    name: 'certificate-search',
    configureServer: registerSearch,
    configurePreviewServer: registerSearch,
  }],
});
