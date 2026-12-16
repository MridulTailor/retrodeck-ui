# retrodeck-ui

A lightweight, zero-runtime-dependency, skinnable React UI library featuring retro hardware chrome, curved cobalt dot-matrix LCDs, chamfered folder tabs, and accessible modular primitives.

*Clean-room implementation built from scratch in TypeScript and CSS. Not affiliated with or endorsed by any third-party media player brand.*

<p align="center">
  <img src="https://raw.githubusercontent.com/MridulTailor/retrodeck-ui/e466785/docs/assets/retrodeck-hero.png" alt="RetroDeck UI — Multi-Theme Skinnable Hardware React UI Library (Classified Chrome & Liquid Mint)" width="100%" />
</p>

<p align="center">
  <a href="https://mridultailor.github.io/retrodeck-ui/"><strong>Launch Live Interactive Playground &rarr;</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://github.com/MridulTailor/retrodeck-ui/blob/main/docs/PRIMITIVES.md"><strong>Primitives API Docs</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://www.npmjs.com/package/retrodeck-ui"><strong>npm Package</strong></a>
</p>

## Features

- **Zero Runtime Dependencies**: Only `react` and `react-dom` peer dependencies. No CSS-in-JS runtime or external icon pack bloat.
- **Two Built-In Hardware Themes**:
  - **Classified Chrome (`classified`)**: Early-2000s brushed steel chrome, chamfered folder tabs, curved cobalt dot-matrix LCDs, and blue LEDs.
  - **Liquid Mint (`liquid-mint`)**: Glossy sculpted silver mercury chrome, cursor-reactive lighting (`--rd-lx`, `--rd-ly`), recessed stationary metal sockets with pressable piano-black obsidian caps, and glowing mint VFD optics (plus the sculpted pebble `LiquidMintPod` deck).
- **Skinnable Design Tokens**: Powered by CSS custom properties (`--wc-*`) in `tokens.css` so additional retro skins can be swapped cleanly.
- **Two-Tier Modularity**:
  - **Primitives (`retrodeck-ui/primitives`)**:
    - Theming & Chrome: `RetroDeckTheme`, `useRetroDeckTheme`, `RETRODECK_THEMES`, `Window`, `LcdDisplay`, `PixelDigits`, `LcdMarquee`, `ChromeButton`, `PillToggle`, `HorizontalSlider`, `RangeSlider`, `VerticalSlider`, `EqCurveDisplay`, `ChromeScrollbar`, `ListBox`, `TransportCluster`, and SVG pixel icons.
    - Core & Layout: `Accordion`, `AspectRatio`, `Avatar`, `Collapsible`, `ScrollArea`, `Separator`.
    - Overlays & Menus: `AlertDialog`, `ContextMenu`, `Dialog`, `DropdownMenu`, `HoverCard`, `Menubar`, `NavigationMenu`, `Popover`, `ToastProvider` / `useToast` / `Toast`, `Tooltip`.
    - Forms, Navigation & Status: `Checkbox`, `Form` / `FormField` / `FormMessage` / `FormSubmit`, `Input`, `Label`, `OneTimePasswordField`, `PasswordToggleField`, `Progress`, `RadioGroup` / `RadioGroupItem`, `Select`, `Switch`, `Tabs`, `ToggleGroup`, `Toolbar`.
  - **Composed Player Modules (`retrodeck-ui/player`)**: `AudioPlayer`, `LiquidMintPod`, `EqualizerPanel`, `PlaylistPanel`, `PlayerStack`, and `DEFAULT_EQ_PRESETS`.
- **Accessible**: Keyboard navigation (`Arrow` / `Home` / `End` / `Escape`) across sliders, lists, radio groups, toolbars, menubars, menus, and dialogs.

## Installation

```bash
npm install retrodeck-ui
```

Import the stylesheet once at your app entry point:

```tsx
import 'retrodeck-ui/styles.css';
```

## Quick Start

### Composed Audio Deck

```tsx
import 'retrodeck-ui/styles.css';
import { PlayerStack } from 'retrodeck-ui';

export function MyDeck() {
  return (
    <PlayerStack
      player={{
        title: 'AUDIO PLAYER',
        trackTitle: '1. Classified Synth - Intro Loop',
        duration: 120,
      }}
      equalizer={{ enabled: true }}
      playlist={{
        tracks: [
          { id: '1', artist: 'Classified Synth', title: 'Intro Loop', durationSeconds: 120 },
        ],
      }}
    />
  );
}
```

### Standalone Primitives

```tsx
import 'retrodeck-ui/styles.css';
import {
  Window,
  LcdDisplay,
  PixelDigits,
  PillToggle,
  VerticalSlider,
  ListBox,
} from 'retrodeck-ui/primitives';

export function RetroRack() {
  return (
    <Window title="SYSTEM RACK" variant="navy" width={300}>
      <LcdDisplay style={{ padding: '6px 8px' }}>
        <PixelDigits value="42:08" />
      </LcdDisplay>
      <PillToggle active led onChange={() => {}}>
        ONLINE
      </PillToggle>
      <VerticalSlider value={4} min={-12} max={12} label="GAIN" aria-label="Gain" onChange={() => {}} />
      <ListBox items={[{ id: '1', label: 'Channel A', meta: 'OK' }]} activeId="1" />
    </Window>
  );
}
```

### Theme Switching (`Classified Chrome` / `Liquid Mint`)

Wrap your app or deck in `RetroDeckTheme` (`retrodeck-ui/styles.css` bundles both themes):

```tsx
import 'retrodeck-ui/styles.css';
import { RetroDeckTheme } from 'retrodeck-ui/primitives';
import { PlayerStack } from 'retrodeck-ui';

export function MintDeck() {
  return (
    <RetroDeckTheme theme="liquid-mint">
      <PlayerStack />
    </RetroDeckTheme>
  );
}
```

Or import only the standalone theme CSS via `retrodeck-ui/themes/liquid-mint.css` or `retrodeck-ui/themes/classified.css`.

## Documentation

See the full **[Primitives API & Usage Guide](https://github.com/MridulTailor/retrodeck-ui/blob/main/docs/PRIMITIVES.md)** for props, keyboard interactions, theming tokens, and examples for every component.

## Scripts

- `npm run dev` — Launch the interactive demo playground (Web Audio synth + live 10-band EQ + local audio file loader)
- `npm run build` — Build tree-shakeable ESM/CJS bundles, CSS, and TypeScript `.d.ts` declarations into `dist/`
- `npm run build:demo` — Build the static demo showcase into `demo/demo-dist/`
- `npm run test` — Run the Vitest + Testing Library test suite
- `npm run typecheck` — Run strict TypeScript typechecking

## License

MIT — see [LICENSE](https://github.com/MridulTailor/retrodeck-ui/blob/main/LICENSE) and [THIRD_PARTY_NOTICES.md](https://github.com/MridulTailor/retrodeck-ui/blob/main/THIRD_PARTY_NOTICES.md).
