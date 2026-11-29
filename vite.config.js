import { defineConfig } from 'vite';

// Every build gets its own id. The web build compares it with /version.json to spot updates.
const BUILD = process.env.GITHUB_SHA ? process.env.GITHUB_SHA.slice(0, 12) : 'dev-' + Date.now().toString(36);

export default defineConfig(({ mode }) => {
  // `vite build --mode crazygames` makes the CrazyGames edition in dist-crazygames/
  if (mode === 'crazygames') {
    return {
      base: './',
      define: { __BUILD__: JSON.stringify('cg-' + BUILD) },
      publicDir: false,
      build: { outDir: 'dist-crazygames', emptyOutDir: true, assetsInlineLimit: 0, assetsDir: '.' },
      plugins: [{
        name: 'raksha-crazygames',
        transformIndexHtml: {
          order: 'pre',
          handler(html) {
            return html
              .replace('./src/main.js', './src/main-crazy.js')
              .replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\s*/g, '')
              .replace('<head>', '<head>\n<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>');
          },
        },
      }],
    };
  }
  return {
    base: './',
    define: { __BUILD__: JSON.stringify(BUILD) },
    build: { outDir: 'www', emptyOutDir: true, assetsInlineLimit: 0 },
    plugins: [{
      name: 'raksha-version',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build: BUILD, time: new Date().toISOString() }) });
      },
    }],
  };
});
