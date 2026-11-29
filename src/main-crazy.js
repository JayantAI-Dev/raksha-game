// CrazyGames entry: bundled fonts, co-op networking, CrazyGames bridge.
import '@fontsource/teko/500.css';
import '@fontsource/teko/700.css';
import '@fontsource/rajdhani/500.css';
import '@fontsource/rajdhani/700.css';
import '@fontsource/tiro-devanagari-hindi/400.css';
import { Peer } from 'peerjs';
import './crazy-bridge.js';

window.Peer = Peer;
window.RK_BUILD = typeof __BUILD__ !== 'undefined' ? __BUILD__ : 'cg';
