// Entry point: fonts bundled for offline play, co-op networking, then the right bridge for web or mobile app.
import '@fontsource/teko/500.css';
import '@fontsource/teko/700.css';
import '@fontsource/rajdhani/500.css';
import '@fontsource/rajdhani/700.css';
import '@fontsource/tiro-devanagari-hindi/400.css';
import { Peer } from 'peerjs';
import './native-bridge.js';
import './web-bridge.js';
import './updater.js';

window.Peer = Peer;
