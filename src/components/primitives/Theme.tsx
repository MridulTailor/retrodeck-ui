import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  resolveAtomicCircuitCss,
  type AtomicCircuit,
  type AtomicCircuitPreset,
} from './atomicCircuits';

export type { AtomicCircuit, AtomicCircuitPreset };

export type RetroDeckThemeName = 'classified' | 'liquid-mint' | 'studio-hifi' | 'atomic-plastic';

export type AtomicShellPreset =
  | 'atomic-emerald'
  | 'atomic-grape'
  | 'glacier-blue'
  | 'lime-reactor'
  | 'tangerine'
  | 'smoke'
  // Backwards-compatible aliases
  | 'xbox-green'
  | 'atomic-purple'
  | 'ice-blue'
  | 'fire-orange'
  | 'smoke-clear';

export type AtomicShellColor = AtomicShellPreset | (string & {});

export type AtomicPlasticFinish = 'crystal' | 'frosted' | 'solid-abs';

export interface AtomicPlasticFinishMeta {
  id: AtomicPlasticFinish;
  name: string;
  blur: string;
  pcbMult: number;
  shellMix: number;
  gloss: number;
}

export const ATOMIC_PLASTIC_FINISHES: readonly AtomicPlasticFinishMeta[] = [
  { id: 'crystal', name: 'Crystal', blur: '0.7px', pcbMult: 1, shellMix: 1, gloss: 1 },
  { id: 'frosted', name: 'Frosted', blur: '2.1px', pcbMult: 0.72, shellMix: 1.24, gloss: 0.45 },
  { id: 'solid-abs', name: 'Solid ABS', blur: '0px', pcbMult: 0, shellMix: 1.7, gloss: 0.25 },
] as const;

export type AtomicAccentPreset =
  | 'amber'
  | 'mint'
  | 'crimson'
  | 'ice-blue'
  | 'warm-white';

export type AtomicAccentColor = AtomicAccentPreset | (string & {});

export interface AtomicAccentMeta {
  id: AtomicAccentPreset;
  name: string;
  color: string;
}

export const ATOMIC_ACCENT_PRESETS: readonly AtomicAccentMeta[] = [
  { id: 'amber', name: 'Amber', color: '#FFC145' },
  { id: 'mint', name: 'Mint', color: '#5CF2B8' },
  { id: 'crimson', name: 'Crimson', color: '#FF5277' },
  { id: 'ice-blue', name: 'Ice Blue', color: '#7AE7FF' },
  { id: 'warm-white', name: 'Warm White', color: '#FFF4D6' },
] as const;

export interface AtomicShellMeta {
  id: 'atomic-emerald' | 'atomic-grape' | 'glacier-blue' | 'lime-reactor' | 'tangerine' | 'smoke';
  name: string;
  shell: string;
  raised: string;
  recessed: string;
  accent: string;
  pcb: string;
}

export const ATOMIC_SHELL_PRESETS: readonly AtomicShellMeta[] = [
  {
    id: 'atomic-emerald',
    name: 'Atomic Emerald',
    shell: '#238C43',
    raised: '#35984E',
    recessed: '#123B23',
    accent: '#9DFF70',
    pcb: '#091E13',
  },
  {
    id: 'atomic-grape',
    name: 'Atomic Grape',
    shell: '#693CB8',
    raised: '#7D50CD',
    recessed: '#28164B',
    accent: '#DEC4FF',
    pcb: '#130926',
  },
  {
    id: 'glacier-blue',
    name: 'Glacier Blue',
    shell: '#1D7DB8',
    raised: '#2F91CC',
    recessed: '#0E334D',
    accent: '#8EEBFF',
    pcb: '#071B2A',
  },
  {
    id: 'lime-reactor',
    name: 'Lime Reactor',
    shell: '#549E1D',
    raised: '#68B22D',
    recessed: '#1F3B0B',
    accent: '#D6FF70',
    pcb: '#101F05',
  },
  {
    id: 'tangerine',
    name: 'Tangerine',
    shell: '#C95A1B',
    raised: '#DE6E2C',
    recessed: '#4A1F09',
    accent: '#FFD175',
    pcb: '#261005',
  },
  {
    id: 'smoke',
    name: 'Smoke',
    shell: '#4F5966',
    raised: '#626D7B',
    recessed: '#1F252D',
    accent: '#82F5D0',
    pcb: '#101419',
  },
] as const;

const SHELL_ALIASES: Record<string, AtomicShellMeta['id']> = {
  'xbox-green': 'atomic-emerald',
  'atomic-purple': 'atomic-grape',
  'ice-blue': 'glacier-blue',
  'fire-orange': 'tangerine',
  'smoke-clear': 'smoke',
};

export function resolveAtomicShellTokens(shellColor?: AtomicShellColor): {
  preset: string;
  shell: string;
  raised: string;
  recessed: string;
  accent: string;
  pcb: string;
} {
  if (typeof shellColor === 'string') {
    const canonical = SHELL_ALIASES[shellColor] ?? shellColor;
    const matched = ATOMIC_SHELL_PRESETS.find((p) => p.id === canonical);
    if (matched) {
      return {
        preset: shellColor === matched.id ? matched.id : matched.id,
        shell: matched.shell,
        raised: matched.raised,
        recessed: matched.recessed,
        accent: matched.accent,
        pcb: matched.pcb,
      };
    }
    if (shellColor.trim()) {
      return {
        preset: 'custom',
        shell: shellColor.trim(),
        raised: `color-mix(in srgb, ${shellColor.trim()} 85%, #ffffff 15%)`,
        recessed: `color-mix(in srgb, ${shellColor.trim()} 42%, #07100a)`,
        accent: shellColor.trim(),
        pcb: '#091a10',
      };
    }
  }
  const def = ATOMIC_SHELL_PRESETS[0];
  return {
    preset: def.id,
    shell: def.shell,
    raised: def.raised,
    recessed: def.recessed,
    accent: def.accent,
    pcb: def.pcb,
  };
}

export function resolveAtomicAccentColor(
  accentColor: AtomicAccentColor | undefined,
  fallbackColor: string
): string {
  if (!accentColor) return fallbackColor;
  const trimmed = accentColor.trim();
  if (!trimmed || trimmed === 'auto' || trimmed === 'sync') return fallbackColor;
  const preset = ATOMIC_ACCENT_PRESETS.find((p) => p.id === trimmed);
  return preset ? preset.color : trimmed;
}

export function resolveAtomicFinishMeta(finish?: AtomicPlasticFinish): AtomicPlasticFinishMeta {
  return ATOMIC_PLASTIC_FINISHES.find((f) => f.id === finish) ?? ATOMIC_PLASTIC_FINISHES[0];
}

function parseRgbChannels(cssColor: string): [number, number, number] | null {
  const s = cssColor.trim();
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(s);
  if (hexMatch) {
    const raw = hexMatch[1];
    if (raw.length === 3) {
      return [
        parseInt(raw[0] + raw[0], 16),
        parseInt(raw[1] + raw[1], 16),
        parseInt(raw[2] + raw[2], 16),
      ];
    }
    return [
      parseInt(raw.slice(0, 2), 16),
      parseInt(raw.slice(2, 4), 16),
      parseInt(raw.slice(4, 6), 16),
    ];
  }
  const rgbMatch = /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})/i.exec(s);
  if (rgbMatch) {
    return [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
  }
  return null;
}

/**
 * Returns a high-contrast foreground ink color (`#07140c` dark ink on bright surfaces,
 * `#f4fff7` bright ink on dark surfaces) for custom shell / accent / display colors.
 */
export function getContrastingInk(cssColor: string): '#07140c' | '#f4fff7' {
  const channels = parseRgbChannels(cssColor);
  if (!channels) return '#f4fff7';
  const [r, g, b] = channels.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.38 ? '#07140c' : '#f4fff7';
}

function clampOpacity(val: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(val) ? val : 1));
}

export interface AtomicSurfaceOptions {
  shellColor?: AtomicShellColor;
  accentColor?: AtomicAccentColor;
  displayColor?: AtomicAccentColor;
  circuit?: AtomicCircuit;
  circuitOpacity?: number;
  plasticOpacity?: number;
  plasticFinish?: AtomicPlasticFinish;
}

export function getAtomicSurfaceProps(
  shellOrOpts?: AtomicShellColor | AtomicSurfaceOptions,
  circuitArg?: AtomicCircuit,
  extraOpts?: Omit<AtomicSurfaceOptions, 'shellColor' | 'circuit'>
): {
  style: React.CSSProperties;
  'data-atomic-shell'?: string;
  'data-atomic-circuit'?: string;
  'data-atomic-finish'?: AtomicPlasticFinish;
} {
  const opts: AtomicSurfaceOptions =
    typeof shellOrOpts === 'object' && shellOrOpts !== null
      ? shellOrOpts
      : { shellColor: shellOrOpts, circuit: circuitArg, ...extraOpts };

  const style: Record<string, string> = {};
  const attrs: {
    style: React.CSSProperties;
    'data-atomic-shell'?: string;
    'data-atomic-circuit'?: string;
    'data-atomic-finish'?: AtomicPlasticFinish;
  } = { style: style as React.CSSProperties };

  let fallbackAccent = '#9DFF70';

  if (opts.shellColor !== undefined) {
    const tokens = resolveAtomicShellTokens(opts.shellColor);
    style['--ap-shell-color'] = tokens.shell;
    style['--ap-raised-color'] = tokens.raised;
    style['--ap-recessed-color'] = tokens.recessed;
    style['--ap-pcb-color'] = tokens.pcb;
    style['--ap-shell-ink'] = getContrastingInk(tokens.shell);
    fallbackAccent = tokens.accent;
    attrs['data-atomic-shell'] = tokens.preset;

    if (opts.accentColor === undefined) {
      style['--ap-accent-color'] = tokens.accent;
      style['--ap-accent-ink'] = getContrastingInk(tokens.accent);
      if (opts.displayColor === undefined) {
        style['--ap-display-color'] = tokens.accent;
      }
    }
  }

  if (opts.accentColor !== undefined) {
    const resolvedAccent = resolveAtomicAccentColor(opts.accentColor, fallbackAccent);
    style['--ap-accent-color'] = resolvedAccent;
    style['--ap-accent-ink'] = getContrastingInk(resolvedAccent);
    if (opts.displayColor === undefined) {
      style['--ap-display-color'] = resolvedAccent;
    }
  }

  if (opts.displayColor !== undefined) {
    const baseDisplayFallback = style['--ap-accent-color'] ?? fallbackAccent;
    style['--ap-display-color'] = resolveAtomicAccentColor(opts.displayColor, baseDisplayFallback);
  }

  if (opts.circuit !== undefined) {
    const cTokens = resolveAtomicCircuitCss(opts.circuit);
    style['--ap-circuit-image'] = cTokens.cssImage;
    attrs['data-atomic-circuit'] = cTokens.preset;
  }

  if (opts.circuitOpacity !== undefined) {
    style['--ap-circuit-opacity'] = String(clampOpacity(opts.circuitOpacity));
  }

  if (opts.plasticOpacity !== undefined) {
    style['--ap-plastic-opacity'] = String(clampOpacity(opts.plasticOpacity));
  }

  if (opts.plasticFinish !== undefined) {
    const finishMeta = resolveAtomicFinishMeta(opts.plasticFinish);
    attrs['data-atomic-finish'] = finishMeta.id;
    style['--ap-finish-blur'] = finishMeta.blur;
    style['--ap-finish-pcb-mult'] = String(finishMeta.pcbMult);
    style['--ap-finish-shell-mult'] = String(finishMeta.shellMix);
    style['--ap-finish-gloss'] = String(finishMeta.gloss);
  }

  return attrs;
}

export interface RetroDeckThemeMeta {
  id: RetroDeckThemeName;
  name: string;
  tagline: string;
}

export const RETRODECK_THEMES: readonly RetroDeckThemeMeta[] = [
  {
    id: 'classified',
    name: 'Classified Chrome',
    tagline: 'Brushed steel chrome, navy titlebars & cobalt dot-matrix LCDs',
  },
  {
    id: 'liquid-mint',
    name: 'Liquid Mint',
    tagline: 'Sculpted liquid silver chrome, piano obsidian & glowing mint VFD',
  },
  {
    id: 'studio-hifi',
    name: 'Studio Hi-Fi',
    tagline: 'Anodized brushed aluminum rackmount, jet-black VFD OLED & rotary jog dials',
  },
  {
    id: 'atomic-plastic',
    name: 'Atomic Plastic',
    tagline: 'Translucent 1990s injection-molded shells, visible circuitry & rubber controls',
  },
] as const;

interface ThemeContextValue {
  theme: RetroDeckThemeName;
  shellColor: AtomicShellColor;
  setShellColor: (next: AtomicShellColor) => void;
  accentColor?: AtomicAccentColor;
  displayColor?: AtomicAccentColor;
  circuit: AtomicCircuit;
  setCircuit: (next: AtomicCircuit) => void;
  circuitOpacity: number;
  plasticOpacity: number;
  plasticFinish: AtomicPlasticFinish;
  soundEffects: boolean;
  powerOnAnimation: boolean;
}

const ThemeNoop = () => {};

const RetroDeckThemeContext = createContext<ThemeContextValue>({
  theme: 'classified',
  shellColor: 'atomic-emerald',
  setShellColor: ThemeNoop,
  accentColor: undefined,
  displayColor: undefined,
  circuit: 'handheld-pcb',
  setCircuit: ThemeNoop,
  circuitOpacity: 0.85,
  plasticOpacity: 0.45,
  plasticFinish: 'crystal',
  soundEffects: false,
  powerOnAnimation: true,
});

export function useRetroDeckTheme(): RetroDeckThemeName {
  return useContext(RetroDeckThemeContext).theme;
}

export function useAtomicShellColor(): AtomicShellColor {
  return useContext(RetroDeckThemeContext).shellColor;
}

export function useSetAtomicShellColor(): (next: AtomicShellColor) => void {
  return useContext(RetroDeckThemeContext).setShellColor;
}

export function useAtomicCircuit(): AtomicCircuit {
  return useContext(RetroDeckThemeContext).circuit;
}

export function useSetAtomicCircuit(): (next: AtomicCircuit) => void {
  return useContext(RetroDeckThemeContext).setCircuit;
}

export function useAtomicThemeConfig(): Required<
  Pick<
    AtomicSurfaceOptions,
    'shellColor' | 'circuit' | 'circuitOpacity' | 'plasticOpacity' | 'plasticFinish'
  >
> &
  Pick<AtomicSurfaceOptions, 'accentColor' | 'displayColor'> {
  const ctx = useContext(RetroDeckThemeContext);
  return {
    shellColor: ctx.shellColor,
    accentColor: ctx.accentColor,
    displayColor: ctx.displayColor,
    circuit: ctx.circuit,
    circuitOpacity: ctx.circuitOpacity,
    plasticOpacity: ctx.plasticOpacity,
    plasticFinish: ctx.plasticFinish,
  };
}

export function useRetroDeckPreferences(): {
  soundEffects: boolean;
  powerOnAnimation: boolean;
} {
  const { soundEffects, powerOnAnimation } = useContext(RetroDeckThemeContext);
  return { soundEffects, powerOnAnimation };
}

export function resolveElementTheme(
  el: HTMLElement | null | undefined,
  fallback: RetroDeckThemeName = 'classified'
): RetroDeckThemeName {
  if (!el) return fallback;
  const host = el.closest<HTMLElement>('[data-retrodeck-theme]');
  const attr = host?.getAttribute('data-retrodeck-theme');
  if (
    attr === 'liquid-mint' ||
    attr === 'studio-hifi' ||
    attr === 'atomic-plastic' ||
    attr === 'classified'
  ) {
    return attr;
  }
  return fallback;
}

export function resolveElementShellColor(
  el: HTMLElement | null | undefined,
  fallback: AtomicShellColor = 'atomic-emerald'
): AtomicShellColor {
  if (!el) return fallback;
  const host = el.closest<HTMLElement>('[data-atomic-shell]');
  const custom = host?.style.getPropertyValue('--ap-shell-color').trim();
  const attr = host?.getAttribute('data-atomic-shell');
  if (attr === 'custom' && custom) return custom;
  if (attr && attr !== 'custom') return attr as AtomicShellColor;
  return custom || fallback;
}

export function resolveElementCircuit(
  el: HTMLElement | null | undefined,
  fallback: AtomicCircuit = 'handheld-pcb'
): AtomicCircuit {
  if (!el) return fallback;
  const host = el.closest<HTMLElement>('[data-atomic-circuit]');
  const custom = host?.style.getPropertyValue('--ap-circuit-image').trim();
  const attr = host?.getAttribute('data-atomic-circuit');
  if (attr === 'custom' && custom) return custom;
  if (attr && attr !== 'custom') return attr as AtomicCircuit;
  return custom || fallback;
}

function readClosestVar(el: HTMLElement | null | undefined, prop: string): string {
  let cur: HTMLElement | null | undefined = el;
  while (cur) {
    const val = cur.style.getPropertyValue(prop).trim();
    if (val) return val;
    cur = cur.parentElement;
  }
  return '';
}

export function resolveElementAtomicOptions(
  el: HTMLElement | null | undefined,
  fallback: AtomicSurfaceOptions
): AtomicSurfaceOptions {
  if (!el) return fallback;
  const finishAttr = el
    .closest<HTMLElement>('[data-atomic-finish]')
    ?.getAttribute('data-atomic-finish') as AtomicPlasticFinish | null;
  const accentVar = readClosestVar(el, '--ap-accent-color');
  const displayVar = readClosestVar(el, '--ap-display-color');
  const circuitOpVar = readClosestVar(el, '--ap-circuit-opacity');
  const plasticOpVar = readClosestVar(el, '--ap-plastic-opacity');

  return {
    shellColor: resolveElementShellColor(el, fallback.shellColor),
    accentColor: accentVar || fallback.accentColor,
    displayColor: displayVar || fallback.displayColor,
    circuit: resolveElementCircuit(el, fallback.circuit),
    circuitOpacity: circuitOpVar !== '' ? Number(circuitOpVar) : fallback.circuitOpacity,
    plasticOpacity: plasticOpVar !== '' ? Number(plasticOpVar) : fallback.plasticOpacity,
    plasticFinish: finishAttr ?? fallback.plasticFinish,
  };
}

export interface RetroDeckThemeProps {
  theme?: RetroDeckThemeName;
  /** Translucent shell color for `atomic-plastic` theme (preset or any valid CSS color). */
  shellColor?: AtomicShellColor;
  /** Synchronized callback when a nested component updates the Atomic Plastic shell color. */
  onShellColorChange?: (color: AtomicShellColor) => void;
  /** Separate illumination / LED / active control accent color (`'amber'`, `'mint'`, `'crimson'`, `'ice-blue'`, `'warm-white'`, or CSS color). */
  accentColor?: AtomicAccentColor;
  /** Separate LCD / OLED / EQ curve display color (defaults to `accentColor` if omitted). */
  displayColor?: AtomicAccentColor;
  /** Internal circuit artwork behind translucent plastic (preset name or custom image URL). */
  circuit?: AtomicCircuit;
  /** Callback when a nested component updates the circuit board pattern. */
  onCircuitChange?: (circuit: AtomicCircuit) => void;
  /** Global circuit visibility multiplier `0`..`1` (scales surface-tiered PCB opacity, default `0.85`). */
  circuitOpacity?: number;
  /** Polycarbonate shell tint density `0`..`1` (default `0.45`). */
  plasticOpacity?: number;
  /** Injection-molded plastic finish (`'crystal'`, `'frosted'`, or `'solid-abs'`, default `'crystal'`). */
  plasticFinish?: AtomicPlasticFinish;
  /** Optional subtle synthesized hardware click audio (disabled by default). */
  soundEffects?: boolean;
  /** Optional phosphor display power-on glow animation in atomic-plastic (default true). */
  powerOnAnimation?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const RetroDeckTheme: React.FC<RetroDeckThemeProps> = ({
  theme = 'classified',
  shellColor: controlledShellColor,
  onShellColorChange,
  accentColor,
  displayColor,
  circuit: controlledCircuit,
  onCircuitChange,
  circuitOpacity = 0.85,
  plasticOpacity = 0.45,
  plasticFinish = 'crystal',
  soundEffects = false,
  powerOnAnimation = true,
  className = '',
  style,
  children,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [internalShell, setInternalShell] = useState<AtomicShellColor>(
    controlledShellColor ?? 'atomic-emerald'
  );
  const [internalCircuit, setInternalCircuit] = useState<AtomicCircuit>(
    controlledCircuit ?? 'handheld-pcb'
  );

  const activeShell = controlledShellColor !== undefined ? controlledShellColor : internalShell;
  const activeCircuit = controlledCircuit !== undefined ? controlledCircuit : internalCircuit;

  const setShellColor = (next: AtomicShellColor) => {
    if (controlledShellColor === undefined) {
      setInternalShell(next);
    }
    onShellColorChange?.(next);
  };

  const setCircuit = (next: AtomicCircuit) => {
    if (controlledCircuit === undefined) {
      setInternalCircuit(next);
    }
    onCircuitChange?.(next);
  };

  useEffect(() => {
    const el = hostRef.current;
    if (!el || theme !== 'liquid-mint') return;

    const root = document.documentElement;
    const applyLight = (clientX: number, clientY: number) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const lx = Math.max(-1, Math.min(1, (clientX / vw) * 2 - 1));
      const ly = Math.max(-1, Math.min(1, (clientY / vh) * 2 - 1));
      const lxs = lx.toFixed(3);
      const lys = ly.toFixed(3);
      const mxs = `${Math.round((clientX / vw) * 100)}%`;
      const mys = `${Math.round((clientY / vh) * 100)}%`;
      el.style.setProperty('--rd-lx', lxs);
      el.style.setProperty('--rd-ly', lys);
      el.style.setProperty('--rd-mx', mxs);
      el.style.setProperty('--rd-my', mys);
      root.style.setProperty('--rd-lx', lxs);
      root.style.setProperty('--rd-ly', lys);
      root.style.setProperty('--rd-mx', mxs);
      root.style.setProperty('--rd-my', mys);
    };

    const onMove = (e: PointerEvent) => applyLight(e.clientX, e.clientY);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      root.style.removeProperty('--rd-lx');
      root.style.removeProperty('--rd-ly');
      root.style.removeProperty('--rd-mx');
      root.style.removeProperty('--rd-my');
    };
  }, [theme]);

  const atomicAttrs =
    theme === 'atomic-plastic'
      ? getAtomicSurfaceProps({
          shellColor: activeShell,
          accentColor,
          displayColor,
          circuit: activeCircuit,
          circuitOpacity,
          plasticOpacity,
          plasticFinish,
        })
      : null;

  const mergedStyle: React.CSSProperties | undefined = atomicAttrs
    ? ({ ...atomicAttrs.style, ...style } as React.CSSProperties)
    : style;

  return (
    <RetroDeckThemeContext.Provider
      value={{
        theme,
        shellColor: activeShell,
        setShellColor,
        accentColor,
        displayColor,
        circuit: activeCircuit,
        setCircuit,
        circuitOpacity: clampOpacity(circuitOpacity),
        plasticOpacity: clampOpacity(plasticOpacity),
        plasticFinish,
        soundEffects,
        powerOnAnimation,
      }}
    >
      <div
        ref={hostRef}
        data-retrodeck-theme={theme}
        {...(atomicAttrs
          ? {
              'data-atomic-shell': atomicAttrs['data-atomic-shell'],
              'data-atomic-circuit': atomicAttrs['data-atomic-circuit'],
              'data-atomic-finish': atomicAttrs['data-atomic-finish'],
              'data-atomic-poweron': powerOnAnimation ? 'true' : 'false',
            }
          : {})}
        className={`wc-theme wc-theme--${theme} ${className}`.trim()}
        style={mergedStyle}
      >
        {children}
      </div>
    </RetroDeckThemeContext.Provider>
  );
};
