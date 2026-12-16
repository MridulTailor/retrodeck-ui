# Changelog

All notable changes to `retrodeck-ui` will be documented in this file.

## [1.1.0] - 2026-12-16

### Added
- **Liquid Mint Theme (`liquid-mint`)**: Sculpted liquid mercury metallic surfaces with cursor-reactive dynamic specular highlights (`--rd-lx`, `--rd-ly`), piano-black obsidian faceplates, curve-mounted convex VFD optics, and `#4ff5cb` mint glow indicators.
- **`RetroDeckTheme` & Theme Hooks**: Added `RetroDeckTheme`, `useRetroDeckTheme`, `resolveElementTheme`, and `RETRODECK_THEMES` to `retrodeck-ui/primitives` for declarative theme switching (`"classified"` | `"liquid-mint"`), plus `retrodeck-ui/themes/liquid-mint.css` and `retrodeck-ui/themes/classified.css` exports.
- **`LiquidMintPod`**: New sculpted asymmetric pebble `AudioPlayer` hardware chassis with knurled rotary volume ring, 7-segment VFD clock, dot-matrix analyzer, VU meters, and stationary chrome sockets with pressable glossy obsidian domes.
- **Stationary Chrome Sockets & Glossy Obsidian Caps**: Updated `ChromeButton` (`round` / `round-sm`), `PillToggle`, `Window` titlebar controls, and `RadioGroupItem` so outer machined metal collars remain anchored while inner obsidian domes depress on click in Liquid Mint.

## [1.0.0] - 2026-12-16

### Added
- **Classified Chrome Theme**: Brushed metallic chrome surfaces, deep bevels, curved convex cobalt dot-matrix LCD screens, chamfered trapezoidal folder tabs, blue-LED jewel indicators, and bundled Silkscreen pixel typography.
- **Modular Primitives (`retrodeck-ui/primitives`)**: `Window`, `LcdDisplay`, `PixelDigits`, `LcdMarquee`, `ChromeButton`, `PillToggle`, `HorizontalSlider`, `RangeSlider`, `VerticalSlider`, `EqCurveDisplay`, `ChromeScrollbar`, `ListBox`, `TransportCluster`, `Accordion`, `Collapsible`, `AspectRatio`, `Avatar`, `ScrollArea`, `Separator`, `AlertDialog`, `Dialog`, `ContextMenu`, `DropdownMenu`, `HoverCard`, `Menubar`, `NavigationMenu`, `Popover`, `ToastProvider` / `useToast` / `Toast`, `Tooltip`, `Checkbox`, `Form`, `Label`, `Input`, `OneTimePasswordField`, `PasswordToggleField`, `Progress`, `RadioGroup`, `Select`, `Switch`, `Tabs`, `ToggleGroup`, `Toolbar`.
- **Composed Audio Deck (`retrodeck-ui/player`)**: `AudioPlayer`, `EqualizerPanel`, `PlaylistPanel`, `PlayerStack`, and `DEFAULT_EQ_PRESETS`.
- **Documentation & Demo**: Interactive Web Audio synth + 10-band EQ playground (`demo/`) and API reference (`docs/PRIMITIVES.md`).
