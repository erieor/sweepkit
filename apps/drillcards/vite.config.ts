import { defineConfig } from 'vite';

export default defineConfig({
  base: '/sweepkit/drillcards/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
