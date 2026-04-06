/**
 * Font registry without `next/font/google`.
 *
 * Build-time Google fetches from `next/font` fail when fonts.googleapis.com is unreachable
 * (offline, firewall, VPN). Families load at runtime via `<link>` in the root layout;
 * `--font-*` stacks in `globals.css` match those names and include system fallbacks.
 */

export type NextFontLike = {
  className: string;
  variable: string;
};

const stubFont = (): NextFontLike => ({ className: "", variable: "" });

export const fontRegistry = {
  inter: {
    label: "Inter",
    font: stubFont(),
  },
  roboto: {
    label: "Roboto",
    font: stubFont(),
  },
  poppins: {
    label: "Poppins",
    font: stubFont(),
  },
  geist: {
    label: "Geist",
    font: stubFont(),
  },
  geistMono: {
    label: "Geist Mono",
    font: stubFont(),
  },
  jakarta: {
    label: "Plus Jakarta Sans",
    font: stubFont(),
  },
  nunito: {
    label: "Nunito",
    font: stubFont(),
  },
  gabriela: {
    label: "Gabriela",
    font: stubFont(),
  },
  outfit: {
    label: "Outfit",
    font: stubFont(),
  },
  manrope: {
    label: "Manrope",
    font: stubFont(),
  },
  dmSans: {
    label: "DM Sans",
    font: stubFont(),
  },
  greatVibes: {
    label: "Great Vibes",
    font: stubFont(),
  },
} as const;

export type FontKey = keyof typeof fontRegistry;

export const fontOptions = (Object.entries(fontRegistry) as Array<[FontKey, (typeof fontRegistry)[FontKey]]>).map(
  ([key, f]) => ({
    key,
    label: f.label,
    variable: f.font.variable,
  }),
);
