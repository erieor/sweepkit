import { defineConfig } from 'vite';

export default defineConfig({
  base: '/drillcards/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
