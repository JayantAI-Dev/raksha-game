// Web build (GitHub Pages / your own domain): optional Firebase sign-in + cloud save,
// optional Google H5 Games Ads, and offline support. Purchases stay "coming soon" on the web.
import { Capacitor } from '@capacitor/core';
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, OAuthProvider, signInWithPopup, signOut as fbSignOut, deleteUser } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { CONFIG } from './config.js';

const hasFirebase = !!(CONFIG.firebaseWeb && CONFIG.firebaseWeb.apiKey);
const hasAds = !!(CONFIG.web && CONFIG.web.adsenseClient);
let auth = null;
let db = null;

function loadAds() {
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CONFIG.web.adsenseClient}`;
  s.crossOrigin = 'anonymous';
  s.setAttribute('data-ad-frequency-hint', '150s');
  if (CONFIG.testAds) s.setAttribute('data-adbreak-test', 'on');
  document.head.appendChild(s);
  window.adsbygoogle = window.adsbygoogle || [];
  window.adBreak = window.adConfig = (o) => window.adsbygoogle.push(o);
  window.adConfig({ preloadAdBreaks: 'on', sound: 'on' });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

const web = {
  platform: 'web',
  ads: hasAds,
  auth: hasFirebase,
  iap: false,
  apple: hasFirebase && !!CONFIG.web.appleSignIn,
  peerOpts: CONFIG.coop || {},

  async init() {
    registerServiceWorker();
    if (hasAds) loadAds();
    if (hasFirebase) {
      const app = initializeApp(CONFIG.firebaseWeb);
      auth = getAuth(app);
      db = getFirestore(app);
      if (auth.authStateReady) await auth.authStateReady();
    }
  },

  async signIn(provider) {
    const p = provider === 'apple' ? new OAuthProvider('apple.com') : new GoogleAuthProvider();
    const { user } = await signInWithPopup(auth, p);
    return { uid: user.uid, name: user.displayName || '', email: user.email || '' };
  },
  async signOut() { await fbSignOut(auth); },
  async deleteAccount() {
    const u = auth.currentUser;
    if (!u) return;
    await deleteDoc(doc(db, 'players', u.uid)).catch(() => {});
    await deleteUser(u);
  },
  async saveCloud(profile) {
    const u = auth.currentUser;
    if (!u) return;
    await setDoc(doc(db, 'players', u.uid), { ...profile, updatedAt: Date.now() }, { merge: true });
  },
  async loadCloud() {
    const u = auth.currentUser;
    if (!u) return null;
    const snap = await getDoc(doc(db, 'players', u.uid));
    return snap.exists() ? snap.data() : null;
  },

  // Rewarded ad. If no ad is available, the player still gets the reward so nobody is blocked.
  showRewarded() {
    return new Promise((resolve) => {
      let viewed = false;
      window.adBreak({
        type: 'reward',
        name: 'reward',
        beforeReward: (showAdFn) => showAdFn(),
        adViewed: () => { viewed = true; },
        adDismissed: () => {},
        adBreakDone: (info) => {
          const s = info && info.breakStatus;
          resolve(viewed || (s && s !== 'dismissed' && s !== 'viewed'));
        },
      });
    });
  },
  showInterstitial() {
    return new Promise((resolve) => window.adBreak({ type: 'next', name: 'chapter_break', adBreakDone: () => resolve() }));
  },
};

if (!Capacitor.isNativePlatform()) window.RakshaNative = web;
