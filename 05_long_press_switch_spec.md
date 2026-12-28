# 05 — Long-Press Switch

**Category:** `TAB BAR • PART 2`  
**Status Flow:** `LONG PRESS` → `PICK ACCOUNT` → `SWITCHED`

## 1. Visual Design
- **Mini App Preview:** Dark mode canvas (`#14161B`) with subtle dark skeleton blocks.
- **Tab Bar:** Sleek dark bottom bar (`#1E2128`) with Home, Search, Heart, and a circular Profile avatar on the right (highlighted with a purple ring `#8B5CF6`).
- **Account Popover:** Compact dark floating menu (`#222630`, `rounded-xl`, `border-white/10`) anchored above the profile tab listing:
  - `AungPyaeSoneUCS` (purple `A` avatar, aungpyaesone@ucsy.edu.mm)
  - `Demo Workspace` (blue `D` avatar)
  - `+ Add account`
- **Confirmation Toast:** Dark pill toast dropping from the top reading `Switched to Demo Workspace`.

## 2. Interaction & Motion
- **Long-Press Trigger:** Holding pointer down on the Profile avatar for `350ms` (with a subtle scale-down ring pulse) pops open the account menu (`scale: 0.9 -> 1`, `y: 8 -> 0`, `originY: 1`).
- **Switch Feedback:** Selecting `Demo Workspace` closes the popover, swaps the tab bar avatar to the blue `D` badge, and animates the confirmation toast in from the top (`y: -30 -> 8`).

## 3. Next.js Prompt
> Create `components/tabbars/LongPressSwitch.tsx` using Framer Motion and `lucide-react`. Build a dark-mode mini-screen with a dark bottom tab bar (Home, Search, Heart, and a ringed Profile avatar). Pressing and holding the Profile avatar for 350ms opens a floating account-switcher popover (`AungPyaeSoneUCS`, `Demo Workspace`, `+ Add account`). Selecting `Demo Workspace` updates the avatar to a blue `D` badge, drops a top toast reading `Switched to Demo Workspace`, and updates the status label from `LONG PRESS` → `PICK ACCOUNT` → `SWITCHED`. Demo identity: AungPyaeSoneUCS (aungpyaesone@ucsy.edu.mm, 09674000113, Myanmar Region).
