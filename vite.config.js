import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: { outDir: 'www', emptyOutDir: true, assetsInlineLimit: 0 },
});
