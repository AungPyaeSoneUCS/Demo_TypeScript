import fs from "node:fs";
import path from "node:path";
import ShowcaseGallery, {
  type ShowcaseItem,
} from "@/components/showcase/ShowcaseGallery";

type SpecDefinition = {
  id: string;
  badge?: string;
  slug: string;
  title: string;
  category: string;
  statusFlow: string;
  initialStatus: string;
  filePath: string;
  summary: string;
  relatedFiles?: readonly string[];
  standaloneHref?: string;
};

const SPECS: readonly SpecDefinition[] = [
  {
    id: "BTN-01",
    badge: "01",
    slug: "PressButton",
    title: "Press",
    category: "BUTTONS / INTERACTION",
    statusFlow: "CONTINUE → PRESSED",
    initialStatus: "CONTINUE",
    filePath: "components/buttons/PressButton.tsx",
    summary:
      "Royal-blue pill that sinks, darkens, and tightens its shadow on press, then springs back.",
  },
  {
    id: "BTN-02",
    badge: "02",
    slug: "RippleButton",
    title: "Ripple",
    category: "BUTTONS / INTERACTION",
    statusFlow: "GET STARTED → RIPPLING",
    initialStatus: "GET STARTED",
    filePath: "components/buttons/RippleButton.tsx",
    summary:
      "Soft ice-blue pill that spawns a translucent royal-blue wave from the exact pointer position.",
  },
  {
    id: "BTN-03",
    badge: "03",
    slug: "MagneticButton",
    title: "Magnetic",
    category: "BUTTONS / INTERACTION",
    statusFlow: "HOVER ME → TRACKING CURSOR",
    initialStatus: "HOVER ME",
    filePath: "components/buttons/MagneticButton.tsx",
    summary:
      "Matte black pill that leans toward the pointer with spring physics and subtle label parallax.",
  },
  {
    id: "BTN-04",
    badge: "04",
    slug: "LoadDoneButton",
    title: "Load → Done",
    category: "BUTTONS / INTERACTION",
    statusFlow: "SUBMIT → LOADING → DONE",
    initialStatus: "SUBMIT",
    filePath: "components/buttons/LoadDoneButton.tsx",
    summary:
      "Submit pill collapses into a spinning loader, then pops into an emerald checkmark before resetting.",
  },
  {
    id: "BTN-05",
    badge: "05",
    slug: "GlowButton",
    title: "Glow",
    category: "BUTTONS / INTERACTION",
    statusFlow: "GLOWING → DIMMED",
    initialStatus: "GLOWING",
    filePath: "components/buttons/GlowButton.tsx",
    summary:
      "Dark matte pill with a rotating cyan-indigo conic beam and soft ambient halo running around the edge.",
  },
  {
    id: "BTN-06",
    badge: "06",
    slug: "MorphButton",
    title: "Morph",
    category: "BUTTONS / INTERACTION",
    statusFlow: "ADD ITEM → MORPHED",
    initialStatus: "ADD ITEM",
    filePath: "components/buttons/MorphButton.tsx",
    summary:
      "Royal-blue pill labeled Add item that springs into a 44px + icon circle and back.",
  },
  {
    id: "AUTH-01",
    badge: "01",
    slug: "ClassicLogin",
    title: "Classic",
    category: "AUTH / VERIFICATION",
    statusFlow: "LOG IN → LOGGING IN... → LOGGED IN",
    initialStatus: "LOG IN",
    filePath: "components/logins/ClassicLogin.tsx",
    summary:
      "Clean white login with royal-blue floating labels, prefilled AungPyaeSoneUCS identity, and spinner-to-check submit.",
  },
  {
    id: "AUTH-02",
    badge: "02",
    slug: "GlassAuroraLogin",
    title: "Glass + Aurora",
    category: "AUTH / VERIFICATION",
    statusFlow: "SIGN IN → SIGNING IN... → SIGNED IN",
    initialStatus: "SIGN IN",
    filePath: "components/logins/GlassAuroraLogin.tsx",
    summary:
      "Frosted glass sign-in over drifting teal and indigo aurora blobs, collapsing into a glowing circular spinner.",
  },
  {
    id: "AUTH-03",
    badge: "03",
    slug: "MagicLinkLogin",
    title: "Magic Link",
    category: "AUTH / VERIFICATION",
    statusFlow: "ENTER EMAIL → LINK SENT",
    initialStatus: "ENTER EMAIL",
    filePath: "components/logins/MagicLinkLogin.tsx",
    summary:
      "Passwordless email form that glides into a self-drawing blue/indigo envelope confirmation for AungPyaeSoneUCS.",
  },
  {
    id: "AUTH-04",
    badge: "04",
    slug: "OtpCodeLogin",
    title: "OTP Code",
    category: "AUTH / VERIFICATION",
    statusFlow: "ENTER CODE → READY TO VERIFY → VERIFIED",
    initialStatus: "ENTER CODE",
    filePath: "components/logins/OtpCodeLogin.tsx",
    summary:
      "Six rounded-square SMS boxes with auto-advancing focus, spring digit pops, live resend countdown, and an activating Verify button.",
  },
  {
    id: "AUTH-05",
    badge: "05",
    slug: "SocialFirstLogin",
    title: "Social-First",
    category: "AUTH / VERIFICATION",
    statusFlow: "SOCIAL LOGIN → CHOOSE ACCOUNT → SIGNED IN",
    initialStatus: "SOCIAL LOGIN",
    filePath: "components/logins/SocialFirstLogin.tsx",
    summary:
      "Clean white social login with Apple, Google, and email actions plus a spring-up account sheet for AungPyaeSoneUCS.",
  },
  {
    id: "AUTH-06",
    badge: "06",
    slug: "PasskeyLogin",
    title: "Passkey",
    category: "AUTH / VERIFICATION",
    statusFlow: "USE PASSKEY → SCANNING... → SIGNED IN",
    initialStatus: "USE PASSKEY",
    filePath: "components/logins/PasskeyLogin.tsx",
    summary:
      "Dark Face ID passkey screen that pulses, turns emerald, and welcomes back AungPyaeSoneUCS.",
  },
  {
    id: "AUTH-10",
    badge: "10",
    slug: "NeumorphicOtpCard",
    title: "3D Neumorphic OTP",
    category: "AUTH / VERIFICATION",
    statusFlow: "ENTER CODE → READY TO VERIFY → VERIFIED",
    initialStatus: "ENTER CODE",
    filePath: "components/neumorphic-otp/NeumorphicOtpCard.tsx",
    relatedFiles: [
      "components/neumorphic-otp/Padlock3D.tsx",
      "components/neumorphic-otp/NeumorphicOtpInputs.tsx",
      "app/demos/neumorphic-otp/page.tsx",
    ],
    standaloneHref: "/demos/neumorphic-otp",
    summary:
      "3D padlock morphs into a checkmark — soft-UI #EEF2F7 card with inset-to-extruded OTP boxes and an emerald medallion.",
  },
  {
    id: "AUTH-11",
    badge: "11",
    slug: "GlassyOtpV15",
    title: "Glassy OTP V15",
    category: "AUTH / VERIFICATION",
    statusFlow: "ENTER CODE → VERIFYING... → MERGING... → YOU'RE VERIFIED",
    initialStatus: "ENTER CODE",
    filePath: "components/GlassyOtpV15.tsx",
    summary:
      "Glassmorphic 4-digit OTP that morphs into a 2×2 grid, draws a glowing cross-link, merges to a check, and reveals a success screen.",
  },
  {
    id: "CANVAS-12",
    badge: "12",
    slug: "ChristmasTreeCanvas",
    title: "Christmas Tree Canvas",
    category: "CANVAS / HOLIDAY",
    statusFlow: "GROWING → TOPPING → WRAPPING → SPARKLING",
    initialStatus: "GROWING",
    filePath: "components/christmas-tree/ChristmasTreeCanvas.tsx",
    relatedFiles: ["app/demos/christmas-tree/page.tsx"],
    standaloneHref: "/demos/christmas-tree",
    summary:
      "Bottom-up tree reveal with twinkling lights, red ribbon & snow — 90 stars, 140 snowflakes, and a 5-wrap satin garland on HTML5 canvas.",
  },
  {
    id: "SEASONAL-33",
    badge: "33",
    slug: "NewYear2027Demo",
    title: "New Year 2027",
    category: "SEASONAL / CELEBRATION",
    statusFlow: "COUNTDOWN → FINAL 5S → HAPPY 2027",
    initialStatus: "COUNTDOWN",
    filePath: "components/new-year-2027/NewYear2027Demo.tsx",
    relatedFiles: ["app/demos/new-year-2027/page.tsx"],
    standaloneHref: "/demos/new-year-2027",
    summary:
      "Live 2026 → 2027 countdown with mechanical digit flip, click-to-launch canvas fireworks, and shimmering glass celebration card",
  },
  {
    id: "SEASONAL-34",
    badge: "34",
    slug: "FloresMoradasDemo",
    title: "Flores Moradas",
    category: "SEASONAL / GREETING",
    statusFlow: "LOADING → BOUQUET → BLOSSOM → PARA TI",
    initialStatus: "LOADING",
    filePath: "components/flores-moradas/FloresMoradasDemo.tsx",
    relatedFiles: ["app/demos/flores-moradas/page.tsx"],
    standaloneHref: "/demos/flores-moradas",
    summary:
      "4-stage animated bouquet experience with flower-tracked loader, moonlit growing flowers, blossom transition, and revealable letter card.",
  },
  {
    id: "CANVAS-13",
    badge: "13",
    slug: "TextHeartCanvas",
    title: "3D Spinning Text Heart",
    category: "CANVAS / 3D",
    statusFlow: "TRACING → SPINNING",
    initialStatus: "TRACING",
    filePath: "components/text-heart/TextHeartCanvas.tsx",
    relatedFiles: ["app/demos/text-heart/page.tsx"],
    standaloneHref: "/demos/text-heart",
    summary:
      '3D rotating heart built from depth-shaded "I love you" text layers — parametric contour, Z-slice extrusion, and perspective lightness.',
  },
  {
    id: "HTML-14",
    badge: "14",
    slug: "HtmlInputmodeDemo",
    title: "HTML inputmode",
    category: "HTML / FORMS",
    statusFlow: "AUTO TOUR → MANUAL",
    initialStatus: "AUTO TOUR",
    filePath: "components/inputmode/HtmlInputmodeDemo.tsx",
    relatedFiles: ["app/demos/html-inputmode/page.tsx"],
    standaloneHref: "/demos/html-inputmode",
    summary:
      '8 HTML inputmode attributes with live virtual keyboard simulation — text, email, url, tel, numeric, decimal, search, and none.',
  },
  {
    id: "UI-15",
    badge: "15",
    slug: "StorageUsageBar",
    title: "Storage Usage Bar",
    category: "UI / PROGRESS",
    statusFlow: "SAFE → WARNING → FULL",
    initialStatus: "SAFE",
    filePath: "components/storage-bar/StorageUsageBar.tsx",
    relatedFiles: ["app/demos/storage-bar/page.tsx"],
    standaloneHref: "/demos/storage-bar",
    summary:
      "Tri-zone Safe / Warning / Full bar revealed via a right-anchored mask — hard-stop gradient track with scrubbable GB slider and Replay.",
  },
  {
    id: "CSS-16",
    badge: "16",
    slug: "CssCursorsDemo",
    title: "CSS Cursors",
    category: "CSS / CURSOR",
    statusFlow: "AUTO TOUR → MANUAL",
    initialStatus: "AUTO TOUR",
    filePath: "components/cursors/CssCursorsDemo.tsx",
    relatedFiles: ["app/demos/css-cursors/page.tsx"],
    standaloneHref: "/demos/css-cursors",
    summary:
      "12 CSS cursor keywords with live target boxes and animated cursor previews — pointer, text, help, wait, not-allowed, grab, grabbing, move, zoom-in, col-resize, crosshair, and custom SVG sword.",
  },
  {
    id: "STR-17",
    badge: "17",
    slug: "StringMethodsDemo",
    title: "String Methods",
    category: "JS / STRINGS",
    statusFlow: "AUTO TOUR → MANUAL",
    initialStatus: "AUTO TOUR",
    filePath: "components/string-methods/StringMethodsDemo.tsx",
    relatedFiles: ["app/demos/string-methods/page.tsx"],
    standaloneHref: "/demos/string-methods",
    summary:
      "8 JavaScript string methods with live hero substring highlighting and return-value pills — trim, toUpperCase, slice, at, indexOf, includes, replaceAll, and split.",
  },
  {
    id: "CSS-18",
    badge: "18",
    slug: "CssAnimationsDemo",
    title: "CSS Animations",
    category: "CSS / ANIMATIONS",
    statusFlow: "AUTO TOUR → MANUAL",
    initialStatus: "AUTO TOUR",
    filePath: "components/css-animations/CssAnimationsDemo.tsx",
    relatedFiles: ["app/demos/css-animations/page.tsx"],
    standaloneHref: "/demos/css-animations",
    summary:
      "6 CSS @keyframes animations inside a live browser stage with synced code preview — pulse, bounce, shake, flip, spin, and fade.",
  },
  {
    id: "JS-19",
    badge: "19",
    slug: "JsDateDemo",
    title: "JavaScript Date",
    category: "JS / DATES",
    statusFlow: "AUTO TOUR → MANUAL",
    initialStatus: "AUTO TOUR",
    filePath: "components/js-date/JsDateDemo.tsx",
    relatedFiles: ["app/demos/js-date/page.tsx"],
    standaloneHref: "/demos/js-date",
    summary:
      "9 JavaScript Date methods on live current Myanmar Time (UTC+06:30) — getFullYear, getMonth, getDate, getDay, getHours, getMinutes, toISOString, and locale dates.",
  },
  {
    id: "CSS-20",
    badge: "20",
    slug: "CssShadowsDemo",
    title: "CSS Shadows",
    category: "CSS / EFFECTS",
    statusFlow: "AUTO TOUR → MANUAL",
    initialStatus: "AUTO TOUR",
    filePath: "components/css-shadows/CssShadowsDemo.tsx",
    relatedFiles: ["app/demos/css-shadows/page.tsx"],
    standaloneHref: "/demos/css-shadows",
    summary:
      "8 CSS shadow techniques comparing box-shadow, filter: drop-shadow, and text-shadow — offset, blur, spread, inset, text-shadow, layers, and glow.",
  },
  {
    id: "HTML-21",
    badge: "21",
    slug: "HtmlTablesDemo",
    title: "HTML Tables",
    category: "HTML / TABLES",
    statusFlow: "AUTO TOUR → MANUAL",
    initialStatus: "AUTO TOUR",
    filePath: "components/html-tables/HtmlTablesDemo.tsx",
    relatedFiles: ["app/demos/html-tables/page.tsx"],
    standaloneHref: "/demos/html-tables",
    summary:
      "7 semantic HTML table steps turning a weekly schedule into an annotated, accessible grid",
  },
  {
    id: "CSS-22",
    badge: "22",
    slug: "CssGradientsDemo",
    title: "CSS Gradients",
    category: "CSS / BACKGROUNDS",
    statusFlow: "AUTO TOUR → MANUAL",
    initialStatus: "AUTO TOUR",
    filePath: "components/css-gradients/CssGradientsDemo.tsx",
    relatedFiles: ["app/demos/css-gradients/page.tsx"],
    standaloneHref: "/demos/css-gradients",
    summary:
      "8 CSS gradient techniques with live swatch buttons, progress-filled selector, and synced code preview",
  },
  {
    id: "SYS-01",
    badge: "01",
    slug: "AirplaneMode",
    title: "Airplane Mode",
    category: "01 / SYSTEM",
    statusFlow: "ONLINE → IN FLIGHT",
    initialStatus: "ONLINE",
    filePath: "components/toggles/AirplaneMode.tsx",
    summary:
      "Dark matte track with a spring-sliding amber thumb and a plane that rotates into level flight.",
  },
  {
    id: "SYS-02",
    badge: "02",
    slug: "WifiFill",
    title: "Wi-Fi Fill",
    category: "01 / SYSTEM",
    statusFlow: "SEARCHING → CONNECTED",
    initialStatus: "SEARCHING",
    filePath: "components/toggles/WifiFill.tsx",
    summary:
      "Dark circular button with custom Wi-Fi SVG that lights up dot-to-arc in staggered blue-to-white steps.",
  },
  {
    id: "01",
    slug: "FloatingPill",
    title: "Floating Pill",
    category: "TAB BAR • PART 2",
    statusFlow: "TAP SAVED → OUTLINE → FILLED",
    initialStatus: "TAP SAVED",
    filePath: "components/tabbars/FloatingPill.tsx",
    summary:
      "Detached dark capsule with outline-to-filled icon spring pops and a gliding orange indicator dot.",
  },
  {
    id: "02",
    slug: "LiquidNotch",
    title: "Liquid Notch",
    category: "TAB BAR • PART 2",
    statusFlow: "TAP LIKES → NOTCH ON LIKES",
    initialStatus: "TAP LIKES",
    filePath: "components/tabbars/LiquidNotch.tsx",
    summary:
      "Spring-driven SVG concave cutout carrying an emerald active bubble across the bottom bar.",
  },
  {
    id: "03",
    slug: "CentreButtonMenu",
    title: "Centre Button Menu",
    category: "TAB BAR • PART 2",
    statusFlow: "TAP + → MENU OPEN",
    initialStatus: "TAP +",
    filePath: "components/tabbars/CentreButtonMenu.tsx",
    summary:
      "Raised purple FAB morphs into a dark × and fans out three colorful radial actions.",
  },
  {
    id: "04",
    slug: "HideOnScroll",
    title: "Hide on Scroll",
    category: "TAB BAR • PART 2",
    statusFlow: "SCROLL DOWN → BAR HIDDEN → SCROLL UP · BACK",
    initialStatus: "SCROLL DOWN",
    filePath: "components/tabbars/HideOnScroll.tsx",
    summary:
      "Direction-aware labeled tab bar that slides away on scroll down and springs back on scroll up.",
  },
  {
    id: "05",
    slug: "LongPressSwitch",
    title: "Long-Press Switch",
    category: "TAB BAR • PART 2",
    statusFlow: "LONG PRESS → PICK ACCOUNT → SWITCHED",
    initialStatus: "LONG PRESS",
    filePath: "components/tabbars/LongPressSwitch.tsx",
    summary:
      "Hold the ringed avatar for 350ms to open an account popover with a confirmation toast.",
  },
  {
    id: "06",
    slug: "BadgeCatch",
    title: "Badge Catch",
    category: "TAB BAR • PART 2",
    statusFlow: "WAITING... → NEW MESSAGE → BADGE: 4",
    initialStatus: "WAITING...",
    filePath: "components/tabbars/BadgeCatch.tsx",
    summary:
      "Frosted dock where a red orb arcs from AungPyaeSoneUCS's message into the Chat badge with a squash-and-stretch catch.",
  },
];

export default function Home() {
  const items: ShowcaseItem[] = SPECS.map(
    ({ relatedFiles, ...spec }): ShowcaseItem => ({
      ...spec,
      source: fs.readFileSync(
        path.join(/* turbopackIgnore: true */ process.cwd(), spec.filePath),
        "utf8",
      ),
      extraSources: relatedFiles?.map((filePath) => ({
        filePath,
        source: fs.readFileSync(
          path.join(/* turbopackIgnore: true */ process.cwd(), filePath),
          "utf8",
        ),
      })),
    }),
  );

  return <ShowcaseGallery items={items} />;
}
