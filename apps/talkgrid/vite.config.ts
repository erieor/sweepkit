import { defineConfig } from 'vite';

export default defineConfig({
  base: '/talkgrid/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
