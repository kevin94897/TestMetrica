import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

// Microfrontend 2 — Historial (remote, puerto 3002)
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'mfHistory',
      filename: 'remoteEntry.js',
      exposes: {
        './History': './src/History.jsx',
      },
      shared: ['react', 'react-dom'],
    }),
  ],
  build: { target: 'esnext', minify: true, cssCodeSplit: false },
  server: { port: 3002, strictPort: true, cors: true },
  preview: { port: 3002, strictPort: true, cors: true },
});
