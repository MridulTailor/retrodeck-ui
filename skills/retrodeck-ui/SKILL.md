---
name: retrodeck-ui
description: Use when building React interfaces with retrodeck-ui (brushed chrome, Liquid Mint, Studio Hi-Fi rack, or Atomic Plastic translucent 90s components, LCD displays, jog dials, or composed audio/handheld decks).
---

# RetroDeck UI Usage Skill

## Mandatory Setup

1. Install package (zero runtime dependencies beyond `react` and `react-dom` >= 18):
   ```bash
   npm install retrodeck-ui
   ```
2. Import the stylesheet **once** in the app entry point:
   ```tsx
   import 'retrodeck-ui/styles.css';
   ```
3. Wrap the root or target subtree in `<RetroDeckTheme theme="..." />` and optionally `<ToastProvider>` when using `useToast()`.

## Theme Selection Rules

Never override hardware chrome with custom gradient/border hacks when switching themes cleanly is enough:
- `"classified"` — Brushed steel chrome, navy titlebars, cobalt dot-matrix LCDs
- `"liquid-mint"` — Mercury silver chrome, cursor-reactive lighting, piano obsidian caps, mint VFD (`LiquidMintPod`)
- `"studio-hifi"` — Matte brushed aluminum rackmount panels, OLED clock, rotary jog dials (`StudioHiFiDeck`)
- `"atomic-plastic"` — Translucent 1990s polycarbonate shells with visible PCBs, finish variants (`crystal` | `frosted` | `solid-abs`), and `AtomicHandheld` playable 2D Game Pak / Audio pod

For per-card or per-window Atomic Plastic material customization:
```tsx
<Card
  shellColor="glacier-blue"
  accentColor="amber"
  circuit="audio-dsp"
  plasticFinish="crystal"
>
  ...
</Card>
```

## Imports

- UI Primitives: `import { RetroDeckTheme, Window, Card, Button, LcdDisplay, PixelDigits, JogDial, ListBox, Tabs, Dialog, Select, Form, FormField } from 'retrodeck-ui/primitives';`
- Audio / Handheld Decks: `import { PlayerStack, AudioPlayer, EqualizerPanel, PlaylistPanel, AtomicHandheld } from 'retrodeck-ui/player';`
- Convenience root (`retrodeck-ui`) re-exports both primitives and player modules.

## Common Guardrails

- Prefer semantic `Button` variants (`default`, `secondary`, `outline`, `destructive`, `ghost`) or classic hardware variants (`pill`, `round`, `round-sm`, `square`).
- Wrap multi-panel layouts cleanly with `Window`, `Card`, `Stack`, and `Grid` rather than reimplementing borders manually.
- Double-clicking `VerticalSlider` resets it to midpoint (`0 dB`).
- Full reference resides in `node_modules/retrodeck-ui/docs/PRIMITIVES.md` or `node_modules/retrodeck-ui/llms-full.txt`.
