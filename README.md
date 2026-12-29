<div align="center">

<img src="./assets/header.svg" alt="Motion Lab — Interactive Design Showcase by AungPyaeSoneUCS" width="100%" />

<br />

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.x-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-15-111111?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge)](./LICENSE)

<br />

**Live interactive design specs. Real motion. Real source code. One click to copy.**

[Explore](#-included-designs) · [Features](#-features) · [Run locally](#-getting-started) · [Project structure](#-project-structure) · [Author](#-owner--author)

</div>

---

## ✨ About

**Motion Lab** is a modern, responsive Next.js showcase built from local design spec files. Every card renders a **real interactive component** (not a video/GIF), shows its **live status flow**, and lets you open a built-in **Code Space** to inspect the exact source — then copy it in one click.

> Designed and owned by **[@AungPyaeSoneUCS](https://github.com/AungPyaeSoneUCS)**.

## 🎬 Typing effect

The app hero includes a live typing animation:

```text
> feel the motion.
> inspect the source.
> copy in one click.
> ship with confidence.
```

Implementation: `components/showcase/TypingEffect.tsx` (client component, type/delete loop, respects `prefers-reduced-motion`).

## 🧩 Included designs

| ID | Design | Component | Live status flow |
|---:|---|---|---|
| 02 | **Ripple** | `components/buttons/RippleButton.tsx` | `GET STARTED` → `RIPPLING` |
| 03 | **Magnetic** | `components/buttons/MagneticButton.tsx` | `HOVER ME` → `TRACKING CURSOR` |
| 04 | **Load → Done** | `components/buttons/LoadDoneButton.tsx` | `SUBMIT` → `LOADING` → `DONE` |
| 05 | **Glow** | `components/buttons/GlowButton.tsx` | `GLOWING` → `DIMMED` |
| 06 | **Morph** | `components/buttons/MorphButton.tsx` | `ADD ITEM` → `MORPHED` |
| 15 | **Glassy OTP V15** | `components/GlassyOtpV15.tsx` | `ENTER CODE` → `VERIFYING` → `VERIFIED` → `YOU'RE VERIFIED` |
| 01 | **Airplane Mode** | `components/toggles/AirplaneMode.tsx` | `ONLINE` → `IN FLIGHT` |
| 02 | **Wi-Fi Fill** | `components/toggles/WifiFill.tsx` | `SEARCHING` → `CONNECTED` |
| 01 | **Floating Pill** | `components/tabbars/FloatingPill.tsx` | `TAP SAVED` → `OUTLINE → FILLED` |
| 02 | **Liquid Notch** | `components/tabbars/LiquidNotch.tsx` | `TAP LIKES` → `NOTCH ON LIKES` |
| 03 | **Centre Button Menu** | `components/tabbars/CentreButtonMenu.tsx` | `TAP +` → `MENU OPEN` |
| 04 | **Hide on Scroll** | `components/tabbars/HideOnScroll.tsx` | `SCROLL DOWN` → `BAR HIDDEN` → `SCROLL UP · BACK` |
| 05 | **Long Press Switch** | `components/tabbars/LongPressSwitch.tsx` | `LONG PRESS` → `PICK ACCOUNT` → `SWITCHED` |
| 06 | **Badge Catch** | `components/tabbars/BadgeCatch.tsx` | `WAITING...` → `NEW MESSAGE` → `BADGE: 4` |

Each component is **standalone** (imports only `react`, `framer-motion`, and `lucide-react`) so you can copy the source and drop it into another project.

## 🌟 Features

- **Live previews** — interact with every design directly in the card (tap, long-press, scroll).
- **Code Space** — IDE-style modal with file explorer, tabs, line numbers, syntax highlighting, and ESC to close.
- **Copy source** — per-card copy, modal copy, and **Copy all sources** bundle, with toast feedback.
- **Day / Night / System theme** — token-based theming, persisted in `localStorage`, with a pre-hydration boot script to avoid theme flash.
- **Animated gradient backdrop** — drifting aurora blobs (Framer Motion + CSS keyframes) with `prefers-reduced-motion` support.
- **Responsive** — mobile-first layout for phones, tablets, laptops, and large displays.
- **Modern stack** — Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Framer Motion, lucide-react.

## 🚀 Getting started

### Prerequisites
- Node.js 18+ (recommended: latest LTS)
- npm

### Install & run

```bash
# clone
git clone https://github.com/AungPyaeSoneUCS/Demo_TypeScript.git
cd Demo_TypeScript

# install
npm install

# start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production

```bash
npm run build
npm start
```

## 🗂 Project structure

```text
DemoDesign/
├── app/                          # Next.js App Router (server-first)
│   ├── globals.css               # Theme tokens (day/night), aurora animation, utilities
│   ├── icon.svg                  # App icon
│   ├── layout.tsx                # Root layout, metadata, theme boot script, ThemeProvider
│   └── page.tsx                  # Loads real component source from disk and passes to gallery
│
├── components/
│   ├── showcase/                 # Showcase UI (the “lab” around the designs)
│   │   ├── CodeBlock.tsx         # Line-numbered syntax-highlighted code viewer
│   │   ├── GradientBackdrop.tsx   # Animated aurora gradient background (motion)
│   │   ├── ShowcaseGallery.tsx   # Cards, filters, status pills, copy actions, Code Space modal
│   │   ├── ThemeProvider.tsx     # Day/night/system theme context + persistence
│   │   └── TypingEffect.tsx      # Hero typing / deleting animation
│   │
│   ├── buttons/                  # Interactive button spec components
│   │   ├── RippleButton.tsx      # 02 — pointer-positioned expanding water wave
│   │   ├── MagneticButton.tsx    # 03 — pointer-tracked magnetic spring pull
│   │   ├── LoadDoneButton.tsx    # 04 — submit collapses into spinner, then emerald check
│   │   ├── GlowButton.tsx        # 05 — rotating conic-gradient light runs around the edge
│   │   └── MorphButton.tsx       # 06 — pill label folds into a circular + icon
│   │
│   ├── tabbars/                  # Interactive tab bar spec components
│   │   ├── BadgeCatch.tsx        # 06 — notification orb arcs into badge
│   │   ├── CentreButtonMenu.tsx  # 03 — center + expands into radial menu
│   │   ├── FloatingPill.tsx      # 01 — pill indicator, outline → filled icons
│   │   ├── HideOnScroll.tsx      # 04 — bar hides on scroll down, springs back up
│   │   ├── LiquidNotch.tsx       # 02 — concave liquid notch follows active tab
│   │   └── LongPressSwitch.tsx   # 05 — long-press opens account switcher
│   │
│   └── toggles/                  # Interactive system toggle spec components
│       ├── AirplaneMode.tsx      # 01 — spring thumb + plane rotation (ONLINE/IN FLIGHT)
│       └── WifiFill.tsx          # 02 — staged Wi-Fi arc illumination (SEARCHING/CONNECTED)
│
├── assets/
│   └── header.svg                # Animated README header (gradient + typing effect)
│
├── public/
│   └── favicon.ico               # Favicon
│
├── 01_floating_pill_spec.md      # Design spec / prompt (source of truth)
├── 02_liquid_notch_spec.md
├── 03_centre_button_menu_spec.md
├── 04_hide_on_scroll_spec.md
├── 05_long_press_switch_spec.md
├── 06_badge_catch_spec.md
├── LICENSE                       # MIT license (owned by AungPyaeSoneUCS)
├── next.config.ts                # Next.js config (Tailwind Turbopack)
├── package.json
└── tsconfig.json
```

## 🧠 How it works (explanation)

1. **Specs → components.** Each `*_spec.md` describes a visual/motion behavior; the matching component in `components/toggles/` or `components/tabbars/` implements it.
2. **Real source, no duplication.** `app/page.tsx` (Server Component) reads the actual `.tsx` files from disk (`fs.readFileSync`) and passes the raw source to the gallery.
3. **Live status.** Each preview component reports its state upward via `onStatusChange`, so the card status pill always reflects the real interaction.
4. **Code Space & copy.** The gallery renders the passed-in source in `CodeBlock` and copies it to the clipboard (with a fallback) — what you see is exactly what you copy.
5. **Theme system.** CSS variables in `app/globals.css` define day/night tokens; `ThemeProvider` persists the choice and toggles `data-theme`, while a tiny inline boot script applies the theme before paint.

## 🛠 Tech stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS 4, CSS variables (day/night tokens) |
| Motion | Framer Motion |
| Icons | lucide-react |

## 👤 Owner / Author

<div align="center">

**AungPyaeSoneUCS**  
[@AungPyaeSoneUCS](https://github.com/AungPyaeSoneUCS) · [aungpyaesone@ucsy.edu.mm](mailto:aungpyaesone@ucsy.edu.mm)  
`09674000113` · Myanmar Region

Repository: [AungPyaeSoneUCS/Demo_TypeScript](https://github.com/AungPyaeSoneUCS/Demo_TypeScript)

</div>

> Demo identity used across the showcase (messages / OTP / login flows): **AungPyaeSoneUCS** · **aungpyaesone@ucsy.edu.mm** · **09674000113** (Myanmar Region)

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

**Copyright © 2026 AungPyaeSoneUCS.**  
Owned and maintained by **AungPyaeSoneUCS** ([@AungPyaeSoneUCS](https://github.com/AungPyaeSoneUCS)).
