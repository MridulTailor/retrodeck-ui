import React, { createContext, useContext, useEffect, useRef } from 'react';

export type RetroDeckThemeName = 'classified' | 'liquid-mint' | 'studio-hifi';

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
] as const;

interface ThemeContextValue {
  theme: RetroDeckThemeName;
}

const RetroDeckThemeContext = createContext<ThemeContextValue>({ theme: 'classified' });

export function useRetroDeckTheme(): RetroDeckThemeName {
  return useContext(RetroDeckThemeContext).theme;
}

export function resolveElementTheme(
  el: HTMLElement | null | undefined,
  fallback: RetroDeckThemeName = 'classified'
): RetroDeckThemeName {
  if (!el) return fallback;
  const host = el.closest<HTMLElement>('[data-retrodeck-theme]');
  const attr = host?.getAttribute('data-retrodeck-theme');
  if (attr === 'liquid-mint' || attr === 'studio-hifi' || attr === 'classified') {
    return attr;
  }
  return fallback;
}

export interface RetroDeckThemeProps {
  theme?: RetroDeckThemeName;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const RetroDeckTheme: React.FC<RetroDeckThemeProps> = ({
  theme = 'classified',
  className = '',
  style,
  children,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);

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

  return (
    <RetroDeckThemeContext.Provider value={{ theme }}>
      <div
        ref={hostRef}
        data-retrodeck-theme={theme}
        className={`wc-theme wc-theme--${theme} ${className}`.trim()}
        style={style}
      >
        {children}
      </div>
    </RetroDeckThemeContext.Provider>
  );
};
