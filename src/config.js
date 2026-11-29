// Fill these in when you are ready. Everything works without them: the game falls back to
// guest mode, labelled test ads and "coming soon" purchases.
export const CONFIG = {
  // true = test ads only. Set to false for real ads once your ad accounts are approved.
  testAds: true,

  // ---------- WEB (GitHub Pages / your own domain) ----------
  // Firebase web app config: Firebase console → Project settings → Your apps → Web app.
  // Leave apiKey empty to keep sign-in switched off.
  firebaseWeb: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    appId: '',
  },
  web: {
    // Google AdSense publisher ID (ca-pub-XXXXXXXX) approved for H5 Games Ads. Leave empty for no web ads.
    adsenseClient: '',
    // Turn on after setting up Sign in with Apple for the web in Firebase.
    appleSignIn: false,
  },

  // ---------- CO-OP ----------
  // Leave empty to use the free public PeerJS server. To make connections work on strict mobile
  // networks, add a TURN server, e.g. config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' },
  //   { urls: 'turn:YOUR_TURN_HOST:3478', username: '...', credential: '...' }] }
  coop: {},

  // ---------- MOBILE APPS (Capacitor, later) ----------
  // AdMob ad unit IDs. These defaults are Google's public TEST units.
  admob: {
    android: { rewarded: 'ca-app-pub-3940256099942544/5224354917', interstitial: 'ca-app-pub-3940256099942544/1033173712' },
    ios: { rewarded: 'ca-app-pub-3940256099942544/1712485313', interstitial: 'ca-app-pub-3940256099942544/4411468910' },
  },
  // RevenueCat public SDK keys.
  revenuecat: { android: 'goog_REPLACE_ME', ios: 'appl_REPLACE_ME' },
  // In-game SKU → store product ID.
  products: {
    coins_s: 'raksha_coins_2000',
    coins_m: 'raksha_coins_6000',
    coins_l: 'raksha_coins_15000',
    remove_ads: 'raksha_remove_ads',
    starter: 'raksha_starter_pack',
  },
};
