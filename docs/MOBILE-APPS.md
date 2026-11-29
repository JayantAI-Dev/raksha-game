# Raksha: Shadow of Kaal — Android & iOS app

This folder turns the game into a real Play Store / App Store app with **Capacitor 8**.
The game itself is `index.html`. `src/native-bridge.js` connects it to:

| Feature | Service | Plugin |
|---|---|---|
| Google / Apple sign-in, account deletion | Firebase Authentication | `@capacitor-firebase/authentication` |
| Cloud save (coins, agents, chapters) | Cloud Firestore | `@capacitor-firebase/firestore` |
| Rewarded + interstitial ads, consent (GDPR/UMP, iOS ATT) | Google AdMob | `@capacitor-community/admob` |
| Coin packs, Remove Ads, Starter Pack | Google Play Billing + StoreKit via RevenueCat | `@revenuecat/purchases-capacitor` |
| Landscape lock | — | `@capacitor/screen-orientation` |
| Fonts bundled offline | — | `@fontsource/*` |

When the game runs in a normal browser, the bridge stays switched off and the game uses guest mode, test ads and simulated purchases, so you can keep developing on the web.

## How the game earns money

- **Rewarded ads** (the player chooses to watch): revive on the spot after dying, double the coins earned in a chapter, and 150 free coins every 4 hours.
- **Interstitial ads:** between chapters, from chapter 3 on, and when retrying after the second death. At most one every 2½ minutes. Never during gameplay.
- **In-app purchases:**

  | Product | ID | Type | Suggested price |
  |---|---|---|---|
  | 2,000 coins | `raksha_coins_2000` | Consumable | ₹49 |
  | 6,000 coins | `raksha_coins_6000` | Consumable | ₹149 |
  | 15,000 coins | `raksha_coins_15000` | Consumable | ₹349 |
  | Remove Ads | `raksha_remove_ads` | Non-consumable | ₹99 |
  | Starter Pack | `raksha_starter_pack` | Non-consumable | ₹199 |

  The Starter Pack contains Devika Nair, 5,000 coins and no ads.

- **Coins** come from kills, boss kills and a chapter-clear bonus. They unlock agents costing 1,500 to 6,000 coins.

Store prices shown in the game come from the store automatically once RevenueCat is set up.

## 1. Requirements

- Node.js 20+.
- Android Studio, for Android builds.
- A Mac with Xcode 16+, for iOS builds.
- A Google Play Console account (one-time $25).
- An Apple Developer Program membership ($99/year).

## 2. Install and build

```bash
npm install
npm run build            # builds the game into www/
npx cap add android
npx cap add ios          # on a Mac
npx cap sync
```

To update the game later, run `node scripts/sync-game.mjs path/to/new-game.html`, then `npm run sync`.

## 3. Firebase (sign-in + cloud save)

1. Go to <https://console.firebase.google.com> and create a project.
2. Add an Android app with package name `in.raksha.shadowofkaal`. Download `google-services.json` into `android/app/`.
3. Add an iOS app with the same bundle ID. Download `GoogleService-Info.plist` and add it to `ios/App/App/` in Xcode.
4. Turn on sign-in providers:
   - Go to Authentication → Sign-in method and enable **Google** and **Apple**.
   - For Google on Android, add your app's SHA-1 and SHA-256 fingerprints. Get them by running `cd android && ./gradlew signingReport`.
   - For Apple, follow Firebase's "Sign in with Apple" guide and add the *Sign in with Apple* capability in Xcode.
5. Create a Firestore database in production mode. Paste the contents of `firestore.rules` into its Rules tab.
6. Finish the plugin's native setup from its docs: <https://github.com/capawesome-team/capacitor-firebase/tree/main/packages/authentication>. That page covers the Google/Apple provider dependencies, the iOS URL scheme from `REVERSED_CLIENT_ID`, and so on.

Apple rule: if an iOS app offers Google sign-in, it must also offer Sign in with Apple. The game shows both on iOS and hides Apple on Android.

## 4. AdMob (ads)

1. Go to <https://admob.google.com> and create two apps, one Android and one iOS.
2. For each app, create a **Rewarded** ad unit and an **Interstitial** ad unit.
3. Put the ad unit IDs in `src/config.js`.
4. Add the AdMob **App IDs** (they contain `~`):
   - Android: in `android/app/src/main/AndroidManifest.xml`, add inside `<application>`:
     ```xml
     <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="ca-app-pub-XXXX~YYYY"/>
     ```
   - iOS: in `ios/App/App/Info.plist`, add `GADApplicationIdentifier`, plus `NSUserTrackingUsageDescription` with text such as "Used to show you more relevant ads". Also add the `SKAdNetworkItems` list from AdMob's iOS setup guide.
5. In AdMob → Privacy & messaging, create a GDPR consent message. The game shows it automatically where required.
6. Publish `app-ads.txt` on your developer website, the one you list in the stores.
7. Keep `testAds: true` while testing. Never click your own live ads, because AdMob can ban the account. Set it to `false` only for the release build.

## 5. In-app purchases (RevenueCat)

1. Create the five products from the table above with **exactly** those IDs:
   - In Google Play Console: Monetise → Products → In-app products.
   - In App Store Connect: your app → In-App Purchases.
   - Play Console needs an uploaded build, at least on internal testing, before it lets you create products.
2. Go to <https://app.revenuecat.com> and create a project, then add the Play Store and App Store apps. This needs a Play service-account JSON and an App Store Connect API key; RevenueCat walks you through both.
3. Add the five products in RevenueCat.
4. Copy the **public SDK keys** (`goog_…`, `appl_…`) into `src/config.js`.
5. To test purchases:
   - Android: use license testers (Play Console → Settings → License testing).
   - iOS: use a Sandbox tester.

## 6. Icons and splash

Put a 1024×1024 `assets/icon.png` and a 2732×2732 `assets/splash.png` in an `assets/` folder, then run `npm run icons`.

## 7. Release builds

**Android**
1. Run `npm run android`.
2. In Android Studio, choose Build → Generate Signed App Bundle (.aab).
3. Upload it to Play Console. Start with internal testing, then closed testing, then production.
4. New personal developer accounts must run a closed test with at least 12 testers for 14 days before production.

**iOS**
1. Run `npm run ios`.
2. In Xcode, set your Team and Signing, then choose Product → Archive.
3. Upload the build, test through TestFlight, then submit for review.

## 8. Store checklist

- [ ] Privacy policy URL, hosted on your site. It must cover Firebase sign-in data, AdMob ads and identifiers, purchases, and how to delete an account. Link it in the in-game Settings (`bPriv` in `index.html`) and on the store listings.
- [ ] Play Console Data safety form. Declare email/name (account), device or advertising ID (ads), purchase history and app interactions.
- [ ] App Store privacy "nutrition labels", with the same items.
- [ ] Content rating questionnaire. The game is a stylised shooter with no blood, so expect Teen (12+).
- [ ] Ads declaration: "Contains ads" on Play, and ad identifier use on Apple.
- [ ] Account deletion. It is already in Settings → Delete Account. Play also asks for a web link where people can request deletion.
- [ ] Store screenshots: landscape phone and tablet shots, plus a feature graphic (1024×500) for Play.

## Known limits of this version

- Coins are saved on the device and in the player's Firestore document. A determined cheater could edit them. Before scaling up, move purchase granting to a server: a RevenueCat webhook to a Cloud Function that writes coins.
- The game is one HTML file with no external assets. It works offline once installed. Firestore syncs when the player is back online.
