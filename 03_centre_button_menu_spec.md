# 03 — Centre Button Menu

**Category:** `TAB BAR • PART 2`  
**Status Flow:** `TAP +` → `MENU OPEN`

## 1. Visual Design
- **Mini App Preview:** Light canvas (`#F1F5F9`) that dims slightly (`bg-black/20`) when the menu opens.
- **Tab Bar:** White bottom bar with 4 muted icons split evenly (2 on the left, 2 on the right) and a central elevated circular FAB (`44px`).
- **Center FAB:**
  - Closed: Vibrant purple (`#8B5CF6`) with a white `+` icon.
  - Open: Dark slate (`#1E293B`) with the `+` rotated `45°` into an `×`.
- **Radial Action Items (3):** Fan out in a clean semi-circular arc above the FAB:
  - Left: Orange (`#F97316`) action circle
  - Center-top: Teal (`#14B8A6`) action circle
  - Right: Blue (`#3B82F6`) action circle

## 2. Interaction & Motion
- **Staggered Fan-Out:** Each radial button animates from `(x: 0, y: 0, scale: 0)` to its polar arc coordinates with `0.04s` stagger and bouncy spring physics (`stiffness: 420, damping: 24`).
- **FAB Morph:** Smoothly animate `rotate: 0 -> 45` and background color `#8B5CF6 -> #1E293B`.

## 3. Next.js Prompt
> Create `components/tabbars/CentreButtonMenu.tsx` using Framer Motion and `lucide-react`. Build a white bottom tab bar with 4 icons and a raised purple (`#8B5CF6`) `+` button in the center. Clicking the `+` button dims the mini-screen, rotates the button into a dark `×`, and fans out 3 colorful circular action buttons (orange, teal, blue) in a semi-circular arc above it using staggered spring animations. Update the card status between `TAP +` and `MENU OPEN`.