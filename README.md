<div align="center">

<img src="./assets/header.svg" alt="Motion Lab — Interactive Design Showcase by AungPyaeSoneUCS" width="100%" />

<br />

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.x-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-15-111111?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge)](./LICENSE)
[![Owner](https://img.shields.io/badge/Owner-AungPyaeSoneUCS-2563EB?style=for-the-badge&logo=github)](https://github.com/AungPyaeSoneUCS)

<br />

### Live interactive design specs. Real motion. Real source code. One click to copy.

**35 interactive components · 17 curated collections · Day / Night / System themes · Installable PWA · Built by [@AungPyaeSoneUCS](https://github.com/AungPyaeSoneUCS)**

[Overview](#-about) · [Designs](#-included-designs) · [Features](#-features) · [Run locally](#-getting-started) · [Structure](#-project-structure) · [How it works](#-how-it-works) · [Add a spec](#-add-a-new-spec) · [Owner](#-owner--author)

</div>

---

## ✨ About

**Motion Lab** is a modern, responsive Next.js showcase built from spec-driven UI designs. Every card renders a **real interactive component** — never a video or GIF — displays its **live status flow**, and opens a built-in **Code Space** showing the exact file on disk so you can inspect and copy the source in one click.

> [!TIP]
> Design components depend only on `react`, `framer-motion`, and `lucide-react` — never extra packages. Single-file components copy straight into your own Next.js project; multi-file components (like 3D Neumorphic OTP with `Padlock3D` and `NeumorphicOtpInputs`) bundle all their sibling files together in Code Space and **Copy Source**.

### 🎬 Typing effect

The hero features a live type/delete animation, complemented by the animated gradient header above (`assets/header.svg`):

```text
> feel the motion.
> inspect the source.
> copy in one click.
> ship with confidence.
```

Implementation: `components/showcase/TypingEffect.tsx` — respects `prefers-reduced-motion`.

## 🧩 Included designs

### Buttons / Interaction

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 01 | **Press** | `components/buttons/PressButton.tsx` | `CONTINUE` → `PRESSED` | Press and hold the pill |
| 02 | **Ripple** | `components/buttons/RippleButton.tsx` | `GET STARTED` → `RIPPLING` | Click anywhere on the pill |
| 03 | **Magnetic** | `components/buttons/MagneticButton.tsx` | `HOVER ME` → `TRACKING CURSOR` | Move your cursor near the pill |
| 04 | **Load → Done** | `components/buttons/LoadDoneButton.tsx` | `SUBMIT` → `LOADING` → `DONE` | Click `Submit` and watch the cycle |
| 05 | **Glow** | `components/buttons/GlowButton.tsx` | `GLOWING` → `DIMMED` | Click `✦ Upgrade` to toggle the beam |
| 06 | **Morph** | `components/buttons/MorphButton.tsx` | `ADD ITEM` → `MORPHED` | Click to fold label into `+` |

### Auth / Verification

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 01 | **Classic** | `components/logins/ClassicLogin.tsx` | `LOG IN` → `LOGGING IN...` → `LOGGED IN` | Focus a field, then click `Log In` |
| 02 | **Glass + Aurora** | `components/logins/GlassAuroraLogin.tsx` | `SIGN IN` → `SIGNING IN...` → `SIGNED IN` | Focus a field, then click `Sign In` |
| 03 | **Magic Link** | `components/logins/MagicLinkLogin.tsx` | `ENTER EMAIL` → `LINK SENT` | Click `Send magic link`; `Back to sign in` resets |
| 04 | **OTP Code** | `components/logins/OtpCodeLogin.tsx` | `ENTER CODE` → `READY TO VERIFY` → `VERIFIED` | Type any 6 digits, then click `Verify` |
| 05 | **Social-First** | `components/logins/SocialFirstLogin.tsx` | `SOCIAL LOGIN` → `CHOOSE ACCOUNT` → `SIGNED IN` | Tap `Continue with Google`, then pick the account |
| 06 | **Passkey** | `components/logins/PasskeyLogin.tsx` | `USE PASSKEY` → `SCANNING...` → `SIGNED IN` | Click `Use passkey`; `Other options` resets |
| 10 | **3D Neumorphic OTP** — *3D padlock morphs into a checkmark* | `components/neumorphic-otp/NeumorphicOtpCard.tsx` (+ `Padlock3D`, `NeumorphicOtpInputs`) | `ENTER CODE` → `READY TO VERIFY` → `VERIFIED` | Type any 6 digits, paste, or click `Replay`; Segment 10 demo route `/demos/neumorphic-otp` auto-types at 0.5s cadence and verifies at ~7s |
| 11 | **Glassy OTP V15** | `components/GlassyOtpV15.tsx` | `ENTER CODE` → `VERIFYING...` → `MERGING...` → `YOU'RE VERIFIED` | `Refill`, `Try wrong`, or type `2468` |

### System Toggles

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 01 | **Airplane Mode** | `components/toggles/AirplaneMode.tsx` | `ONLINE` → `IN FLIGHT` | Toggle the amber thumb |
| 02 | **Wi-Fi Fill** | `components/toggles/WifiFill.tsx` | `SEARCHING` → `CONNECTED` | Tap the Wi-Fi button |

### Tab Bar · Part 2

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 01 | **Floating Pill** | `components/tabbars/FloatingPill.tsx` | `TAP SAVED` → `OUTLINE → FILLED` | Tap the tab items |
| 02 | **Liquid Notch** | `components/tabbars/LiquidNotch.tsx` | `TAP LIKES` → `NOTCH ON LIKES` | Tap across the bar |
| 03 | **Centre Button Menu** | `components/tabbars/CentreButtonMenu.tsx` | `TAP +` → `MENU OPEN` | Tap the raised `+` |
| 04 | **Hide on Scroll** | `components/tabbars/HideOnScroll.tsx` | `SCROLL DOWN` → `BAR HIDDEN` → `SCROLL UP · BACK` | Scroll inside the preview |
| 05 | **Long Press Switch** | `components/tabbars/LongPressSwitch.tsx` | `LONG PRESS` → `PICK ACCOUNT` → `SWITCHED` | Hold the profile avatar |
| 06 | **Badge Catch** | `components/tabbars/BadgeCatch.tsx` | `WAITING...` → `NEW MESSAGE` → `BADGE: 4` | Replay the message orb |

### Canvas / Holiday

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 12 | **Animated Christmas Tree Canvas** — *Bottom-up tree reveal with twinkling lights, red ribbon & snow* | `components/christmas-tree/ChristmasTreeCanvas.tsx` | `GROWING` → `TOPPING` → `WRAPPING` → `SPARKLING` | Click `Replay` or `Pause` / `Play` below the tree; Segment 12 route `/demos/christmas-tree` |

### Seasonal / Celebration

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 33 | **New Year 2027 Celebration** — *Live 2026 → 2027 countdown with mechanical digit flip, click-to-launch canvas fireworks, and shimmering glass celebration card* | `components/new-year-2027/NewYear2027Demo.tsx` | `COUNTDOWN` → `FINAL 5S` → `FLIPPING` → `HAPPY 2027` | Click anywhere in the night sky to launch fireworks at that spot, run `5s demo` or `Launch 2027` to trigger the `6 → 7` flip and chime, toggle `Sound` (muted by default), `Live timer`, or `Replay`; Segment 33 route `/demos/new-year-2027` |

### Seasonal / Greeting

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 34 | **Flores Moradas Greeting Card** — *English-only 4-stage animated bouquet with flower-tracked loader, moonlit growing flowers, blossom transition, and revealable letter card* | `components/flores-moradas/FloresMoradasDemo.tsx` | `LOADING` → `BOUQUET` → `BLOSSOM` → `FOR YOU` | Watch the loader/bouquet/blossom auto-tour, click the mini flower badge or `Open letter` to reveal the `For You` card, click the card/backdrop or `Show bouquet` to shrink it away onto the settled moonlit bouquet, or use `Auto-play`, `Chat intro` (click `For You ❤️.html`), and `Replay`; Segment 34 route `/demos/flores-moradas` |

### Canvas / 3D

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 13 | **3D Spinning Text Heart** — *3D rotating heart built from depth-shaded "I love you" text layers* | `components/text-heart/TextHeartCanvas.tsx` | `TRACING` → `SPINNING` | Customize the floating text input, click `Replay` or `Pause` / `Play`; Segment 13 route `/demos/text-heart` |

### HTML / Forms

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 14 | **HTML inputmode Showcase** — *8 HTML inputmode attributes with live virtual keyboard simulation* | `components/inputmode/HtmlInputmodeDemo.tsx` | `AUTO TOUR` → `MANUAL` (plus `PAUSED` on toggle) | Click any row to take over and type with physical or virtual keys, toggle `Auto-play`, or click `Replay`; Segment 14 route `/demos/html-inputmode` |

### UI / Progress

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 15 | **Storage Usage Bar** — *Tri-zone Safe / Warning / Full bar revealed via a right-anchored mask* | `components/storage-bar/StorageUsageBar.tsx` | `SAFE` → `WARNING` → `FULL` | Scrub the `0–100 GB` slider across the three zones or click `Replay`; Segment 15 route `/demos/storage-bar` |

### CSS / Cursor

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 16 | **CSS Cursors Showcase** — *12 CSS cursor keywords with live target boxes and animated cursor previews* | `components/cursors/CssCursorsDemo.tsx` | `AUTO TOUR` → `MANUAL` (plus `PAUSED` on toggle) | Hover or click any target box to test real OS cursors and pause the tour, toggle `Auto-play`, or click `Replay`; Segment 16 route `/demos/css-cursors` |

### JS / Strings

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 17 | **String Methods Showcase** — *8 JavaScript string methods with live hero substring highlighting and return-value pills* | `components/string-methods/StringMethodsDemo.tsx` | `AUTO TOUR` → `MANUAL` (plus `PAUSED` on toggle) | Click any method row to run it manually, toggle sound pops/chime (muted by default), `Auto-play`, or `Replay`; Segment 17 route `/demos/string-methods` |

### CSS / Animations

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 18 | **CSS Animations Showcase** — *6 CSS @keyframes animations inside a live browser stage with synced code preview* | `components/css-animations/CssAnimationsDemo.tsx` | `AUTO TOUR` → `MANUAL` (plus `PAUSED` on toggle) | Click `pulse`, `bounce`, `shake`, `flip`, `spin`, or `fade` to play one live animation with its exact `@keyframes` block, or use `Replay` / `Auto-play`; Segment 18 route `/demos/css-animations` |

### JS / Dates

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 19 | **JavaScript Date Showcase** — *9 JavaScript Date methods with live Myanmar Time (UTC+06:30) highlighting and return-value pills* | `components/js-date/JsDateDemo.tsx` | `AUTO TOUR` → `MANUAL` (plus `PAUSED` on toggle) | Live ticking current time in Myanmar Time (`Asia/Yangon`, MMT `UTC+06:30`) on any visitor OS timezone; click any method row to run it manually, toggle sound pops/chime (muted by default), `Auto-play`, or `Replay`; Segment 19 route `/demos/js-date` |

### CSS / Effects

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 20 | **CSS Shadows Showcase** — *8 CSS shadow techniques comparing box-shadow, filter: drop-shadow, and text-shadow* | `components/css-shadows/CssShadowsDemo.tsx` | `AUTO TOUR` → `MANUAL` (plus `PAUSED` on toggle) | Click `box vs drop`, `offset`, `blur`, `spread`, `inset`, `text-shadow`, `layers`, or `glow` to apply its exact CSS shadow with a left-to-right `#6D5EF3` fill sweep and synced syntax-highlighted CSS, or use `Replay` / `Auto-play`; Segment 20 route `/demos/css-shadows` |

### HTML / Tables

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 21 | **HTML Tables Showcase** — *7 semantic HTML table steps turning a weekly schedule into an annotated, accessible grid* | `components/html-tables/HtmlTablesDemo.tsx` | `AUTO TOUR` → `MANUAL` (plus `PAUSED` on toggle) | Click any of the 7 steps or `Summary` in the step strip to inspect real `<table>`, `<caption>`, `<thead>`, `<th>`, `<tbody>`, `colspan`, `rowspan`, and `<tfoot>` markup, toggle `Play` / `Pause`, or click `Replay`; Segment 21 route `/demos/html-tables` |

### CSS / Backgrounds

| ID | Design | Component | Live status flow | Try it |
|---:|---|---|---|---|
| 22 | **CSS Gradients Showcase** — *8 CSS gradient techniques with live swatch buttons, progress-filled selector, and synced code preview* | `components/css-gradients/CssGradientsDemo.tsx` | `AUTO TOUR` → `MANUAL` (plus `PAUSED` on toggle) | Click `linear`, `angle + stops`, `radial`, `conic`, `hard stops`, `stripes`, `checkerboard`, or `gradient text` to apply its exact CSS with a left-to-right `#605dff` fill sweep and synced `.hero` code card, or use `Auto-play` / `Replay`; Segment 22 route `/demos/css-gradients` |

## 🌟 Features

- **Live previews** — tap, long-press, scroll, hover, and type directly inside each card.
- **Code Space** — IDE-style modal with file explorer, tabs, line numbers, syntax highlighting, and `ESC` to close.
- **One-click copy** — per-card copy, modal copy, and **Copy all sources** bundle with toast feedback.
- **Day / Night / System theme** — CSS-variable tokens persisted in `localStorage` (`motion-lab-theme`) with a pre-hydration boot script to prevent theme flash.
- **Installable PWA with offline shell** — web app manifest (`app/manifest.ts`) with `any` + `maskable` PNG icons, Apple touch icon and standalone meta tags, and a service worker (`public/sw.js`, production-only) with network-first pages and cache-first immutable assets. The top-nav **Install** button triggers the native install prompt (`beforeinstallprompt`), shows a custom **Installed** badge once installed (`appinstalled` / standalone display mode), and opens step-by-step instructions for iOS Safari (**Share → Add to Home Screen**) or desktop browsers when a native prompt isn't pending. Includes an `/offline` fallback screen and home-screen shortcuts.
- **Animated gradient backdrop** — drifting aurora blobs (Framer Motion + CSS keyframes) with `prefers-reduced-motion` support.
- **Responsive by default** — mobile-first layout for phones, tablets, laptops, and ultra-wide displays.
- **Category icons & filters** — every collection and filter chip has its own icon; jump straight to Buttons, Auth, System Toggles, Tab Bars, Canvas / Holiday, Seasonal / Celebration, Seasonal / Greeting, Canvas / 3D, HTML / Forms, UI / Progress, CSS / Cursor, JS / Strings, CSS / Animations, JS / Dates, CSS / Effects, HTML / Tables, or CSS / Backgrounds.
- **Centered icon footer** — centered brand badge, icon contact chips (GitHub, email, click-to-call phone, region), icon quick links (repo, issues, browse, back-to-top), and tech-stack badges.
- **Static-first performance** — prerendered with Next.js App Router (Turbopack); zero client-side source fetching.

## 🚀 Getting started

### Prerequisites

- Node.js 20.9+ (required by Next.js 16; Node 22 LTS recommended)
- npm

### Install & run

```bash
git clone https://github.com/AungPyaeSoneUCS/Demo_TypeScript.git
cd Demo_TypeScript

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run typecheck   # or `npm run lint` (both run `tsc --noEmit`)
npm run build
npm start
```

## 🗂 Project structure

```text
DemoDesign/
├── app/                          # Next.js App Router (server-first)
│   ├── demos/
│   │   ├── neumorphic-otp/           # Segment 10 route (auto-demo playback + manual override)
│   │   │   └── page.tsx
│   │   ├── christmas-tree/           # Segment 12 route (full-viewport canvas)
│   │   │   └── page.tsx
│   │   ├── text-heart/               # Segment 13 route (pure black full-viewport canvas)
│   │   │   └── page.tsx
│   │   ├── html-inputmode/           # Segment 14 route (HTML inputmode showcase)
│   │   │   └── page.tsx
│   │   ├── storage-bar/              # Segment 15 route (Storage Usage Bar)
│   │   │   └── page.tsx
│   │   ├── css-cursors/              # Segment 16 route (CSS Cursors Showcase)
│   │   │   └── page.tsx
│   │   ├── string-methods/           # Segment 17 route (String Methods Showcase)
│   │   │   └── page.tsx
│   │   ├── css-animations/           # Segment 18 route (CSS Animations Showcase)
│   │   │   └── page.tsx
│   │   ├── js-date/                  # Segment 19 route (JavaScript Date Showcase)
│   │   │   └── page.tsx
│   │   ├── css-shadows/              # Segment 20 route (CSS Shadows Showcase)
│   │   │   └── page.tsx
│   │   ├── html-tables/              # Segment 21 route (HTML Tables Showcase)
│   │   │   └── page.tsx
│   │   ├── css-gradients/            # Segment 22 route (CSS Gradients Showcase)
│   │   │   └── page.tsx
│   │   ├── new-year-2027/            # Segment 33 route (New Year 2027 Celebration)
│   │   │   └── page.tsx
│   │   └── flores-moradas/            # Segment 34 route (Flores Moradas Greeting Card)
│   │       └── page.tsx
│   ├── neumorphic-otp/
│   │   └── page.tsx              # Redirects to /demos/neumorphic-otp
│   ├── offline/                    # Offline fallback page served by the service worker
│   │   └── page.tsx
│   ├── globals.css               # Theme tokens (day/night), aurora animation, utilities
│   ├── icon.svg                  # App icon
│   ├── apple-icon.png            # Apple touch icon (180x180)
│   ├── manifest.ts               # Web App Manifest (/manifest.webmanifest, icons, shortcuts)
│   ├── layout.tsx                # Root layout, metadata, theme boot script, ThemeProvider + PwaProvider
│   └── page.tsx                  # Loads real component source from disk, defines SPECS
│
├── components/
│   ├── showcase/                 # The “lab” around the designs
│   │   ├── CodeBlock.tsx         # Line-numbered syntax-highlighted code viewer
│   │   ├── GradientBackdrop.tsx  # Animated aurora gradient background
│   │   ├── ShowcaseGallery.tsx   # Cards, filters, status pills, copy actions, Code Space
│   │   ├── ThemeProvider.tsx     # Day/night/system theme context + persistence
│   │   └── TypingEffect.tsx      # Hero typing / deleting animation
│   │
│   ├── buttons/                  # Interactive button spec components (01–06)
│   │   ├── PressButton.tsx       # 01 — sinks in on press, springs back on release
│   │   ├── RippleButton.tsx      # 02 — pointer-positioned expanding water wave
│   │   ├── MagneticButton.tsx    # 03 — pointer-tracked magnetic spring pull
│   │   ├── LoadDoneButton.tsx    # 04 — submit collapses into spinner, then emerald check
│   │   ├── GlowButton.tsx        # 05 — rotating conic-gradient edge light
│   │   └── MorphButton.tsx       # 06 — pill label folds into a circular + icon
│   │
│   ├── tabbars/                  # Interactive tab bar spec components (01–06)
│   │   ├── FloatingPill.tsx      # 01 — pill indicator, outline → filled icons
│   │   ├── LiquidNotch.tsx       # 02 — concave liquid notch follows active tab
│   │   ├── CentreButtonMenu.tsx  # 03 — center + expands into radial menu
│   │   ├── HideOnScroll.tsx      # 04 — hides on scroll down, springs back up
│   │   ├── LongPressSwitch.tsx   # 05 — long-press opens account switcher
│   │   └── BadgeCatch.tsx        # 06 — notification orb arcs into badge
│   │
│   ├── toggles/                  # Interactive system toggle spec components (01–02)
│   │   ├── AirplaneMode.tsx      # 01 — spring thumb + plane rotation
│   │   └── WifiFill.tsx          # 02 — staged Wi-Fi arc illumination
│   │
│   ├── logins/                   # Login & passwordless spec components
│   │   ├── ClassicLogin.tsx      # 01 — floating labels + spinner-to-check submit
│   │   ├── GlassAuroraLogin.tsx  # 02 — frosted inputs over drifting aurora blobs
│   │   ├── MagicLinkLogin.tsx    # 03 — floating-label email → self-drawing envelope
│   │   ├── OtpCodeLogin.tsx      # 04 — 6 auto-advancing SMS boxes + countdown
│   │   ├── SocialFirstLogin.tsx  # 05 — social buttons + spring-up account sheet
│   │   └── PasskeyLogin.tsx      # 06 — Face ID scan pulse → emerald verified state
│   │
│   ├── GlassyOtpV15.tsx          # 11 — glassmorphic OTP morph → cross-link → success (V15 motion)
│   │
│   ├── neumorphic-otp/           # 10 — 3D Neumorphic OTP (3D padlock morphs into a checkmark)
│   │   ├── NeumorphicOtpCard.tsx # Card, state machine, auto-demo, canvas & auto-fit
│   │   ├── Padlock3D.tsx         # 3D ceramic padlock → emerald checkmark medallion
│   │   └── NeumorphicOtpInputs.tsx # 6 inset/extruded OTP boxes with auto-advance & paste
│   │
│   ├── christmas-tree/           # 12 — Animated Christmas Tree Canvas
│   │   └── ChristmasTreeCanvas.tsx # HTML5 canvas: stars, snow, tree reveal, bow & ribbon
│   │
│   ├── text-heart/               # 13 — 3D Spinning Text Heart
│   │   └── TextHeartCanvas.tsx   # DPR canvas: extruded "I love you" heart contour, perspective & shading
│   ├── inputmode/                # 14 — HTML inputmode Showcase
│   │   └── HtmlInputmodeDemo.tsx # 8 real inputMode fields, auto-tour typing, and simulated virtual keyboards
│   ├── storage-bar/              # 15 — Storage Usage Bar
│   │   └── StorageUsageBar.tsx   # Tri-zone hard-stop gradient track with right-anchored #EEEEEE mask reveal
│   ├── cursors/                  # 16 — CSS Cursors Showcase
│   │   └── CssCursorsDemo.tsx    # 12 real CSS cursor rows, custom SVG badges, and spring pointer auto-tour
│   ├── string-methods/           # 17 — String Methods Showcase
│   │   └── StringMethodsDemo.tsx # 8 real string methods, hero index highlights, and connector pulse tour
│   ├── css-animations/           # 18 — CSS Animations Showcase
│   │   └── CssAnimationsDemo.tsx # 6 real CSS @keyframes presets, browser stage, and synced code panel
│   ├── js-date/                  # 19 — JavaScript Date Showcase
│   │   └── JsDateDemo.tsx        # 9 Date getters/ISO/locale rows, live MMT (UTC+06:30) hero tour
│   ├── css-shadows/              # 20 — CSS Shadows Showcase
│   │   └── CssShadowsDemo.tsx    # 8 shadow presets (box/drop, offset, blur, spread, inset, text, layers, glow), browser stage & CSS card
│   ├── html-tables/              # 21 — HTML Tables Showcase
│   │   └── HtmlTablesDemo.tsx    # 7 semantic table steps (caption, th, tbody, colspan, rowspan, tfoot) + summary beat on a live schedule grid
│   ├── css-gradients/            # 22 — CSS Gradients Showcase
│   │   └── CssGradientsDemo.tsx  # 8 gradient presets with live swatch buttons, fill-sweep selector, hero stage & synced CSS card
│   ├── new-year-2027/            # 33 — New Year 2027 Celebration
│   │   └── NewYear2027Demo.tsx   # Live countdown, 3D 6→7 flip, DPR canvas fireworks & confetti, frosted controls & Web Audio chime
│   ├── flores-moradas/           # 34 — Flores Moradas Greeting Card (English-only)
│   │   └── FloresMoradasDemo.tsx # Flower-tracked loader, attached moonlit SVG bouquet growth, blossom wipe, For You card & single-row control dock
│   └── pwa/                      # Progressive Web App install UX
│       ├── PwaProvider.tsx       # SW registration, beforeinstallprompt/appinstalled state, instructions sheet
│       └── PwaInstallButton.tsx  # Nav Install button, native prompt trigger, and Installed badge
│
├── data/
│   └── demos.ts                  # Standalone /demos/* route registry (slug, index, subtitle, status)
│
├── assets/
│   └── header.svg                # Animated README header (gradient + typing effect)
│
├── lib/
│   └── demoIdentity.ts           # Reusable demo identity constants
│
├── public/
│   ├── favicon.ico               # Favicon
│   ├── sw.js                     # Service worker (app shell precache + offline runtime caching)
│   └── icons/                    # PWA icons (192/512 any, 192/512 maskable)
│
├── AGENTS.md                     # Next.js agent guidance
├── LICENSE                       # MIT license (owned by AungPyaeSoneUCS)
├── next.config.ts                # Next.js config (Tailwind Turbopack, /sw.js scope & cache headers)
├── package.json
└── tsconfig.json
```

## 🧠 How it works (explanation)

1. **Specs → components.** Each `SPECS` entry in `app/page.tsx` describes visual/motion behavior; the matching standalone `.tsx` file implements it. Design status flows and summaries live directly in `SPECS` and component source.
2. **Real source, no duplication.** `app/page.tsx` (Server Component) reads the actual files with `fs.readFileSync` and passes the raw source into the gallery.
3. **Live status.** Components report state through `onStatusChange?.(status)`, so each card's pill always reflects the real interaction.
4. **Code Space & copy.** `CodeBlock` renders the exact source passed from the server; clipboard copy includes a textarea fallback.
5. **Theme system.** CSS variables in `app/globals.css` define day/night tokens; `ThemeProvider` persists the choice and toggles `data-theme`, while an inline boot script applies it before paint.

## ➕ Add a new spec

1. Create a standalone component under `components/` (imports only `react`, `framer-motion`, `lucide-react`; accept `onStatusChange?: (status: string) => void`).
2. Add an entry to `SPECS` in `app/page.tsx` (`id`, `badge`, `slug`, `title`, `category`, `statusFlow`, `initialStatus`, `filePath`, `summary`).
3. Register the component in `COMPONENTS` and add a category entry (including its `Icon`) in `CATEGORY_META` inside `components/showcase/ShowcaseGallery.tsx`.
4. Add any new status tones to `statusClasses` in the same file, update the designs table above, and run `npm run typecheck && npm run build`.

## 👤 Owner / Author

<div align="center">

**AungPyaeSoneUCS**  
[@AungPyaeSoneUCS](https://github.com/AungPyaeSoneUCS) · [aungpyaesone@ucsy.edu.mm](mailto:aungpyaesone@ucsy.edu.mm)  
[`09674000113`](tel:+959674000113) · Myanmar Region

Repository: [AungPyaeSoneUCS/Demo_TypeScript](https://github.com/AungPyaeSoneUCS/Demo_TypeScript)

</div>

> [!NOTE]
> Demo identity used across the showcase (messages / OTP / login flows) and reusable for new projects via `lib/demoIdentity.ts`:
> **AungPyaeSoneUCS** · **aungpyaesone@ucsy.edu.mm** · **09674000113** (Myanmar Region).

## 📄 License

Licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

**Copyright © 2026 AungPyaeSoneUCS.**  
Owned and maintained by **AungPyaeSoneUCS** ([@AungPyaeSoneUCS](https://github.com/AungPyaeSoneUCS)).
