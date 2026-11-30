import { defineConfig } from 'vite';

export default defineConfig({
  base: '/sweepkit/talkgrid/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
