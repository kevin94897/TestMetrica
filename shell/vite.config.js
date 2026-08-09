import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import federation from '@originjs/vite-plugin-federation';

// Shell (Host) — consume los remotes construidos y servidos en 3001 / 3002
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'shell',
      remotes: {
        mfDetail: 'http://localhost:3001/assets/remoteEntry.js',
        mfHistory: 'http://localhost:3002/assets/remoteEntry.js',
      },
      shared: ['react', 'react-dom'],
    }),
  ],
  build: { target: 'esnext', minify: true, cssCodeSplit: false },
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
});
