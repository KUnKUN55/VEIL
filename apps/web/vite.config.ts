import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api/realtime': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
        ws: true,
        rewrite: (path) => path.replace(/^\/api\/realtime/, ''),
      },
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor';
          }
          // Strictly isolate the full offline game-core engine into a lazy chunk
          // NEVER loaded by Landing, Case Archive, or Online Multiplayer!
          if (
            id.includes('packages/game-core/dist/scenarios') ||
            id.includes('packages/game-core/dist/engine/TruthEngine') ||
            id.includes('packages/game-core/dist/engine/SharedGameRules')
          ) {
            return 'local-offline-vault';
          }
          return undefined;
        },
      },
    },
  },
});
