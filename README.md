# Lifewell (Neon Edition)

**A mobile-first, offline-ready life counter for Magic: The Gathering — rebuilt from scratch with Gemini Neon.**

**Live app:** <https://lifewell-neon.dustinmac123.workers.dev>

Lifewell is a single-page PWA built with React 19, TypeScript (strict), Vite, and `vite-plugin-pwa`, deployed on Cloudflare Workers Static Assets. All state stays on your device in `localStorage` (`lifewell.neon.store.v1`) with zero accounts, backend, or tracking.

## Highlights

- **11 format presets**: Constructed & Limited, Commander, Brawl, Two-Headed Giant, Two-Headed Giant Commander, Oathbreaker, Duel Commander, Canadian Highlander, Archenemy, Pauper Commander (PDH), and Custom.
- **Full-zone tactile controls**: Tap the left or right half of any card for `±1` / `±5`, or **hold** either side for continuous `±5` bursts.
- **Live tap-delta badge**: Rapid taps accumulate into a floating badge (`+5`, `−4`) above the life total so players immediately confirm multi-tap changes.
- **Poison, commander damage & partner tracks**: Visual poison pips, per-commander progress fills, per-player partner tracks, and Two-Headed Giant team pools.
- **Extra counters**: Energy, Experience, and Rad counters tracked per player (and surfaced right in the card header when non-zero).
- **Automatic outcome banner**: Non-blocking winner / draw banner with one-tap access to End Game while still allowing undo or continued play.
- **40-step undo, auto-save, wake lock & haptics**: Fast-tap-safe `storeRef` state architecture, keyboard shortcuts (`Cmd/Ctrl+Z`, `1`, `5`), and full offline Workbox precaching.

## Commands

```bash
npm install
npm test          # Run Vitest rules & storage suite
npm run build     # Typecheck + production build + PWA service worker
npm run dev       # Dev server on http://localhost:3000
npm run preview   # Production preview on http://localhost:3000
npm run deploy    # Build and deploy to Cloudflare Workers (cf deploy)
npm run icons     # Regenerate PWA PNG icons from public/icon.svg
```
