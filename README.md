# Lifewell (Neon Edition) — `v1.1.2`

**A mobile-first, offline-ready life counter for Magic: The Gathering — rebuilt from scratch with Gemini Neon.**

- **Live app:** <https://lifewell-neon.dustinmac123.workers.dev>
- **Repository:** <https://github.com/dustinmac123-ux/lifewell-neon>
- **Current version:** `v1.1.2` (storage schema `lifewell.neon.store.v1`, v1)

Lifewell is a single-page PWA built with React 19, TypeScript (strict), Vite 8, and `vite-plugin-pwa`, deployed on Cloudflare Workers Static Assets. All state stays on your device in `localStorage` with zero accounts, backend, analytics, or external network requests.

## Highlights

- **11 format presets**: Constructed & Limited, Commander, Brawl, Two-Headed Giant, Two-Headed Giant Commander, Oathbreaker, Duel Commander, Canadian Highlander, Archenemy, Pauper Commander (PDH), and Custom.
- **Full-zone tactile controls**: Tap the left or right half of any card for `±1` / `±5`, or **hold** either side for continuous `±5` bursts. Rapid taps accumulate in a floating delta badge (`+5`, `−4`) above the life total.
- **Tabletop 180° flip seating**: Automatically flips Player 2 / Team 2 upside-down for across-the-table portrait play (and top-row seats in 3–6 player pods), with a global toggle in Table Options plus per-card manual flip overrides.
- **Arcane & grimdark reactive animations**:
  - **Mana-tinted ambient smoke**: Multi-layered smooth chaotic smoke wisps and fine fractal mist tinted to each seat's chosen card color, preserving color legibility while respecting `prefers-reduced-motion`.
  - **Life gain & loss (650 ms settle pause)**: Celestial heavenly light glow on life gain; grimdark obsidian hairline fractures and dark arterial seepage along the card border on life loss.
  - **Poison gain & removal (450 ms settle pause)**: **Corrosive Haze** (dense fractal-warped dark-olive venom clouds billowing in from the corners and briefly tarnishing the card) on poison gain, paired with **Evaporating Mist** (full-card olive-to-silver vapor peeling upward and dissolving cleanly) on poison removal.
- **Custom jewel tokens**: Create up to 8 named tokens per player across 6 jewel colors in the Counters menu with inline rename, color cycling, and `−`/`+` steppers. Active tokens appear in an on-card jewel tray with built-in `−`/`+` buttons and automatically hide from the card when decremented to `0`.
- **Poison, commander damage, partner tracks & extra counters**: Direct on-card `−`/`+` steppers for both Poison and Commander Damage (with colored opponent-dot indicator in multiplayer/partner pods), full per-commander progress fills and partner tracks in the Counters sheet, Two-Headed Giant shared pools, and per-player Energy, Experience, and Rad counters surfaced in the card header when non-zero.
- **3-second settled Game Log**: Top-bar dropdown recording life changes, poison counters, commander damage, extra counters, and token creations/updates/removals with resulting totals and timestamps (up to 60 entries), waiting 3 seconds after input stops so multi-tap turns log as a single clean entry.
- **Table options & reliability**: Side-by-side **Restart game** (resets life, counters, tokens, and log with the same players and rules) and **End game**, **Tabletop seating** and **Ambient smoke** toggles, 40-step undo, non-blocking automatic winner/draw banner, Wake Lock, haptic feedback, keyboard shortcuts (`Cmd/Ctrl+Z`, `1`, `5`, `Escape`), deep `localStorage` sanitization, and a React Error Boundary with one-tap table reset recovery.

## Security & Privacy

- **100% local & offline-first**: Workbox precaches all app assets and fonts locally; no telemetry, ads, or external API calls.
- **Strict Cloudflare security headers** (`public/_headers`): Enforces a strict `Content-Security-Policy` (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and locked-down `Permissions-Policy`.
- **Resilient storage**: Saved games and undo snapshots are deeply validated on load so corrupted or partial `localStorage` payloads can never crash the app.

## Tech Stack & Versions

| Component | Version |
| --- | --- |
| App (`package.json`) | `1.1.2` |
| Storage schema | `lifewell.neon.store.v1` (`version: 1`) |
| React / React DOM | `^19.1.0` |
| TypeScript | `~5.9.3` (strict) |
| Vite | `^8.4.4` |
| `vite-plugin-pwa` | `^2.0.0` |
| Vitest | `^5.1.2` (36 unit tests) |
| `@cloudflare/vite-plugin` | `^2.2.2` |
| Cloudflare `cf` CLI | `^1.3.0` |
| `sharp` (icon generator) | `^0.35.6` |
| Self-hosted variable fonts | `@fontsource-variable/cinzel` `^5.3.1`, `@fontsource-variable/manrope` `^5.3.2` |

## Changelog

### `v1.1.2` (2026-12-22)
- Added direct `−`/`+` stepper buttons to the on-card Commander Damage control (matching the Poison stepper, with a colored opponent dot in multiplayer/partner pods and responsive container sizing down to narrow 4-player phone cards).

### `v1.1.1` (2026-12-22)
- Fixed UI stuttering and blinking on Windows (Chrome/Edge) and iOS (Safari/WebKit) by removing animated SVG `<feTurbulence>`/`<feGaussianBlur>`/`<feDisplacementMap>` filters, `mix-blend-mode` backdrop readbacks, `mask-image` clips, and oversized `will-change` GPU layers across cards and spell FX.
- Isolated card compositing (`isolation: isolate`, `backface-visibility: hidden`) and replaced poison gain/removal SVG filters with GPU-safe multi-stop radial vapor clouds.
- Added an **Ambient smoke** toggle in Table Options (`prefs.ambientSmoke`, default on) for zero-idle-FPS battery savings.

### `v1.1.0` (2026-12-21)
- Added smooth mana-tinted chaotic ambient smoke background on player cards (`SmokeDetail` + multi-layer GPU-composited drift).
- Replaced poison animations with paired full-card grimdark effects: **Corrosive Haze** on poison gain and **Evaporating Mist** on poison removal.
- Upgraded life-gain and life-loss reactions with a 650 ms settle pause, heavenly light glow, and grimdark fractured bleeding borders.
- Added custom jewel tokens with 6 gem colors, inline Counter menu editing, on-card `−`/`+` steppers, and auto-hide at `0`.
- Added Tabletop 180° flip seating (auto-flip for opposing players + per-card rotate toggle).
- Added top-bar **Game Log** dropdown with 3-second input settle batching and **Restart game** in Table Options.
- Hardened `public/_headers` with strict CSP & security headers, upgraded `sharp` to `0.35.6` (0 production audit vulnerabilities), and expanded Vitest suite to 36 tests.

### `v1.0.0` (2026-12-21)
- Initial Lifewell Neon release: 11 MTG format presets, full-zone tap/hold controls, floating delta badge, commander damage & partner tracks, Two-Headed Giant shared pools, Energy/Experience/Rad counters, 40-step undo, Wake Lock, haptics, deep `localStorage` sanitization, React Error Boundary, PWA offline precaching, and Cloudflare Workers Static Assets deployment.

## Commands

```bash
npm install
npm test          # Run 36 Vitest rules, log & storage tests
npm run build     # Typecheck + production build + PWA service worker
npm run dev       # Dev server on http://localhost:3000
npm run preview   # Production preview on http://localhost:3000
npm run deploy    # Build and deploy to Cloudflare Workers (cf deploy)
npm run icons     # Regenerate PWA PNG icons from public/icon.svg
```
