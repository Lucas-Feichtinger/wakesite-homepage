import type { CSSProperties } from "react";

/*
 * Dev-only reference palette for the redesign: B "Sunny Lagoon" in the Race kit style,
 * chosen by the owner on 2026-11-18 (docs/design/2026-11-10-redesign.md, section 1.1b).
 * Everything here is scoped to the styleguide page through CSS custom properties
 * (see paletteStyle / backOfficeStyle). Global tokens in index.css are not touched.
 */

// ---------------------------------------------------------------------------
// Colour maths
// ---------------------------------------------------------------------------

type Rgb = [number, number, number];

const WHITE = "#FFFFFF";

function hexToRgb(hex: string): Rgb {
   const value = hex.replace("#", "");
   return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)) as Rgb;
}

function rgbToHex(rgb: Rgb): string {
   return (
      "#" +
      rgb
         .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
         .join("")
         .toUpperCase()
   );
}

/**
 * Mixes two colours in sRGB, same result as `color-mix(in srgb, a <weight*100>%, b)`.
 * Done in JS (instead of CSS color-mix) so derived shades can be contrast-checked too.
 */
export function mix(a: string, b: string, weightOfA: number): string {
   const ca = hexToRgb(a);
   const cb = hexToRgb(b);
   return rgbToHex([0, 1, 2].map((i) => ca[i] * weightOfA + cb[i] * (1 - weightOfA)) as Rgb);
}

/** WCAG 2.x relative luminance. */
function relativeLuminance(hex: string): number {
   const [r, g, b] = hexToRgb(hex).map((channel) => {
      const c = channel / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
   });
   return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio, 1 to 21. */
function contrastRatio(a: string, b: string): number {
   const la = relativeLuminance(a);
   const lb = relativeLuminance(b);
   const [light, dark] = la > lb ? [la, lb] : [lb, la];
   return (light + 0.05) / (dark + 0.05);
}

/** Picks the candidate with the highest contrast against the background. */
export function pickTextOn(background: string, candidates: string[]): string {
   return candidates.reduce((best, candidate) =>
      contrastRatio(candidate, background) > contrastRatio(best, background) ? candidate : best,
   );
}

const WCAG_AA = { normal: 4.5, large: 3 } as const;

// ---------------------------------------------------------------------------
// Public-site palette
// ---------------------------------------------------------------------------

export interface BaseColour {
   name: string;
   hex: string;
}

export interface PaletteBase {
   light: BaseColour;
   dark: BaseColour;
   flash: BaseColour;
}

/** Identifier of a visual style. Only the Race kit remains; the union is kept so the style stays a named concept. */
export type StyleKey = "race";

/** Visual language of the palette. The rules themselves live in styleguide.css under [data-sg-style="race"]. */
export interface PaletteStyle {
   key: StyleKey;
   name: string;
   description: string;
   displayFont: string;
   /** Weight, case and so on, printed next to the display font name. */
   displayDetail: string;
   bodyFont: string;
}

export interface PaletteTokens {
   light: string;
   dark: string;
   flash: string;
   /** Text on the flashy colour: dark or white, whichever has the higher contrast. */
   onFlash: string;
   /** Cards sitting on the light background. */
   surface: string;
   /** Inputs, subtle fills and hover backgrounds on light. */
   sunken: string;
   border: string;
   borderStrong: string;
   /** Secondary text on light. */
   muted: string;
   onDark: string;
   /** Secondary text on dark. */
   onDarkMuted: string;
   /** Cards and slots on dark sections. */
   darkRaised: string;
   darkBorder: string;
   disabledBg: string;
   disabledFg: string;
}

export interface Palette {
   name: string;
   feel: string;
   style: PaletteStyle;
   base: PaletteBase;
   tokens: PaletteTokens;
}

/** The single place where extra shades are derived from the three base colours. */
function deriveTokens(base: PaletteBase): PaletteTokens {
   const light = base.light.hex;
   const dark = base.dark.hex;
   const flash = base.flash.hex;
   return {
      light,
      dark,
      flash,
      onFlash: pickTextOn(flash, [dark, WHITE]),
      surface: mix(WHITE, light, 0.6),
      sunken: mix(dark, light, 0.06),
      border: mix(dark, light, 0.14),
      borderStrong: mix(dark, light, 0.32),
      muted: mix(dark, light, 0.8),
      onDark: light,
      onDarkMuted: mix(light, dark, 0.75),
      darkRaised: mix(WHITE, dark, 0.08),
      darkBorder: mix(light, dark, 0.2),
      disabledBg: mix(dark, light, 0.1),
      disabledFg: mix(dark, light, 0.45),
   };
}

const raceStyle: PaletteStyle = {
   key: "race",
   name: "Race kit",
   description: "Motocross jersey graphics: hard edges, skewed blocks, offset shadows.",
   displayFont: "Barlow Condensed",
   displayDetail: "800 italic, uppercase",
   bodyFont: "Barlow",
};

/** Sunny Lagoon: Sand and Lagoon teal with a sunshine yellow flash colour (text on the flash colour is teal). */
const base: PaletteBase = {
   light: { name: "Sand", hex: "#F4EFE6" },
   dark: { name: "Lagoon teal", hex: "#0F3D44" },
   flash: { name: "Sunshine yellow", hex: "#FFC23D" },
};

/** The one palette shown on the styleguide: Sunny Lagoon in the Race kit style, with derived tokens. */
export const palette: Palette = {
   name: "Sunny Lagoon",
   feel: "Warm, sunny, family friendly",
   style: raceStyle,
   base,
   tokens: deriveTokens(base),
};

type CssVars = CSSProperties & Record<`--${string}`, string>;

/** CSS custom properties for one palette wrapper. */
export function paletteStyle(tokens: PaletteTokens): CssVars {
   return {
      "--sg-light": tokens.light,
      "--sg-dark": tokens.dark,
      "--sg-flash": tokens.flash,
      "--sg-on-flash": tokens.onFlash,
      "--sg-surface": tokens.surface,
      "--sg-sunken": tokens.sunken,
      "--sg-border": tokens.border,
      "--sg-border-strong": tokens.borderStrong,
      "--sg-muted": tokens.muted,
      "--sg-on-dark": tokens.onDark,
      "--sg-on-dark-muted": tokens.onDarkMuted,
      "--sg-dark-raised": tokens.darkRaised,
      "--sg-dark-border": tokens.darkBorder,
      "--sg-disabled-bg": tokens.disabledBg,
      "--sg-disabled-fg": tokens.disabledFg,
      "--sg-focus": tokens.dark,
   };
}

export interface ContrastRow {
   label: string;
   usage: string;
   fg: string;
   bg: string;
   ratio: number;
   normal: boolean;
   large: boolean;
   /** Graphic (non-text) pairing: judged against 3:1 only, the AA text columns do not apply. */
   graphic: boolean;
}

function row(label: string, usage: string, fg: string, bg: string): ContrastRow {
   const ratio = contrastRatio(fg, bg);
   return {
      label,
      usage,
      fg,
      bg,
      ratio,
      normal: ratio >= WCAG_AA.normal,
      large: ratio >= WCAG_AA.large,
      graphic: false,
   };
}

function graphicRow(label: string, usage: string, fg: string, bg: string): ContrastRow {
   const ratio = contrastRatio(fg, bg);
   const pass = ratio >= WCAG_AA.large;
   return { label, usage, fg, bg, ratio, normal: pass, large: pass, graphic: true };
}

/** Text on the subtle fill as the Race kit renders it (see styleguide.css); a separate helper so the row is easy to adjust. */
function fillRows(tokens: PaletteTokens): ContrastRow[] {
   return [row("Dark on soft fill", "Hover, icon tiles", tokens.dark, tokens.sunken)];
}

/**
 * The text and graphic pairings the samples actually use, including the Race kit's own,
 * with their WCAG AA results.
 *
 * @param tokens derived palette tokens to check
 * @return one row per pairing, in display order
 */
export function contrastRows(tokens: PaletteTokens): ContrastRow[] {
   const onFlashName = tokens.onFlash === WHITE ? "White" : "Dark";
   return [
      row("Dark on light", "Body text, headings", tokens.dark, tokens.light),
      row("Dark on card", "Text in cards, forms and the calendar", tokens.dark, tokens.surface),
      row("Muted on light", "Secondary text", tokens.muted, tokens.light),
      row("Muted on card", "Secondary text in cards", tokens.muted, tokens.surface),
      ...fillRows(tokens),
      row("Light on dark", "Text in dark sections, selected chips", tokens.onDark, tokens.dark),
      row("Muted on dark", "Secondary text on dark", tokens.onDarkMuted, tokens.dark),
      row("Muted on raised dark", "Session slots in the hero", tokens.onDarkMuted, tokens.darkRaised),
      row(
         `${onFlashName} on flashy`,
         "Button, selected day, price tag, popular tag",
         tokens.onFlash,
         tokens.flash,
      ),
      graphicRow(
         "Flashy on dark",
         "Flash block behind the headline word, graphic, judged against 3:1",
         tokens.flash,
         tokens.dark,
      ),
      graphicRow(
         "Flashy on light (fill needs a border)",
         "Graphic, not text, judged against 3:1: why buttons, days and tags carry a border or ring",
         tokens.flash,
         tokens.light,
      ),
   ];
}

// ---------------------------------------------------------------------------
// Session status colours, kept apart from the flashy colour
// ---------------------------------------------------------------------------

export type SessionStatus = "free" | "few" | "full";

export interface StatusColour {
   label: string;
   fg: string;
   bg: string;
   dot: string;
}

export const statusColours: Record<SessionStatus, StatusColour> = {
   free: { label: "Free", fg: "#1F6B4A", bg: "#DCEFE4", dot: "#3FA877" },
   few: { label: "Few left", fg: "#835400", bg: "#F7E7C2", dot: "#E0A526" },
   full: { label: "Full", fg: "#4F5763", bg: "#E3E6EA", dot: "#9AA1AB" },
};

export const errorColour = "#B42318";

export function sessionStatus(spotsLeft: number): SessionStatus {
   if (spotsLeft <= 0) return "full";
   if (spotsLeft <= 2) return "few";
   return "free";
}

// ---------------------------------------------------------------------------
// Back office (admin and staff)
// ---------------------------------------------------------------------------

export const backOffice = {
   bg: "#F4F5F8",
   surface: "#FFFFFF",
   sunken: "#EDEFF3",
   border: "#DDE1E8",
   text: "#1F2430",
   muted: "#5B6372",
   accent: "#5B4BDB",
   onAccent: pickTextOn("#5B4BDB", ["#1F2430", WHITE]),
   accentSoft: mix("#5B4BDB", WHITE, 0.1),
} as const;

export function backOfficeStyle(): CssVars {
   return {
      "--bo-bg": backOffice.bg,
      "--bo-surface": backOffice.surface,
      "--bo-sunken": backOffice.sunken,
      "--bo-border": backOffice.border,
      "--bo-text": backOffice.text,
      "--bo-muted": backOffice.muted,
      "--bo-accent": backOffice.accent,
      "--bo-on-accent": backOffice.onAccent,
      "--bo-accent-soft": backOffice.accentSoft,
   };
}
