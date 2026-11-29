// Connects the game (index.html) to native features when it runs as an Android / iOS app.
// In a normal browser this file does nothing and the game falls back to its built-in test ads and guest mode.
import { Capacitor } from '@capacitor/core';
import { AdMob, RewardAdPluginEvents, AdmobConsentStatus } from '@capacitor-community/admob';
import { Purchases, PRODUCT_CATEGORY } from '@revenuecat/purchases-capacitor';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { FirebaseFirestore } from '@capacitor-firebase/firestore';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { CONFIG } from './config.js';

const platform = Capacitor.getPlatform();
const ads = CONFIG.admob[platform] || CONFIG.admob.android;
const products = {};
let storeReady = false;

async function currentUser() {
  const { user } = await FirebaseAuthentication.getCurrentUser();
  return user;
}

const bridge = {
  platform,
  ads: true,
  auth: true,
  iap: true,
  apple: platform === 'ios',
  peerOpts: CONFIG.coop || {},

  async init() {
    try { await ScreenOrientation.lock({ orientation: 'landscape' }); } catch (e) { console.warn('orientation', e); }

    // Ads + consent (GDPR/UMP on Android & iOS, App Tracking Transparency on iOS)
    try {
      await AdMob.initialize({ initializeForTesting: CONFIG.testAds });
      const info = await AdMob.requestConsentInfo();
      if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) await AdMob.showConsentForm();
      if (platform === 'ios') {
        const s = await AdMob.trackingAuthorizationStatus();
        if (s.status === 'notDetermined') await AdMob.requestTrackingAuthorization();
      }
    } catch (e) { console.warn('AdMob init', e); }

    // In-app purchases through RevenueCat (wraps Google Play Billing and StoreKit)
    try {
      await Purchases.configure({ apiKey: platform === 'ios' ? CONFIG.revenuecat.ios : CONFIG.revenuecat.android });
      const { products: list } = await Purchases.getProducts({
        productIdentifiers: Object.values(CONFIG.products),
        type: PRODUCT_CATEGORY.NON_SUBSCRIPTION,
      });
      for (const p of list) products[p.identifier] = p;
      storeReady = true;
      const user = await currentUser().catch(() => null);
      if (user) await Purchases.logIn({ appUserID: user.uid }).catch(() => {});
    } catch (e) { console.warn('RevenueCat init', e); }
  },

  // ---- Accounts (Firebase Authentication) ----
  async signIn(provider) {
    const res = provider === 'apple'
      ? await FirebaseAuthentication.signInWithApple()
      : await FirebaseAuthentication.signInWithGoogle();
    const u = res.user;
    if (!u) throw new Error('Sign-in was cancelled.');
    if (storeReady) await Purchases.logIn({ appUserID: u.uid }).catch(() => {});
    return { uid: u.uid, name: u.displayName || '', email: u.email || '' };
  },

  async signOut() {
    await FirebaseAuthentication.signOut();
    if (storeReady) await Purchases.logOut().catch(() => {});
  },

  // Required by Google Play and the App Store: players must be able to delete their account in the app.
  async deleteAccount() {
    const user = await currentUser();
    if (!user) return;
    await FirebaseFirestore.deleteDocument({ reference: `players/${user.uid}` }).catch(() => {});
    await FirebaseAuthentication.deleteUser(); // may ask the player to sign in again if the session is old
  },

  // ---- Cloud save (Cloud Firestore, one document per player) ----
  async saveCloud(profile) {
    const user = await currentUser();
    if (!user) return;
    await FirebaseFirestore.setDocument({
      reference: `players/${user.uid}`,
      data: { ...profile, updatedAt: Date.now() },
      merge: true,
    });
  },

  async loadCloud() {
    const user = await currentUser();
    if (!user) return null;
    const { snapshot } = await FirebaseFirestore.getDocument({ reference: `players/${user.uid}` });
    return (snapshot && snapshot.data) || null;
  },

  // ---- Ads (AdMob) ----
  async showRewarded() {
    const subs = [];
    let rewarded = false;
    const cleanup = () => subs.forEach((s) => s.remove());
    return new Promise(async (resolve) => {
      const finish = () => { cleanup(); resolve(rewarded); };
      subs.push(await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => { rewarded = true; }));
      subs.push(await AdMob.addListener(RewardAdPluginEvents.Dismissed, finish));
      subs.push(await AdMob.addListener(RewardAdPluginEvents.FailedToShow, finish));
      try {
        await AdMob.prepareRewardVideoAd({ adId: ads.rewarded, isTesting: CONFIG.testAds });
        await AdMob.showRewardVideoAd();
      } catch (e) {
        cleanup();
        resolve(false);
      }
    });
  },

  async showInterstitial() {
    try {
      await AdMob.prepareInterstitial({ adId: ads.interstitial, isTesting: CONFIG.testAds });
      await AdMob.showInterstitial();
    } catch (e) { console.warn('interstitial', e); }
  },

  // ---- Purchases ----
  async getPrices() {
    const out = {};
    for (const [sku, id] of Object.entries(CONFIG.products)) if (products[id]) out[sku] = products[id].priceString;
    return out;
  },

  async purchase(sku) {
    const product = products[CONFIG.products[sku]];
    if (!product) throw new Error('This item is not available in the store yet.');
    try {
      await Purchases.purchaseStoreProduct({ product });
      return true;
    } catch (e) {
      if (e && e.userCancelled) { const c = new Error('cancelled'); c.cancelled = true; throw c; }
      throw e;
    }
  },

  async restorePurchases() {
    const { customerInfo } = await Purchases.restorePurchases();
    const owned = customerInfo.allPurchasedProductIdentifiers || [];
    return {
      noAds: owned.includes(CONFIG.products.remove_ads) || owned.includes(CONFIG.products.starter),
      starter: owned.includes(CONFIG.products.starter),
    };
  },
};

if (Capacitor.isNativePlatform()) window.RakshaNative = bridge;
