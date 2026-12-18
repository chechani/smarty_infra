import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(__dirname, 'extension'),
  publicDir: resolve(__dirname, 'extension/public'),
  plugins: [react()],
  resolve: {
    alias: {
      '@shared': resolve(__dirname, 'shared/src')
    }
  },
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: {
        panel: resolve(__dirname, 'extension/panel.html'),
        worker: resolve(__dirname, 'extension/src/worker.ts'),
        content: resolve(__dirname, 'extension/src/content/observe.ts')
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'worker') return 'worker.js';
          if (chunkInfo.name === 'content') return 'content.js';
          return 'assets/[name]-[hash].js';
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
    }
  }
});
