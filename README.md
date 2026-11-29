# Raksha: Shadow of Kaal

An action shooter set across India — Mumbai, Jaipur, Varanasi, Delhi and Ladakh — with top-down and first-person views, six agents, power-ups, bosses and a full story.

The game is a web app. Every push to `main` rebuilds the game and publishes it to GitHub Pages.

## Play / install
- Open the GitHub Pages link: **Settings → Pages** in this repo shows the address.
- On a phone, use **Add to Home screen** from the browser menu. On Android it then opens full screen in landscape and works offline.

## Project layout
| Path | What it is |
|---|---|
| `index.html` | The whole game (code, art and story). |
| `src/main.js` | Entry point: bundled fonts plus the web and app bridges. |
| `src/web-bridge.js` | Web extras: optional Google sign-in and cloud save (Firebase), optional web ads (H5 Games Ads), offline support. |
| `src/native-bridge.js` | Play Store / App Store extras: AdMob, in-app purchases, native sign-in. Used later. |
| `src/config.js` | Keys and IDs. The game works with all of them empty. |
| `public/` | App icon, install manifest and offline service worker. |
| `.github/workflows/deploy.yml` | Automatic build and publish to GitHub Pages. |
| `docs/MOBILE-APPS.md` | Steps to ship to the Play Store and App Store later. |

## Run it locally
```bash
npm install
npm run dev      # opens a local server with live reload
npm run build    # production build into www/
```

## Making an update
1. Edit `index.html` (or the files in `src/`).
2. Commit and push to `main`.
3. In the **Actions** tab, wait for the green tick. That takes about a minute.
4. Players get the new version the next time they open the game while online.

## Turning on web sign-in (optional)
1. Create a Firebase project.
2. Add a **Web app** to it and copy its config into `firebaseWeb` in `src/config.js`.
3. In Firebase, go to Authentication → Sign-in method and enable **Google**.
4. Under Authentication → Settings → Authorised domains, add your Pages domain (for example `yourname.github.io`).
5. Create a Firestore database and paste in the rules from `firestore.rules`.

## Turning on web ads (optional)
Web ads use Google AdSense **H5 Games Ads** (rewarded and between-chapter ads).
1. AdSense needs a site on **your own domain**, not `github.io`. Buy a domain and connect it in **Settings → Pages → Custom domain**.
2. Get the AdSense account approved.
3. Apply for H5 Games Ads.
4. Put your publisher ID (`ca-pub-…`) in `web.adsenseClient` in `src/config.js`.
5. Keep `testAds: true` until Google approves you, then set it to `false`.

Until then, the game shows clearly labelled test ads. Purchases show "coming soon" on the web.
