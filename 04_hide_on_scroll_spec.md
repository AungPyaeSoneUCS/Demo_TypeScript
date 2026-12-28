# 04 — Hide on Scroll

**Category:** `TAB BAR • PART 2`  
**Status Flow:** `SCROLL DOWN` → `BAR HIDDEN` → `SCROLL UP · BACK`

## 1. Visual Design
- **Mini App Preview:** Scrollable light feed (`#F1F5F9`) containing stacked skeleton cards.
- **Tab Bar:** Standard white bottom bar (`#FFFFFF`, `border-t border-slate-200`) with 4 labeled tabs: `Home` (active red `#EF4444`), `Search`, `Reels`, `Profile`.

## 2. Interaction & Motion
- **Scroll Direction Detection:** Track scroll delta (`scrollTop`) inside the mini-screen container (plus support an interactive drag/scroll gesture).
- **Hide Animation:** When scrolling down past a small threshold, translate the tab bar cleanly off the bottom edge (`y: "100%"`, `opacity: 0`, `duration: 0.25`, ease-in) and update status to `BAR HIDDEN`.
- **Reveal Animation:** On any upward scroll, spring the tab bar back into place (`y: "0%"`, `opacity: 1`, `stiffness: 450, damping: 32`) and update status to `SCROLL UP · BACK`.

## 3. Next.js Prompt
> Create `components/tabbars/HideOnScroll.tsx` using Framer Motion and `lucide-react`. Build a scrollable mini-app feed with skeleton cards and a white labeled bottom tab bar (`Home` in red `#EF4444`, `Search`, `Reels`, `Profile`). Detect scroll direction: scrolling down smoothly slides the tab bar off the bottom edge (`BAR HIDDEN`), and scrolling back up springs it immediately back into view (`SCROLL UP · BACK`).