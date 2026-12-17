# RetroDeck UI — Primitives Reference

All primitives can be imported individually from `retrodeck-ui` or `retrodeck-ui/primitives`. Make sure to import the stylesheet once in your app entry file:

```tsx
import 'retrodeck-ui/styles.css';
```

---

## 1. Chrome Surfaces & LCD Primitives

### `Window`
Brushed-chrome chassis window with either a navy metallic titlebar (`variant="navy"`) or a chamfered trapezoidal folder tab (`variant="tabbed"`). Defaults to `width: 100%` to fill its parent container unless an explicit `width` is provided.

- **Key Props**: `title: string`, `variant?: 'navy' | 'tabbed'`, `shaded?: boolean`, `onToggleShade?: () => void`, `onMinimize?: () => void`, `onClose?: () => void`, `resizable?: boolean`, `minHeight?: number`, `maxHeight?: number`, `onResizeHeight?: (h: number) => void`, `width?: number | string`

```tsx
<Window title="MONITOR" variant="navy" width={280} onClose={() => {}}>
  <div>Panel content</div>
</Window>
```

### `LcdDisplay`, `PixelDigits`, `LcdMarquee`
Curved convex cobalt dot-matrix glass screen, crisp 5×7 SVG pixel clock/counter digits, and optional scrolling marquee.

```tsx
<LcdDisplay style={{ padding: '6px 8px' }}>
  <PixelDigits value="04:20" pixelSize={2} />
  <LcdMarquee text="CLASSIFIED SYNTH // STREAMING LIVE" animate />
</LcdDisplay>
```

### `Button`, `ChromeButton`, `PillToggle` & `Toggle`
Deep-pressing beveled chrome buttons (`Button` supports semantic `'default' | 'secondary' | 'outline' | 'destructive' | 'ghost'` and hardware `'pill' | 'round' | 'round-sm' | 'square'` variants plus `size?: 'sm' | 'md' | 'lg' | 'icon'`; `ChromeButton` remains an alias) and cobalt-glow / LED-paired toggle pills (`Toggle` supports both `pressed`/`defaultPressed`/`onPressedChange` and `active`/`onChange`).

```tsx
<Button variant="secondary" size="sm" onClick={handleSave}>Save</Button>
<Toggle defaultPressed led>DSP</Toggle>
```

### `HorizontalSlider`, `RangeSlider`, `VerticalSlider`
Pointer, touch, and keyboard (`Arrow`, `Home`, `End`) accessible sliders. Double-click `VerticalSlider` to reset to midpoint.

```tsx
<HorizontalSlider value={vol} min={0} max={100} onChange={setVol} aria-label="Volume" />
<RangeSlider value={band} min={0} max={100} onChange={setBand} aria-label="Frequency range" />
<VerticalSlider value={gain} min={-12} max={12} step={0.5} label="60" aria-label="60 Hz" onChange={setGain} />
```

### `ListBox` & `ChromeScrollbar`
Cobalt/OLED list container with custom grooved chrome scrollbar and `ArrowUp` / `ArrowDown` / `Enter` keyboard support. Each `ListBoxItem` supports `id`, `label` (`ReactNode`), `subtitle?`, `leading?`, `meta?`, and `disabled?`, plus uncontrolled `defaultValue` and `onValueChange`.

```tsx
<ListBox
  items={[
    { id: '1', label: '1. Intro Loop', subtitle: 'Classified Synth', meta: '0:05' },
    { id: '2', label: '2. Night Driver', subtitle: 'Cobalt Echo', meta: '5:22' },
  ]}
  defaultValue="1"
  onSelect={(id) => setActiveId(id)}
/>
```

### `TransportCluster` & `EqCurveDisplay`
Recessed transport button bar (`status?: 'playing' | 'paused' | 'stopped'`, `onPrev`, `onPlay`, `onPause`, `onStop`, `onNext`, `onEject`) and SVG EQ curve visualizer (`bands: number[]`, `preamp?: number`, `enabled?: boolean`).

---

## 2. Core & Layout

### `Card`, `Badge`, `Alert`, `Stack`, `Grid`, `Heading` & `Text`
Standard surface, status, and layout primitives styled with active theme tokens (`Heading` supports `as?: 'h1' | 'h2' | 'h3' | 'h4'`, `size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'`, and `variant?: 'default' | 'oled' | 'pixel' | 'inverted'`; `Text` supports `size?: 'xs' | 'sm' | 'md'` and `variant?: 'default' | 'muted' | 'oled' | 'pixel' | 'inverted'`). In `atomic-plastic`, `Card` also accepts optional `shellColor`, `accentColor`, `displayColor`, `circuitOpacity`, `plasticOpacity`, `plasticFinish`, and `circuit` props (`'handheld-pcb' | 'audio-dsp' | 'motherboard' | 'none' | string`) to customize its translucent housing tint and internal PCB layer per card:

```tsx
<Card variant="lcd" interactive>
  <CardHeader>
    <CardTitle>Digital Dusk</CardTitle>
    <CardDescription>Midnight Vector · 2024</CardDescription>
  </CardHeader>
  <CardContent>
    <Stack direction="row" gap={6} align="center">
      <Badge variant="accent">Synthwave</Badge>
      <Text variant="oled" size="xs">5 tracks</Text>
    </Stack>
  </CardContent>
  <CardFooter>
    <Button size="sm">Queue</Button>
  </CardFooter>
</Card>

<Alert variant="info">
  <AlertTitle>DSP Active</AlertTitle>
  <AlertDescription>24-bit stream ready.</AlertDescription>
</Alert>
```

### `Accordion`, `AccordionItem`, `AccordionTrigger` & `AccordionContent`
Expandable stacked sections (`type?: 'single' | 'multiple'`, `value?: string | string[]`, `defaultValue?: string | string[]`, `collapsible?: boolean`). Supports either `title` prop or compound trigger/content children:

```tsx
<Accordion type="single" defaultValue="routing">
  <AccordionItem value="routing">
    <AccordionTrigger>Signal Routing</AccordionTrigger>
    <AccordionContent>Input -> Preamp -> 10-Band EQ -> Output</AccordionContent>
  </AccordionItem>
</Accordion>
```

### `Collapsible`
Standalone collapsible panel (`title`, `open?`, `defaultOpen?`, `onOpenChange?`).

### `AspectRatio`
Locks nested content to a fixed `ratio` (default `16 / 9`, optional `framed?: boolean`).

### `Avatar`
Framed cobalt badge (`src?`, `alt`, `fallback?`, `size?: 'sm' | 'md' | 'lg'`, `status?: 'online' | 'offline'`).

### `ScrollArea` & `Separator`
- `ScrollArea` (`height?: number`) wraps arbitrary content with `ChromeScrollbar`.
- `Separator` (`orientation?: 'horizontal' | 'vertical'`, `decorative?: boolean`) renders a machined seam groove.

---

## 3. Overlays & Menus

All floating menus, popovers, tooltips, and cards render via `FloatingPortal` (`document.body`) so they are never clipped by parent containers.

### `Dialog`, `Modal` & `AlertDialog`
Modal `Window` overlay with Escape and optional backdrop dismissal (`Modal` is exported as an alias). Supports both controlled `open` and uncontrolled `defaultOpen` + `trigger` props, plus `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`.

```tsx
<Dialog
  trigger={<Button>Preferences</Button>}
  title="PREFERENCES"
  description="Configure audio output."
  footer={<Button>Close</Button>}
/>
```

### `DropdownMenu`, `ContextMenu`, `Menubar`, `NavigationMenu`
- `DropdownMenu`: Button-triggered floating menu (`trigger`, `align?: 'left' | 'right'`) with `DropdownMenuItem` (`onSelect` / `onClick`), `DropdownMenuLabel`, `DropdownMenuSeparator`.
- `ContextMenu`: Right-click anchored menu (`menu`, `children`) with `ContextMenuItem` (`onSelect` / `onClick`), `ContextMenuLabel`, `ContextMenuSeparator`.
- `Menubar`: Horizontal menu bar (`MenubarMenu`, `MenubarItem` with `onSelect` / `onClick`, `MenubarSeparator`) supporting Left/Right arrow switching.
- `NavigationMenu`: Horizontal nav links & expandable submenus (`NavigationMenuItem`, `NavigationMenuLink`).

### `Popover`, `HoverCard`, `Tooltip`
- `Popover`: Click-triggered floating `Window` (`trigger`, `title?`, `width?`, `align?`).
- `HoverCard`: Hover/focus delayed preview `Window` (`trigger`, `openDelay?`, `closeDelay?`).
- `Tooltip`: Compact cobalt badge on hover/focus (`content`, `side?: 'top' | 'bottom'`).

### `ToastProvider`, `useToast`, `Toast`
Wrap your app in `<ToastProvider>` and trigger non-intrusive notifications with `useToast()`:

```tsx
const { toast } = useToast();
toast({ title: 'SAVED', description: 'Preset stored.', actionLabel: 'Undo', onAction: undo });
```

---

## 4. Forms, Selection & Navigation

### `Checkbox`, `Switch`, `RadioGroup`, `RadioGroupItem`, `ToggleGroup`
- `Checkbox`: Supports `checked: boolean | 'indeterminate'` and `onCheckedChange`.
- `Switch`: Binary pill switch (`checked`, `onCheckedChange`, `label?`).
- `RadioGroup` & `RadioGroupItem`: Blue-LED indicator sockets with `ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown` cycling.
- `ToggleGroup`: `type?: 'single' | 'multiple'` pill group inside a recessed trough.

### `Select`
Custom chrome dropdown picker (`value`, `onValueChange`, `options: { value, label, disabled? }[]`).

### `Form`, `FormField`, `FormMessage`, `FormSubmit`, `Label`, `Input`
Zero-dependency form validation (`required`, `minLength`, `maxLength`, `pattern`, `validate`):

```tsx
<Form onSubmit={(values) => console.log(values)}>
  <FormField
    name="station"
    label="Station ID"
    rules={{ required: 'Station ID is required', minLength: { value: 3, message: 'Min 3 chars' } }}
  />
  <FormSubmit>Save</FormSubmit>
</Form>
```

### `OneTimePasswordField` & `PasswordToggleField`
- `OneTimePasswordField`: Segmented cobalt LCD slots (`value`, `onChange`, `length?`, `masked?`) with auto-advance, Backspace step-back, arrow keys, and full-code paste.
- `PasswordToggleField`: Cobalt LCD input with built-in reveal toggle button.

### `Tabs` & `Progress` & `Toolbar`
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`: Chamfered trapezoidal folder tabs merging seamlessly into the active body.
- `Progress`: `value`, `max?`, `segmented?: boolean`.
- `Toolbar`, `ToolbarButton`, `ToolbarSeparator`, `ToolbarLink`: Roving Left/Right keyboard focus across grouped controls.

---

## 5. Theming (`RetroDeckTheme` & CSS Tokens)

Switch between built-in themes (`"classified"` | `"liquid-mint"` | `"studio-hifi"` | `"atomic-plastic"`) at any subtree with `RetroDeckTheme`:

```tsx
import { RetroDeckTheme, Card } from 'retrodeck-ui/primitives';

<RetroDeckTheme
  theme="atomic-plastic"
  shellColor="glacier-blue"
  accentColor="amber"
  displayColor="#ffd570"
  circuit="handheld-pcb"
  circuitOpacity={0.85}
  plasticOpacity={0.62}
  plasticFinish="crystal"
>
  <App />
  <Card circuit="audio-dsp">Custom circuit per Card</Card>
  <Card circuit="https://example.com/my-pcb.jpg" plasticFinish="frosted">Custom PCB photo</Card>
</RetroDeckTheme>;
```

When `theme="liquid-mint"`, `AudioPlayer` renders `LiquidMintPod`; when `theme="studio-hifi"`, `AudioPlayer` renders `StudioHiFiDeck`; and when `theme="atomic-plastic"`, `AudioPlayer` renders the translucent polycarbonate `AtomicHandheld` console (defaulting to `'atomic-emerald'`, or accepting `'atomic-grape'`, `'glacier-blue'`, `'lime-reactor'`, `'tangerine'`, `'smoke'`, or any CSS color via `shellColor`). You can separate illumination LEDs (`accentColor`) and LCD readout colors (`displayColor`: `'amber'`, `'mint'`, `'crimson'`, `'ice-blue'`, `'warm-white'`, or CSS hex), switch material finishes via `plasticFinish` (`'crystal'`, `'frosted'`, `'solid-abs'`), dial transparency via `plasticOpacity` and `circuitOpacity`, and use `circuit` (`'handheld-pcb'`, `'audio-dsp'`, `'motherboard'`, `'none'`, or any custom image URL) on `RetroDeckTheme`, `Card`, `Window`, or `AtomicHandheld`. Portals (`Select`, `DropdownMenu`, `Dialog`, `Popover`, `Toast`, `Tooltip`, etc.) automatically inherit every active theme customization.

You can also override any `--wc-*` variable from `retrodeck-ui/tokens.css` on `:root` or a wrapper container to build custom skins:

```css
.my-amber-theme {
  --wc-lcd-bg-top: #261404;
  --wc-lcd-bg-mid: #592f08;
  --wc-lcd-bg-bot: #2b1603;
  --wc-cobalt-top: #eb8a2f;
  --wc-cobalt-mid: #b85c0b;
  --wc-cobalt-bot: #733603;
}
```
