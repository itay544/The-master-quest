# Quest Log — phone app setup

Quest Log runs as a home-screen app: its own icon, full screen, and it works offline. Hosting on GitHub Pages is free.

## 1. Put it online (GitHub Pages)
1. On github.com, create a new **public** repository, for example `questlog`.
2. Upload everything in this folder (`index.html`, `manifest.webmanifest`, `sw.js`, and the `art` and `icons` folders). Keep the folder structure.
3. Go to **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. After a minute your app is at `https://YOUR-USERNAME.github.io/questlog/`.

You can also put it in a folder of an existing Pages repo, for example `tracker-app/questlog/`. It works the same.

## 2. Install it on your phone
- **Android (Chrome):** open the link, tap ⋮, then **Install app** (or **Add to home screen**).
- **iPhone (Safari):** open the link, tap Share, then **Add to Home Screen**.

## 3. Bring your progress over from the Claude version
1. In the Claude version, go to **Hero → Settings → Copy backup**.
2. In the phone app, go to **Hero → Settings → Restore**, paste the backup and tap **Restore**.

## Good to know
- **Your data lives on the phone**, not online. Use **Download backup** in Hero → Settings every so often. To restore, choose the file in **Restore**.
- **The bard:** the phone app can't reach Claude, so tales use the simpler built-in version that stitches your own words together. The Claude-written tales only work in the Claude version.
- **Updates:** when you upload new files, change `VERSION` in `sw.js` (for example to `questlog-v2`). Then open the app twice to get the update.

Art: 16x16 DungeonTileset II by 0x72 (CC0). Gear icons: game-icons.net by Lorc, Delapouite and contributors (CC BY 3.0).
