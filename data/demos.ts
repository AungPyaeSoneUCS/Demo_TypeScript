export type DemoStatus = "planned" | "in-progress" | "ready";

export type DemoDefinition = {
  slug: string;
  index: number;
  title: string;
  subtitle: string;
  component: string;
  route: string;
  page: string;
  status: DemoStatus;
};

export const demos: DemoDefinition[] = [
  {
    slug: "neumorphic-otp",
    index: 10,
    title: "3D Neumorphic OTP",
    subtitle: "3D padlock morphs into a checkmark",
    component: "components/neumorphic-otp/NeumorphicOtpCard.tsx",
    route: "/demos/neumorphic-otp",
    page: "app/demos/neumorphic-otp/page.tsx",
    status: "ready",
  },
  {
    slug: "christmas-tree",
    index: 12,
    title: "Animated Christmas Tree Canvas",
    subtitle: "Bottom-up tree reveal with twinkling lights, red ribbon & snow",
    component: "components/christmas-tree/ChristmasTreeCanvas.tsx",
    route: "/demos/christmas-tree",
    page: "app/demos/christmas-tree/page.tsx",
    status: "ready",
  },
  {
    slug: "text-heart",
    index: 13,
    title: "3D Spinning Text Heart",
    subtitle: '3D rotating heart built from depth-shaded "I love you" text layers',
    component: "components/text-heart/TextHeartCanvas.tsx",
    route: "/demos/text-heart",
    page: "app/demos/text-heart/page.tsx",
    status: "ready",
  },
  {
    slug: "html-inputmode",
    index: 14,
    title: "HTML inputmode Showcase",
    subtitle: "8 HTML inputmode attributes with live virtual keyboard simulation",
    component: "components/inputmode/HtmlInputmodeDemo.tsx",
    route: "/demos/html-inputmode",
    page: "app/demos/html-inputmode/page.tsx",
    status: "ready",
  },
  {
    slug: "storage-bar",
    index: 15,
    title: "Storage Usage Bar",
    subtitle:
      "Tri-zone Safe / Warning / Full bar revealed via a right-anchored mask",
    component: "components/storage-bar/StorageUsageBar.tsx",
    route: "/demos/storage-bar",
    page: "app/demos/storage-bar/page.tsx",
    status: "ready",
  },
  {
    slug: "css-cursors",
    index: 16,
    title: "CSS Cursors Showcase",
    subtitle:
      "12 CSS cursor keywords with live target boxes and animated cursor previews",
    component: "components/cursors/CssCursorsDemo.tsx",
    route: "/demos/css-cursors",
    page: "app/demos/css-cursors/page.tsx",
    status: "ready",
  },
  {
    slug: "string-methods",
    index: 17,
    title: "String Methods Showcase",
    subtitle:
      "8 JavaScript string methods with live hero substring highlighting and return-value pills",
    component: "components/string-methods/StringMethodsDemo.tsx",
    route: "/demos/string-methods",
    page: "app/demos/string-methods/page.tsx",
    status: "ready",
  },
  {
    slug: "css-animations",
    index: 18,
    title: "CSS Animations Showcase",
    subtitle:
      "6 CSS @keyframes animations inside a live browser stage with synced code preview",
    component: "components/css-animations/CssAnimationsDemo.tsx",
    route: "/demos/css-animations",
    page: "app/demos/css-animations/page.tsx",
    status: "ready",
  },
  {
    slug: "js-date",
    index: 19,
    title: "JavaScript Date Showcase",
    subtitle:
      "9 JavaScript Date methods with live Myanmar Time (UTC+06:30) highlighting and return-value pills",
    component: "components/js-date/JsDateDemo.tsx",
    route: "/demos/js-date",
    page: "app/demos/js-date/page.tsx",
    status: "ready",
  },
  {
    slug: "css-shadows",
    index: 20,
    title: "CSS Shadows Showcase",
    subtitle:
      "8 CSS shadow techniques comparing box-shadow, filter: drop-shadow, and text-shadow",
    component: "components/css-shadows/CssShadowsDemo.tsx",
    route: "/demos/css-shadows",
    page: "app/demos/css-shadows/page.tsx",
    status: "ready",
  },
  {
    slug: "html-tables",
    index: 21,
    title: "HTML Tables Showcase",
    subtitle:
      "7 semantic HTML table steps turning a weekly schedule into an annotated, accessible grid",
    component: "components/html-tables/HtmlTablesDemo.tsx",
    route: "/demos/html-tables",
    page: "app/demos/html-tables/page.tsx",
    status: "ready",
  },
  {
    slug: "css-gradients",
    index: 22,
    title: "CSS Gradients Showcase",
    subtitle:
      "8 CSS gradient techniques with live swatch buttons, progress-filled selector, and synced code preview",
    component: "components/css-gradients/CssGradientsDemo.tsx",
    route: "/demos/css-gradients",
    page: "app/demos/css-gradients/page.tsx",
    status: "ready",
  },
  {
    slug: "new-year-2027",
    index: 33,
    title: "New Year 2027 Celebration",
    subtitle:
      "Live 2026 → 2027 countdown with mechanical digit flip, click-to-launch canvas fireworks, and shimmering glass celebration card",
    component: "components/new-year-2027/NewYear2027Demo.tsx",
    route: "/demos/new-year-2027",
    page: "app/demos/new-year-2027/page.tsx",
    status: "ready",
  },
  {
    slug: "flores-moradas",
    index: 34,
    title: "Flores Moradas Greeting Card",
    subtitle:
      "4-stage animated bouquet experience with flower-tracked loader, moonlit growing flowers, blossom transition, and revealable letter card",
    component: "components/flores-moradas/FloresMoradasDemo.tsx",
    route: "/demos/flores-moradas",
    page: "app/demos/flores-moradas/page.tsx",
    status: "ready",
  },
];

export const demoStatusBySlug: Record<string, DemoStatus> = Object.fromEntries(
  demos.map((demo) => [demo.slug, demo.status]),
);

export function getDemoBySlug(slug: string): DemoDefinition | undefined {
  return demos.find((demo) => demo.slug === slug);
}
