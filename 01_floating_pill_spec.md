# 01 — Floating Pill

**Category:** `TAB BAR • PART 2`  
**Status Flow:** `TAP SAVED` → `OUTLINE → FILLED`

## 1. Visual Design
- **Card Surface:** Dark matte showcase card (`#14161B`, `rounded-2xl`, `border-white/10`).
- **Mini App Preview:** Light gray canvas (`#F1F5F9`) with subtle skeleton content blocks.
- **Tab Bar:** Detached dark capsule (`#181A20`, `rounded-full`, `shadow-xl`) floating `12px` above the bottom edge.
- **Icons (4):** Home, Search, Bookmark (Saved), Profile.
- **Active Accent:** Warm coral-orange (`#F97316`) for the active icon and subtle bottom indicator dot.

## 2. Interaction & Motion
- **Outline → Filled Transition:** Inactive icons render as crisp `1.75px` muted gray strokes. Tapping a tab swaps the icon to its solid filled variant with a spring pop (`scale: [1, 0.85, 1.12, 1]`).
- **Active Pill Highlight:** Use Framer Motion `layoutId="floatingPillActive"` for a subtle glowing backdrop or bottom dot that glides smoothly between tabs (`stiffness: 500, damping: 35`).

## 3. Next.js Prompt
> Create `components/tabbars/FloatingPill.tsx` using Framer Motion and `lucide-react`. Build a light mini-screen preview containing a floating dark pill tab bar (`#181A20`, `rounded-full`) with 4 icons: Home, Search, Bookmark, and User. When a tab is tapped, animate the icon from outline to solid filled in warm orange (`#F97316`) with a tactile spring bounce and a sliding `layoutId` indicator dot underneath. Update the card status label to `OUTLINE → FILLED`.