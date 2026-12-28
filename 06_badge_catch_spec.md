# 06 — Badge Catch

**Category:** `TAB BAR • PART 2`  
**Status Flow:** `WAITING...` → `NEW MESSAGE` → `BADGE: 4`

## 1. Visual Design
- **Mini App Preview:** Vibrant blue-to-cyan-to-purple gradient backdrop with soft glowing orbs.
- **Floating Glass Dock:** Frosted glass pill (`bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl`) containing 4 colorful rounded-square app icons:
  - Home (Blue `#3B82F6`)
  - Chat (Emerald `#22C55E`) with a red circular notification badge (`#EF4444`) starting at `3`
  - Folder (Amber `#F59E0B`)
  - Menu (Cyan `#06B6D4`)
- **Incoming Banner:** Frosted white notification pill at the top reading `AungPyaeSoneUCS` — `"OTP verified. Ship it!"`.

## 2. Interaction & Motion
- **Message Arrival:** The notification banner slides down from the top (`NEW MESSAGE`).
- **Badge Catch Sequence:** A small red notification orb detaches from the banner and arcs downward directly into the Chat icon's red badge.
- **Catch Bounce:** On impact, the Chat icon and its red badge squash-and-stretch (`scale: [1, 1.35, 0.9, 1.05, 1]`) as the counter flips from `3` to `4` (`BADGE: 4`).

## 3. Next.js Prompt
> Create `components/tabbars/BadgeCatch.tsx` using Framer Motion and `lucide-react`. Build a vibrant gradient mini-screen with a frosted-glass floating dock containing 4 colorful app icons (Blue Home, Green Chat with a red `3` badge, Orange Folder, Cyan Menu). Triggering a new message slides a `AungPyaeSoneUCS: "OTP verified. Ship it!"` banner in at the top, launches a small red orb down into the Chat icon's badge, and plays a bouncy spring catch animation as the badge number increments to `4`. Demo identity: AungPyaeSoneUCS (aungpyaesone@ucsy.edu.mm, 09674000113, Myanmar Region).