# Motion Lab — Interactive Design Showcase

**Made by [@AungPyaeSoneUCS](https://github.com/AungPyaeSoneUCS)** · [AungPyaeSoneUCS](mailto:aungpyaesone@ucsy.edu.mm)

Repository: [github.com/AungPyaeSoneUCS/Demo_TypeScript](https://github.com/AungPyaeSoneUCS/Demo_TypeScript)

An interactive Next.js showcase built from the local design spec files. Preview every design live, inspect the exact component source in the built-in **Code Space**, and copy it with one click.

## Included designs

**01 / SYSTEM**
- `components/toggles/AirplaneMode.tsx` — `ONLINE` → `IN FLIGHT`
- `components/toggles/WifiFill.tsx` — `SEARCHING` → `CONNECTED`

**TAB BAR • PART 2**
- `components/tabbars/FloatingPill.tsx` — `TAP SAVED` → `OUTLINE → FILLED`
- `components/tabbars/LiquidNotch.tsx` — `TAP LIKES` → `NOTCH ON LIKES`
- `components/tabbars/CentreButtonMenu.tsx` — `TAP +` → `MENU OPEN`
- `components/tabbars/HideOnScroll.tsx` — `SCROLL DOWN` → `BAR HIDDEN` → `SCROLL UP · BACK`
- `components/tabbars/LongPressSwitch.tsx` — `LONG PRESS` → `PICK ACCOUNT` → `SWITCHED`
- `components/tabbars/BadgeCatch.tsx` — `WAITING...` → `NEW MESSAGE` → `BADGE: 4`

## Features
- Responsive layout for mobile, tablet, desktop, and large displays
- Day / night / system theme switcher (persisted locally)
- Animated gradient aurora background with reduced-motion support
- Category filters, live status labels, and IDE-style Code Space with syntax highlighting
- **Copy Source** per card, **Copy all sources**, and clipboard confirmation toast

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm start       # serve production build
```

## Stack
Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · lucide-react
