// Copies an updated game page into this project and wires in the app files.
// Usage: node scripts/sync-game.mjs path/to/raksha.html
import { readFileSync, writeFileSync } from 'node:fs';
const src = process.argv[2] || 'game.html';
let html = readFileSync(src, 'utf8');
html = html.replace(/<link rel="preconnect"[^>]*>\n?/g, '').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\n?/g, '');
const head = [
  '<link rel="manifest" href="./manifest.webmanifest">',
  '<link rel="icon" type="image/png" sizes="48x48" href="./icons/favicon-48.png">',
  '<link rel="icon" type="image/png" sizes="192x192" href="./icons/icon-192.png">',
  '<link rel="apple-touch-icon" href="./icons/icon-180.png">',
  '<meta name="description" content="Raksha: Shadow of Kaal — an action shooter across Mumbai, Jaipur, Varanasi, Delhi and Ladakh.">',
  '<script type="module" src="./src/main.js"></script>',
].join('\n');
html = html.replace('</head>', head + '\n</head>');
writeFileSync('index.html', html);
console.log('index.html updated from', src);
