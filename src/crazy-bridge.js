// CrazyGames edition: ads, saves, mute, gameplay events and invites go through the CrazyGames SDK (v3).
// No Firebase, no AdSense, no service worker, no real-money shop on this build.
import { CONFIG } from './config.js';

let sdk = null;
let inPlay = false;
let adOpen = false;
let platformMute = null;

function applyMute() {
  let m = adOpen;
  try { m = m || (platformMute != null ? platformMute : !!(sdk && sdk.game.settings && sdk.game.settings.muteAudio)); } catch (e) {}
  window.RK_MUTE = m;
  try { window.__rk && window.__rk.applyAudio(); } catch (e) {}
}

function setPlay(on) {
  if (!sdk || on === inPlay) return;
  inPlay = on;
  try { on ? sdk.game.gameplayStart() : sdk.game.gameplayStop(); } catch (e) {}
}

function requestAd(type) {
  return new Promise((resolve, reject) => {
    if (!sdk) { reject(new Error('Ads unavailable')); return; }
    const finish = (ok, err) => {
      adOpen = false;
      applyMute();
      if (type === 'rewarded' && !ok) reject(err || new Error('No ad'));
      else resolve(ok);
    };
    try {
      sdk.ad.requestAd(type, {
        adStarted: () => { adOpen = true; setPlay(false); applyMute(); },
        adFinished: () => finish(true),
        adError: (e) => finish(false, e),
      });
    } catch (e) { finish(false, e); }
  });
}

const crazy = {
  platform: 'crazygames',
  ads: true,
  auth: false,
  iap: false,
  apple: false,
  hideIap: true,
  noAccounts: true,
  platformStore: true,
  quickStart: true,
  peerOpts: CONFIG.coop || {},

  async init() {
    sdk = window.CrazyGames && window.CrazyGames.SDK;
    if (!sdk) return;
    try { await sdk.init(); } catch (e) {}
    try { sdk.game.loadingStart(); } catch (e) {}
    // Progress lives in the CrazyGames Data module (synced to the player's account when logged in).
    try {
      if (sdk.data) {
        window.RK_STORE = {
          getItem: (k) => sdk.data.getItem(k),
          setItem: (k, v) => sdk.data.setItem(k, v),
        };
      }
    } catch (e) {}
    applyMute();
    try { sdk.game.addSettingsChangeListener((st) => { if (st && 'muteAudio' in st) platformMute = !!st.muteAudio; applyMute(); }); } catch (e) {}
    setTimeout(() => { try { sdk.game.loadingStop(); } catch (e) {} }, 0);
    // Report gameplay start/stop from the game's own state.
    setInterval(() => {
      const rk = window.__rk, st = rk && rk.state;
      // the in-mission briefing counts as gameplay (it plays over the live map)
      setPlay((st === 'play' || (st === 'dialog' && rk.G)) && !adOpen && !document.hidden);
    }, 300);
  },

  async autoProfile() {
    try { const u = await sdk.user.getUser(); return (u && u.username) || ''; } catch (e) { return ''; }
  },
  accountText(p) {
    return `Playing as ${p.name}. Log in to CrazyGames to keep your progress on every device.`;
  },
  inviteLink(code) {
    try { return sdk.game.inviteLink({ room: code }); } catch (e) { return location.href; }
  },
  inviteRoom() {
    try { return sdk.game.getInviteParam('room'); } catch (e) { return null; }
  },
  happy() { try { sdk.game.happytime(); } catch (e) {} },

  showRewarded() { return requestAd('rewarded'); },
  showInterstitial() { return requestAd('midgame').catch(() => {}); },
};

window.RakshaNative = crazy;
