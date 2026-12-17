import React from 'react';
import type { Preview } from '@storybook/react-vite';
import 'retrodeck-ui/styles.css';
import { retrodeckTheme } from './theme';
import {
  ATOMIC_SHELL_PRESETS,
  RetroDeckTheme,
  ToastProvider,
  resolveAtomicShellTokens,
  type AtomicAccentColor,
  type AtomicCircuit,
  type AtomicPlasticFinish,
  type AtomicShellColor,
  type RetroDeckThemeName,
} from 'retrodeck-ui';

const SHELL_OPTIONS = ATOMIC_SHELL_PRESETS.map((preset) => ({
  value: preset.id,
  title: preset.name,
}));

function getCanvasBackground(
  theme: RetroDeckThemeName,
  shellColor: AtomicShellColor
): string {
  switch (theme) {
    case 'liquid-mint':
      return 'radial-gradient(circle at 50% 0%, #172722 0%, #0b1110 70%)';
    case 'studio-hifi':
      return 'radial-gradient(circle at 50% 0%, #1a1f28 0%, #0b0d11 72%)';
    case 'atomic-plastic': {
      const tokens = resolveAtomicShellTokens(shellColor);
      return `radial-gradient(circle at 50% 0%, color-mix(in srgb, ${tokens.recessed} 78%, #000) 0%, #070b08 75%)`;
    }
    case 'classified':
    default:
      return 'radial-gradient(circle at 50% 0%, #142038 0%, #090e17 72%)';
  }
}

const preview: Preview = {
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Active RetroDeck hardware skin',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'classified', title: 'Classified Chrome' },
          { value: 'liquid-mint', title: 'Liquid Mint' },
          { value: 'studio-hifi', title: 'Studio Hi-Fi' },
          { value: 'atomic-plastic', title: 'Atomic Plastic' },
        ],
        dynamicTitle: true,
      },
    },
    atomicShell: {
      name: 'Atomic Shell',
      description: 'Shell tint (Atomic Plastic theme)',
      toolbar: {
        title: 'Shell',
        icon: 'circle',
        items: SHELL_OPTIONS,
        dynamicTitle: true,
      },
    },
    atomicFinish: {
      name: 'Resin Finish',
      description: 'Plastic finish (Atomic Plastic theme)',
      toolbar: {
        title: 'Finish',
        icon: 'mirror',
        items: [
          { value: 'crystal', title: 'Crystal' },
          { value: 'frosted', title: 'Frosted' },
          { value: 'solid-abs', title: 'Solid ABS' },
        ],
        dynamicTitle: true,
      },
    },
    atomicCircuit: {
      name: 'PCB Circuit',
      description: 'Internal PCB artwork (Atomic Plastic theme)',
      toolbar: {
        title: 'PCB',
        icon: 'cpu',
        items: [
          { value: 'handheld-pcb', title: 'Handheld PCB' },
          { value: 'audio-dsp', title: 'Audio DSP' },
          { value: 'motherboard', title: 'Logic Bus' },
          { value: 'none', title: 'Clear Resin' },
        ],
        dynamicTitle: true,
      },
    },
    atomicGlow: {
      name: 'LED Glow',
      description: 'LED & LCD illumination (Atomic Plastic theme)',
      toolbar: {
        title: 'Glow',
        icon: 'lightning',
        items: [
          { value: 'auto', title: 'Match Shell' },
          { value: 'amber', title: 'Amber' },
          { value: 'mint', title: 'Mint' },
          { value: 'crimson', title: 'Crimson' },
          { value: 'ice-blue', title: 'Ice Blue' },
          { value: 'warm-white', title: 'Warm White' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'classified',
    atomicShell: 'atomic-emerald',
    atomicFinish: 'crystal',
    atomicCircuit: 'handheld-pcb',
    atomicGlow: 'auto',
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      theme: retrodeckTheme,
      toc: true,
    },
    controls: {
      matchers: {
        color: /(background|color|ShellColor|AccentColor|DisplayColor)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const fixedTheme = context.parameters?.retroDeck?.fixedTheme as
        | RetroDeckThemeName
        | undefined;
      const activeTheme = (fixedTheme ??
        (context.globals.theme as RetroDeckThemeName) ??
        'classified') as RetroDeckThemeName;
      const shellColor = (context.globals.atomicShell as AtomicShellColor) ?? 'atomic-emerald';
      const plasticFinish = (context.globals.atomicFinish as AtomicPlasticFinish) ?? 'crystal';
      const circuit = (context.globals.atomicCircuit as AtomicCircuit) ?? 'handheld-pcb';
      const rawGlow = (context.globals.atomicGlow as string) ?? 'auto';
      const accentColor: AtomicAccentColor | undefined =
        rawGlow === 'auto' ? undefined : rawGlow;

      const isDocsView = context.viewMode === 'docs';

      return (
        <RetroDeckTheme
          theme={activeTheme}
          shellColor={shellColor}
          accentColor={accentColor}
          circuit={circuit}
          plasticFinish={plasticFinish}
          circuitOpacity={0.85}
          plasticOpacity={0.55}
        >
          <ToastProvider>
            <div
              style={{
                background: getCanvasBackground(activeTheme, shellColor),
                padding: isDocsView ? '24px' : '32px',
                borderRadius: isDocsView ? '8px' : undefined,
                minHeight: isDocsView ? undefined : '100vh',
                width: '100%',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--wc-ink)',
              }}
            >
              <Story />
            </div>
          </ToastProvider>
        </RetroDeckTheme>
      );
    },
  ],
};

export default preview;
