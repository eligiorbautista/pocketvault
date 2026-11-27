# PocketVault — 15-second ad

A silent, text-on-screen advertisement for PocketVault, built with Remotion. It uses the
real PocketVault icon and the four APKPure screenshots; no UI is mocked.

## Outputs

| File | Size | Use |
|---|---|---|
| `out/PocketVault-Ad-9x16.mp4` | 1080 × 1920 | Reels, TikTok, Shorts, Stories |
| `out/PocketVault-Ad-1x1.mp4` | 1080 × 1080 | Feed posts |
| `out/PocketVault-Ad-16x9.mp4` | 1920 × 1080 | YouTube, website |

All three are 15 seconds at 30 fps, H.264, with no audio track.

## Preview

```bash
npm install
npm run dev
```

Open the Studio URL it prints. The three compositions are in the sidebar.

## Render

```bash
npm run render:9x16
npm run render:1x1
npm run render:16x9
```

`out/` is gitignored, so the MP4s are local deliverables. The source, assets, and render
commands are committed.

## Assets

The video copies its assets from the app repo into `public/`:

- `public/icon.png` from `assets/icon.png`
- `public/screenshots/` from `assets/apkpure/screenshots/`
- `public/fonts/inter-latin.woff2` from `@fontsource-variable/inter`
- `public/fonts/Roboto-Bold.ttf` from `assets/fonts/`

The app’s original assets are not edited in place.
