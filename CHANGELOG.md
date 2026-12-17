# Changelog

All notable changes to `retrodeck-ui` will be documented in this file.

## [1.3.0] - 2026-12-17

### Added
- **`Atomic Plastic` Theme (`atomic-plastic`)**: 1990s translucent injection-molded polycarbonate shells (`Atomic Emerald`, `Atomic Grape`, `Glacier Blue`, `Lime Reactor`, `Tangerine`, `Smoke`, or custom hex via `shellColor`), three surface finishes (`crystal`, `frosted`, `solid-abs`), interchangeable internal circuit boards (`handheld-pcb`, `audio-dsp`, `motherboard`, `none`, or custom URL via `circuit`), independent LED/LCD hues (`accentColor`, `displayColor`), `circuitOpacity`/`plasticOpacity` sliders, optional synthesized tactile audio (`soundEffects`, `playPlasticClick`), and the `AtomicHandheld` player console with 3 built-in 2D games (`Viper-89`, `Bricks`, `Meteor`) (`retrodeck-ui/themes/atomic-plastic.css`).
- **Typography & Semantic Variant Upgrades**: Added `size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'` and `variant="inverted"` on `Heading`, `variant="inverted"` on `Text`, plus full semantic differentiation (`default`, `secondary`, `outline`, `destructive`, `ghost`) for `Button` and `Alert` across all four themes.
- **Interactive Demo Enhancements (`demo/`)**: Added header quick-install copy toolbar, GitHub/npm/Primitives Docs links, live `JSX Code` tab reflecting current theme & Atomic Plastic configuration, custom PCB URL & full LCD color controls, semantic `Button`/`Alert`/`Badge`/`Card` showcases, and dynamic theme suite titles.

### Fixed
- Made `Window` default to fluid `width: 100%` (while preserving `275px` width on composed player modules) so grid and flex layouts work out of the box without manual width overrides.
- Added `onClick` support alongside `onSelect` on `MenubarItem`, `DropdownMenuItem`, and `ContextMenuItem`, and updated `ToolbarButton` to inherit `ButtonProps` (`size="icon"` support).
- Fixed automatic dark-surface typography & outline `Badge` contrast inside `Card variant="lcd"`, `ScrollArea`, `AccordionContent`, and `Collapsible` across `Classified Chrome`, `Liquid Mint`, `Studio Hi-Fi`, and `Atomic Plastic`.
- Skinned `Accordion` and `Collapsible` natively for `Studio Hi-Fi`, deepened `Studio Hi-Fi` active illuminated button text contrast, fixed `Liquid Mint` `.wc-recess` corner clipping & `Alert` contrast, fixed `Atomic Plastic` `size="icon"` button padding, tightened `Avatar size="sm"` fit, and kept open `ToastProvider` notifications synced with active theme switches.

## [1.2.0] - 2026-12-16

### Added
- **`Studio Hi-Fi` Theme (`studio-hifi`)**: Matte anodized brushed aluminum rackmount faceplates with curved outer rack rails, corner screw cutouts, top alignment pinholes, lifted smoked-glass OLED displays, engraved slider tick rulers, EQ divider studs, shiny stationary mercury collars around conical-well buttons and knobs, backlit underlit glyphs, and `StudioHiFiDeck` player (`retrodeck-ui/themes/studio-hifi.css`).
- **`JogDial` Primitive**: Rotary jog/scrub wheel supporting continuous angular drag, fine center vertical drag, mouse-wheel scrolling, and keyboard arrows/`PageUp`/`PageDown`/`Home`/`End`, themed across `classified`, `liquid-mint`, and `studio-hifi`.
- **Standard Layout, Surface & Feedback Primitives**: Added `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`), `Button`, `Badge`, `Alert` (`AlertTitle`, `AlertDescription`), `Toggle`, `Stack`, `Grid`, `Heading`, `Text`, and `Modal` alias alongside existing modular primitives.
- **Improved Ergonomics & Type Definitions**: Added compound `AccordionTrigger`/`AccordionContent`, uncontrolled `defaultValue`/`defaultChecked` support across interactive primitives, richer `ListBox` item metadata/badges/actions, automatic theme inheritance in `ToastProvider` portals, raised convex `.wc-lcd` styling, and TypeScript declarations (`dist/styles.d.ts`) for CSS entrypoints.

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
