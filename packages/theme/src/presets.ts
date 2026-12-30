import {
  audit,
  type Colors,
  createTheme,
  type Theme,
  type ThemeChoice,
  ThemeError,
} from "./theme";

// The themes @nuvui/react ships as `themes/<name>.css`. They differ in more
// than hue, so that between them they exercise every axis: both ends of
// radius and density, a brand color that takes dark text, and high contrast.
export const presets = {
  ink: {
    brand: "indigo",
    base: "slate",
    radius: "md",
    density: "default",
    contrast: "standard",
  },
  ledger: {
    brand: "teal",
    base: "zinc",
    radius: "none",
    density: "compact",
    contrast: "standard",
  },
  meadow: {
    brand: "emerald",
    base: "stone",
    radius: "xl",
    density: "comfortable",
    contrast: "standard",
  },
  ember: {
    brand: "orange",
    base: "neutral",
    radius: "sm",
    density: "default",
    contrast: "standard",
  },
  "high-contrast": {
    brand: "blue",
    base: "neutral",
    radius: "md",
    density: "default",
    contrast: "high",
  },
  blueprint: {
    brand: "#1e4d79",
    base: "mist",
    radius: "sm",
    density: "default",
    contrast: "standard",
  },
} as const satisfies Record<string, ThemeChoice>;

export type PresetName = keyof typeof presets;

export const presetNames = Object.keys(presets) as PresetName[];

interface Tuning {
  light?: Partial<Colors>;
  dark?: Partial<Colors>;
}

// Colors set by hand on top of what the generator works out from a preset's
// choice, for a preset that needs what the generator doesn't do: a page
// that isn't white, a dark mode that isn't nearly black, or status colors
// toned to sit with the brand. presetTheme() holds them to the same
// contrast rules as everything else.
//
// Blueprint is ink on drawing paper. Light is a page a touch off white with
// white surfaces on it, near-black text with some blue in it, and a deep
// Prussian blue. Dark is a deep blue slate, each raised surface a step
// lighter, with the blue paled to read on it. The status and code colors
// are less saturated than the generator's, so nothing shouts over the ink.
const tunings: Partial<Record<PresetName, Tuning>> = {
  blueprint: {
    light: {
      "--color-background": "oklch(98.7% 0.003 230)",
      "--color-foreground": "oklch(20% 0.02 252)",
      "--color-surface": "oklch(100% 0 0)",
      "--color-surface-foreground": "oklch(20% 0.02 252)",
      "--color-muted": "oklch(95.8% 0.006 240)",
      "--color-muted-foreground": "oklch(47% 0.022 250)",
      "--color-primary": "oklch(41% 0.09 250)",
      "--color-primary-foreground": "oklch(100% 0 0)",
      "--color-danger": "oklch(50% 0.17 27)",
      "--color-danger-foreground": "oklch(100% 0 0)",
      "--color-success": "oklch(48% 0.1 158)",
      "--color-warning": "oklch(52% 0.115 62)",
      "--color-code-function": "oklch(47% 0.13 258)",
      "--color-code-type": "oklch(48% 0.08 196)",
      "--color-code-property": "oklch(47% 0.16 302)",
      "--color-border": "oklch(91.5% 0.007 240)",
      "--color-border-strong": "oklch(57% 0.02 245)",
      "--color-ring": "oklch(41% 0.09 250)",
    },
    dark: {
      "--color-background": "oklch(20.5% 0.017 252)",
      "--color-foreground": "oklch(95% 0.006 240)",
      "--color-surface": "oklch(24% 0.019 252)",
      "--color-surface-foreground": "oklch(95% 0.006 240)",
      "--color-muted": "oklch(28.5% 0.02 252)",
      "--color-muted-foreground": "oklch(74% 0.02 245)",
      "--color-primary": "oklch(77% 0.072 243)",
      "--color-primary-foreground": "oklch(19% 0.03 252)",
      "--color-danger": "oklch(71% 0.125 25)",
      "--color-danger-foreground": "oklch(19% 0.03 252)",
      "--color-success": "oklch(78% 0.12 158)",
      "--color-warning": "oklch(82% 0.12 78)",
      "--color-code-function": "oklch(80% 0.1 252)",
      "--color-code-type": "oklch(80% 0.09 192)",
      "--color-code-property": "oklch(78% 0.12 302)",
      "--color-border": "oklch(32% 0.02 252)",
      "--color-border-strong": "oklch(60% 0.022 245)",
      "--color-ring": "oklch(77% 0.072 243)",
    },
  },
};

/**
 * The theme a preset ships with: what the generator makes from its choice,
 * with any colors the preset sets by hand put over it. This is what
 * `themes/<name>.css` is written from.
 *
 * Throws a ThemeError if the result doesn't pass, as createTheme() does.
 */
export function presetTheme(name: PresetName): Theme {
  const theme = createTheme(presets[name]);
  const tuning = tunings[name];
  if (!tuning) return theme;

  const tuned: Theme = {
    ...theme,
    light: { ...theme.light, ...tuning.light },
    dark: { ...theme.dark, ...tuning.dark },
  };
  const failures = audit(tuned).filter(({ ratio, needed }) => ratio < needed);
  if (failures.length > 0) throw new ThemeError(failures);
  return tuned;
}
