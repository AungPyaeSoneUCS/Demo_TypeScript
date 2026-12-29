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
];

export const demoStatusBySlug: Record<string, DemoStatus> = Object.fromEntries(
  demos.map((demo) => [demo.slug, demo.status]),
);

export function getDemoBySlug(slug: string): DemoDefinition | undefined {
  return demos.find((demo) => demo.slug === slug);
}
