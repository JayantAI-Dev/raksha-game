import { defineConfig } from 'vite';

// Every build gets its own id. The game compares it with /version.json to spot updates.
const BUILD = process.env.GITHUB_SHA ? process.env.GITHUB_SHA.slice(0, 12) : 'dev-' + Date.now().toString(36);

export default defineConfig({
  base: './',
  define: { __BUILD__: JSON.stringify(BUILD) },
  build: { outDir: 'www', emptyOutDir: true, assetsInlineLimit: 0 },
  plugins: [{
    name: 'raksha-version',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build: BUILD, time: new Date().toISOString() }) });
    },
  }],
});
