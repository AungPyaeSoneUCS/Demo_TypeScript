# 02 — Liquid Notch

**Category:** `TAB BAR • PART 2`  
**Status Flow:** `TAP LIKES` → `NOTCH ON LIKES`

## 1. Visual Design
- **Mini App Preview:** Clean light canvas (`#F1F5F9`) with subtle card placeholders.
- **Tab Bar:** Full-width white bottom bar (`#FFFFFF`) featuring a smooth, curved SVG concave notch cut out of its top edge.
- **Active Bubble:** A `40px` emerald-green (`#10B981`) circular button housing the active white icon, nestled directly inside the concave notch.
- **Icons (4):** Home, Search, Heart (Likes), Profile.

## 2. Interaction & Motion
- **Notch Glide:** Animate the SVG path's horizontal center (`x`) smoothly to the tapped tab's position using Framer Motion spring physics (`stiffness: 380, damping: 30`).
- **Bubble Lift:** As the notch slides, the emerald circle glides horizontally while the icon inside crossfades and pops (`scale: 0.8 -> 1`).

## 3. Next.js Prompt
> Create `components/tabbars/LiquidNotch.tsx` using Framer Motion and `lucide-react`. Build a white bottom tab bar with a custom SVG top edge that forms a smooth concave liquid cutout around the active tab. Place a floating emerald-green (`#10B981`) circular badge with a white icon inside the cutout. Clicking Home, Search, Heart, or User smoothly glides both the SVG notch and the green circle to the selected tab with spring physics, updating the status label to `NOTCH ON LIKES` when Heart is active.