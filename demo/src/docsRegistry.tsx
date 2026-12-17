import React, { useState } from 'react';
import {
  ATOMIC_PLASTIC_FINISHES,
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertDialog,
  AlertTitle,
  AspectRatio,
  AtomicHandheld,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Collapsible,
  ContextMenu,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  Dialog,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  EqCurveDisplay,
  Form,
  FormField,
  FormSubmit,
  Grid,
  HorizontalSlider,
  HoverCard,
  Input,
  JogDial,
  Label,
  LcdDisplay,
  LcdMarquee,
  ListBox,
  OneTimePasswordField,
  PasswordToggleField,
  PillToggle,
  PixelDigits,
  PlusIcon,
  Popover,
  Progress,
  RadioGroup,
  RadioGroupItem,
  RangeSlider,
  ScrollArea,
  Select,
  Separator,
  Stack,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Toggle,
  ToggleGroup,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  Tooltip,
  TransportCluster,
  VerticalSlider,
  Window,
  useToast,
} from 'retrodeck-ui';

export interface PropDoc {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
}

export interface ComponentDocEntry {
  id: string;
  title: string;
  category: 'Getting Started' | 'Theming' | 'Chrome & LCD' | 'Controls & Knobs' | 'Forms & Auth' | 'Layout & Overlays' | 'Player Decks';
  importPath: 'retrodeck-ui' | 'retrodeck-ui/primitives' | 'retrodeck-ui/player';
  summary: string;
  code: string;
  props: PropDoc[];
  renderPreview: () => React.ReactNode;
}

const WindowPreview: React.FC = () => {
  const [shaded, setShaded] = useState(false);
  return (
    <Grid columns={2} gap={12}>
      <Window title="MONITOR // NAVY" variant="navy" shaded={shaded} onToggleShade={() => setShaded((s) => !s)} width="100%">
        <Text size="sm">Brushed chassis frame with shade &amp; resize support.</Text>
      </Window>
      <Window title="EQUALIZER // TAB" variant="tabbed" width="100%" showMinimize={false}>
        <Text size="sm">Chamfered folder-tab titlebar for stacked panels.</Text>
      </Window>
    </Grid>
  );
};

const LcdPreview: React.FC = () => {
  const [enabled, setEnabled] = useState(true);
  return (
    <Stack direction="column" gap={10}>
      <LcdDisplay style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <PixelDigits value="04:20" pixelSize={2} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <LcdMarquee text="CLASSIFIED SYNTH // STREAMING 192 KBPS LIVE" animate />
          <Text size="xs" variant="oled" style={{ marginTop: 3 }}>
            SIGNAL LOCKED · 44 KHZ
          </Text>
        </div>
      </LcdDisplay>
      <Stack direction="row" gap={12} align="center">
        <div style={{ flex: 1 }}>
          <LcdDisplay style={{ padding: 8 }}>
            <EqCurveDisplay bands={[4, 2, 0, -2, -1, 1, 3, 5, 6, 4]} preamp={1} enabled={enabled} />
          </LcdDisplay>
        </div>
        <Toggle pressed={enabled} onPressedChange={setEnabled} led>
          EQ
        </Toggle>
      </Stack>
    </Stack>
  );
};

const TransportAndListPreview: React.FC = () => {
  const [status, setStatus] = useState<'playing' | 'paused' | 'stopped'>('playing');
  const [selected, setSelected] = useState('t1');
  return (
    <Stack direction="column" gap={10}>
      <TransportCluster
        status={status}
        onPlay={() => setStatus('playing')}
        onPause={() => setStatus('paused')}
        onStop={() => setStatus('stopped')}
        onPrev={() => {}}
        onNext={() => {}}
        onEject={() => {}}
      />
      <ListBox
        items={[
          { id: 't1', label: '01. Night Driver', subtitle: 'Cobalt Echo', meta: '05:22' },
          { id: 't2', label: '02. Phosphor Drift', subtitle: 'VFD Telemetry', meta: '04:08' },
          { id: 't3', label: '03. Clear Shell 98', subtitle: 'Atomic Synth', meta: '03:45' },
        ]}
        value={selected}
        onValueChange={setSelected}
        height={88}
        aria-label="Sample track list"
      />
    </Stack>
  );
};

const ButtonPreview: React.FC = () => {
  const [dsp, setDsp] = useState(true);
  return (
    <Stack direction="column" gap={10}>
      <Stack direction="row" gap={8} wrap>
        <Button variant="default">Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="ghost">Ghost</Button>
        <Button size="icon" variant="secondary" aria-label="Add">
          <PlusIcon size={10} />
        </Button>
      </Stack>
      <Stack direction="row" gap={8} align="center" wrap>
        <Button variant="pill" size="sm">Pill SM</Button>
        <Button variant="square">SQ</Button>
        <Toggle pressed={dsp} onPressedChange={setDsp} led>
          DSP Active
        </Toggle>
        <PillToggle defaultActive led>
          Repeat
        </PillToggle>
      </Stack>
    </Stack>
  );
};

const SlidersAndJogPreview: React.FC = () => {
  const [vol, setVol] = useState(72);
  const [band, setBand] = useState<[number, number]>([25, 76]);
  const [fader, setFader] = useState(4);
  const [frame, setFrame] = useState(48);
  return (
    <Grid columns={2} gap={14}>
      <Stack direction="column" gap={10}>
        <Text size="xs" variant="muted">Gain: {vol}%</Text>
        <HorizontalSlider value={vol} min={0} max={100} onChange={setVol} aria-label="Gain" />
        <Text size="xs" variant="muted">Passband: {band[0]}–{band[1]}%</Text>
        <RangeSlider value={band} min={0} max={100} onChange={setBand} aria-label="Passband" />
      </Stack>
      <Stack direction="row" gap={14} align="center" justify="center">
        <VerticalSlider value={fader} min={-12} max={12} label="EQ" height={72} onChange={setFader} aria-label="EQ Band" />
        <JogDial value={frame} min={0} max={240} unitsPerRevolution={48} size={54} onChange={setFrame} aria-label="Shuttle dial" />
        <LcdDisplay style={{ padding: '6px 10px' }}>
          <PixelDigits value={`${String(Math.floor(frame / 24)).padStart(2, '0')}:${String(frame % 24).padStart(2, '0')}`} pixelSize={2} />
        </LcdDisplay>
      </Stack>
    </Grid>
  );
};

const SelectionPreview: React.FC = () => {
  const [checked, setChecked] = useState<boolean | 'indeterminate'>('indeterminate');
  const [switched, setSwitched] = useState(true);
  const [clock, setClock] = useState('48k');
  const [driver, setDriver] = useState('directsound');
  const [flags, setFlags] = useState<string[]>(['limiter']);
  return (
    <Stack direction="column" gap={10}>
      <Stack direction="row" gap={16} wrap>
        <Checkbox checked={checked} onCheckedChange={setChecked} label="ReplayGain" />
        <Switch checked={switched} onCheckedChange={setSwitched} label="Limiter" />
      </Stack>
      <Stack direction="row" gap={12} align="center" wrap>
        <Select
          value={driver}
          onValueChange={setDriver}
          options={[
            { value: 'directsound', label: 'DirectSound 44.1 kHz' },
            { value: 'wasapi', label: 'WASAPI Exclusive' },
            { value: 'coreaudio', label: 'CoreAudio DAC' },
          ]}
        />
        <ToggleGroup
          type="multiple"
          value={flags}
          onValueChange={(next) => setFlags(Array.isArray(next) ? next : [next])}
          options={[
            { value: 'limiter', label: 'LIM' },
            { value: 'dither', label: 'DITHER' },
            { value: 'mono', label: 'MONO' },
          ]}
        />
      </Stack>
      <RadioGroup value={clock} onValueChange={setClock} orientation="horizontal">
        <RadioGroupItem value="44k" label="44.1 kHz" />
        <RadioGroupItem value="48k" label="48 kHz" />
        <RadioGroupItem value="96k" label="96 kHz" />
      </RadioGroup>
    </Stack>
  );
};

const FormsPreview: React.FC = () => {
  const { toast } = useToast();
  const [otp, setOtp] = useState('5501');
  return (
    <Form
      onSubmit={(vals) =>
        toast({ title: 'AUTHENTICATED', description: `Saved station ${vals.station} · OTP ${otp}` })
      }
    >
      <Stack direction="column" gap={8}>
        <FormField
          name="station"
          label="Station ID"
          defaultValue="classified-fm"
          rules={{ required: 'Required', minLength: { value: 3, message: 'Min 3 chars' } }}
        />
        <div>
          <Label htmlFor="docs-stream-key" required>Stream Key</Label>
          <PasswordToggleField id="docs-stream-key" defaultValue="retro-chrome-98" />
        </div>
        <div>
          <Label>Hardware PIN</Label>
          <OneTimePasswordField value={otp} onChange={setOtp} length={6} />
        </div>
        <div>
          <Label htmlFor="docs-relay">Relay Endpoint</Label>
          <Input id="docs-relay" defaultValue="stream.local:8000" />
        </div>
        <div>
          <FormSubmit>Verify &amp; Save</FormSubmit>
        </div>
      </Stack>
    </Form>
  );
};

const CardAndLayoutPreview: React.FC = () => (
  <Stack direction="column" gap={12}>
    <Grid columns={2} gap={10}>
      <Card interactive circuit="audio-dsp">
        <CardHeader>
          <Stack direction="row" justify="between" align="center">
            <CardTitle>Audio DSP</CardTitle>
            <Badge variant="accent">DAC-96K</Badge>
          </Stack>
          <CardDescription>Auto-styled hardware surface</CardDescription>
        </CardHeader>
        <CardContent>
          <Text size="xs">Supports shellColor, circuit, and plasticFinish overrides.</Text>
        </CardContent>
        <CardFooter>
          <Button size="sm" variant="secondary">Inspect</Button>
        </CardFooter>
      </Card>
      <Card variant="lcd" circuit="motherboard">
        <CardHeader>
          <Stack direction="row" justify="between" align="center">
            <CardTitle>OLED Card</CardTitle>
            <Badge variant="lcd">LCD</Badge>
          </Stack>
          <CardDescription>Curved dot-matrix panel</CardDescription>
        </CardHeader>
        <CardContent>
          <PixelDigits value="96:24" pixelSize={2} />
        </CardContent>
      </Card>
    </Grid>
    <Stack direction="row" gap={12} align="center" wrap>
      <Avatar alt="Retro Synth" size="sm" status="online" />
      <Avatar alt="Offline Bus" size="md" status="offline" />
      <div style={{ flex: 1, minWidth: 140 }}>
        <Progress value={68} segmented aria-label="Buffer fill" />
      </div>
      <div style={{ width: 120 }}>
        <AspectRatio ratio={16 / 6}>
          <Text size="xs" variant="oled">16:6 FRAME</Text>
        </AspectRatio>
      </div>
    </Stack>
    <Alert variant="info">
      <AlertTitle>Zero CSS Overrides</AlertTitle>
      <AlertDescription>Every Alert, Card, Heading, and Badge adapts automatically to RetroDeckTheme.</AlertDescription>
    </Alert>
  </Stack>
);

const OverlaysAndTabsPreview: React.FC = () => {
  const { toast } = useToast();
  return (
    <Stack direction="column" gap={10}>
      <Stack direction="row" gap={8} wrap>
        <Dialog
          trigger={<Button size="sm">Open Dialog</Button>}
          title="AUDIO PREFS"
          description="Rendered in FloatingPortal so modals never clip."
          footer={<Button size="sm">Done</Button>}
        />
        <AlertDialog
          trigger={<Button size="sm" variant="destructive">AlertDialog</Button>}
          title="CONFIRM RESET"
          description="Reset preset to flat 0 dB?"
          onConfirm={() => toast({ title: 'RESET', description: 'EQ reset complete.' })}
        />
        <DropdownMenu trigger={<Button size="sm" variant="secondary">Dropdown ▾</Button>}>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => toast({ title: 'LOADED', description: 'Rock curve active.' })}>Load Rock</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Reset</DropdownMenuItem>
        </DropdownMenu>
        <Popover trigger={<Button size="sm" variant="outline">Popover</Button>} title="SPEC">
          <Text size="xs">192 kbps · 44.1 kHz Stereo</Text>
        </Popover>
        <HoverCard trigger={<Button size="sm" variant="outline">HoverCard</Button>} title="MODULE">
          <Text size="xs">Floating portal preview card.</Text>
        </HoverCard>
        <Tooltip content="Compact chrome tooltip">
          <Button size="sm" variant="ghost">Tooltip</Button>
        </Tooltip>
      </Stack>

      <ContextMenu
        menu={
          <>
            <ContextMenuLabel>LCD Zone</ContextMenuLabel>
            <ContextMenuItem onSelect={() => toast({ title: 'COPIED', description: 'Telemetry copied.' })}>Copy Telemetry</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem>Clear</ContextMenuItem>
          </>
        }
      >
        <LcdDisplay style={{ padding: '7px 10px', cursor: 'context-menu' }}>
          <Text size="xs" variant="oled">Right-click inside this box for ContextMenu</Text>
        </LcdDisplay>
      </ContextMenu>

      <Toolbar>
        <ToolbarButton size="sm" onClick={() => toast({ title: 'TOAST', description: 'Action triggered.' })}>Trigger Toast</ToolbarButton>
        <ToolbarSeparator />
        <Text size="xs" variant="muted" style={{ padding: '0 6px' }}>Roving Arrow Keys</Text>
      </Toolbar>

      <Tabs defaultValue="tab1">
        <TabsList>
          <TabsTrigger value="tab1">Tabs</TabsTrigger>
          <TabsTrigger value="tab2">Accordion</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">
          <Collapsible title="Single Collapsible Panel" defaultOpen>
            <Text size="xs">Chamfered folder tabs merge cleanly into active bodies.</Text>
          </Collapsible>
        </TabsContent>
        <TabsContent value="tab2">
          <Accordion type="single" defaultValue="a">
            <AccordionItem value="a">
              <AccordionTrigger>Signal Path</AccordionTrigger>
              <AccordionContent><Text size="xs">Input -&gt; Preamp -&gt; 10-Band EQ</Text></AccordionContent>
            </AccordionItem>
          </Accordion>
          <Separator style={{ margin: '8px 0' }} />
          <ScrollArea height={54}>
            <Text size="xs" variant="muted" style={{ padding: 6 }}>
              [01] ScrollArea powered by ChromeScrollbar
              <br />
              [02] Supports vertical dragging &amp; wheel sync
            </Text>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </Stack>
  );
};

export const DOC_ENTRIES: ComponentDocEntry[] = [
  {
    id: 'getting-started',
    title: 'Getting Started & Exports',
    category: 'Getting Started',
    importPath: 'retrodeck-ui',
    summary:
      'Zero runtime dependencies (only React >= 18 peerDependencies). Import the global stylesheet once, wrap any tree in RetroDeckTheme, and import modular primitives or full composed players.',
    code: `npm install retrodeck-ui

// src/main.tsx
import 'retrodeck-ui/styles.css';

// App.tsx
import { RetroDeckTheme, Window, Button, Card } from 'retrodeck-ui';

export function App() {
  return (
    <RetroDeckTheme theme="classified">
      <Window title="HELLO RETRODECK" width={340}>
        <Card>
          <Button variant="default">Engage DSP</Button>
        </Card>
      </Window>
    </RetroDeckTheme>
  );
}`,
    props: [
      { name: 'retrodeck-ui', type: 'Package root', description: 'Exports all primitives, theme helpers, and composed player stacks.' },
      { name: 'retrodeck-ui/primitives', type: 'Subpath ESM/CJS', description: 'Tree-shakeable UI primitives only without audio deck wrappers.' },
      { name: 'retrodeck-ui/player', type: 'Subpath ESM/CJS', description: 'AudioPlayer, EqualizerPanel, PlaylistPanel, PlayerStack, AtomicHandheld, LiquidMintPod, StudioHiFiDeck.' },
      { name: 'retrodeck-ui/styles.css', type: 'CSS bundle', description: 'Complete core styles and all 4 built-in theme sheets.' },
    ],
    renderPreview: () => (
      <Stack direction="column" gap={10}>
        <Alert variant="info">
          <AlertTitle>Theme-Agnostic Primitives</AlertTitle>
          <AlertDescription>
            Switch themes in the header above — every preview across these docs updates instantaneously without CSS overrides.
          </AlertDescription>
        </Alert>
        <Grid columns={2} gap={10}>
          <Card>
            <CardHeader>
              <CardTitle>Primitives Entry</CardTitle>
              <CardDescription>40+ accessible hardware components</CardDescription>
            </CardHeader>
            <CardContent>
              <Stack direction="row" gap={6} wrap>
                <Badge variant="default">ESM</Badge>
                <Badge variant="secondary">CJS</Badge>
                <Badge variant="outline">Zero Deps</Badge>
              </Stack>
            </CardContent>
          </Card>
          <Card variant="lcd">
            <CardHeader>
              <CardTitle>Player Entry</CardTitle>
              <CardDescription>Adaptive theme-aware decks</CardDescription>
            </CardHeader>
            <CardContent>
              <PixelDigits value="1.3.0" pixelSize={2} />
            </CardContent>
          </Card>
        </Grid>
      </Stack>
    ),
  },
  {
    id: 'theming',
    title: 'RetroDeckTheme & Atomic Plastic',
    category: 'Theming',
    importPath: 'retrodeck-ui/primitives',
    summary:
      'Controls active hardware skin ("classified" | "liquid-mint" | "studio-hifi" | "atomic-plastic") plus independent translucent plastic, PCB artwork, LED illumination, and optional click audio props.',
    code: `<RetroDeckTheme
  theme="atomic-plastic"
  shellColor="glacier-blue"     // 'atomic-emerald' | 'atomic-grape' | 'glacier-blue' | 'lime-reactor' | 'tangerine' | 'smoke' | hex
  accentColor="amber"           // 'amber' | 'mint' | 'crimson' | 'ice-blue' | 'warm-white' | hex
  displayColor="#FFD175"        // decouple LCD phosphor color from shell
  circuit="handheld-pcb"        // 'handheld-pcb' | 'audio-dsp' | 'motherboard' | 'none' | URL
  circuitOpacity={0.85}         // 0..1
  plasticOpacity={0.45}         // 0..1
  plasticFinish="crystal"       // 'crystal' | 'frosted' | 'solid-abs'
  soundEffects={false}
>
  <App />
</RetroDeckTheme>`,
    props: [
      { name: 'theme', type: "'classified' | 'liquid-mint' | 'studio-hifi' | 'atomic-plastic'", defaultValue: "'classified'", description: 'Switches visual skin across all descendant primitives and floating portals.' },
      { name: 'shellColor', type: 'AtomicShellColor', defaultValue: "'atomic-emerald'", description: 'Preset or custom CSS color for translucent plastic molding.' },
      { name: 'accentColor', type: 'AtomicAccentColor', defaultValue: 'Shell synced', description: 'Independent LED rim & illumination color.' },
      { name: 'displayColor', type: 'AtomicAccentColor', defaultValue: 'Sync to accent', description: 'Independent LCD readout tint.' },
      { name: 'circuit', type: "'handheld-pcb' | 'audio-dsp' | 'motherboard' | 'none' | string", defaultValue: "'handheld-pcb'", description: 'Selects built-in internal PCB trace art or any custom image URL.' },
      { name: 'plasticFinish', type: "'crystal' | 'frosted' | 'solid-abs'", defaultValue: "'crystal'", description: 'Controls surface diffusion, blur, and circuit depth.' },
    ],
    renderPreview: () => (
      <Grid columns={3} gap={10}>
        {ATOMIC_PLASTIC_FINISHES.map((fin) => (
          <Card key={fin.id} shellColor="glacier-blue" accentColor="amber" circuit="audio-dsp" plasticFinish={fin.id}>
            <CardHeader>
              <CardTitle>{fin.name}</CardTitle>
              <CardDescription>finish=&quot;{fin.id}&quot;</CardDescription>
            </CardHeader>
            <CardContent>
              <Text size="xs">Blur {fin.blur} · Gloss {fin.gloss}</Text>
            </CardContent>
          </Card>
        ))}
      </Grid>
    ),
  },
  {
    id: 'window',
    title: 'Window',
    category: 'Chrome & LCD',
    importPath: 'retrodeck-ui/primitives',
    summary: 'Brushed-chrome, milled-aluminum, or molded-plastic container window with optional folder-tab titlebar, windowshade collapse, and bottom-right resize handle.',
    code: `<Window
  title="CHASSIS MONITOR"
  variant="navy"
  width={360}
  shaded={shaded}
  resizable
  onToggleShade={() => setShaded((s) => !s)}
>
  <div>Module content</div>
</Window>`,
    props: [
      { name: 'title', type: 'string', description: 'Titlebar text centered or left-aligned per active theme.' },
      { name: 'variant', type: "'navy' | 'tabbed'", defaultValue: "'navy'", description: 'Full header strip or chamfered trapezoidal folder tab.' },
      { name: 'width', type: 'number | string', defaultValue: "'100%'", description: 'Explicit pixel/CSS width or full container width.' },
      { name: 'shaded', type: 'boolean', defaultValue: 'false', description: 'Collapses body into windowshade strip.' },
      { name: 'resizable', type: 'boolean', defaultValue: 'false', description: 'Enables interactive vertical resize grip.' },
    ],
    renderPreview: () => <WindowPreview />,
  },
  {
    id: 'lcd-display',
    title: 'LcdDisplay, PixelDigits, Marquee & EqCurve',
    category: 'Chrome & LCD',
    importPath: 'retrodeck-ui/primitives',
    summary: 'Curved convex glass readout screen paired with crisp 5×7 SVG bitmap clock numerals, ticker marquee, and SVG frequency-response graph.',
    code: `<LcdDisplay style={{ padding: '8px 12px' }}>
  <PixelDigits value="04:20" pixelSize={2} />
  <LcdMarquee text="COBALT ECHO // NIGHT DRIVER" animate />
  <EqCurveDisplay bands={[4, 2, 0, -2, 1, 3, 5, 4, 3, 2]} preamp={1} enabled />
</LcdDisplay>`,
    props: [
      { name: 'PixelDigits.value', type: 'string', description: 'Numeric/colon string (0–9, :, -, ., %, space).' },
      { name: 'PixelDigits.pixelSize', type: 'number', defaultValue: '2', description: 'Scale multiplier per 5×7 SVG bitmap cell.' },
      { name: 'LcdMarquee.animate', type: 'boolean', defaultValue: 'true', description: 'Scrolls text inside LCD well.' },
      { name: 'EqCurveDisplay.bands', type: 'number[]', description: '10-band dB values mapped smoothly onto the LCD grid.' },
    ],
    renderPreview: () => <LcdPreview />,
  },
  {
    id: 'transport-listbox',
    title: 'TransportCluster & ListBox',
    category: 'Chrome & LCD',
    importPath: 'retrodeck-ui/primitives',
    summary: 'Recessed transport controls plus keyboard-accessible listbox with integrated grooved ChromeScrollbar.',
    code: `<TransportCluster status={status} onPlay={onPlay} onPause={onPause} onStop={onStop} />
<ListBox
  items={[{ id: '1', label: '01. Night Driver', subtitle: 'Cobalt Echo', meta: '05:22' }]}
  value={activeId}
  onValueChange={setActiveId}
  height={96}
/>`,
    props: [
      { name: 'status', type: "'playing' | 'paused' | 'stopped'", description: 'Highlights active transport cap.' },
      { name: 'items', type: 'ListBoxItem[]', description: 'Array of { id, label, subtitle?, leading?, meta?, disabled? }.' },
      { name: 'height', type: 'number', defaultValue: '84', description: 'Viewport pixel height paired with ChromeScrollbar.' },
    ],
    renderPreview: () => <TransportAndListPreview />,
  },
  {
    id: 'button-toggle',
    title: 'Button, ChromeButton, PillToggle & Toggle',
    category: 'Controls & Knobs',
    importPath: 'retrodeck-ui/primitives',
    summary: 'Deep-pressing beveled hardware buttons supporting semantic variants (default, secondary, outline, destructive, ghost) and classic hardware silhouettes plus LED-paired toggles.',
    code: `<Button variant="default" size="md">Engage</Button>
<Button variant="destructive" size="sm">Reset</Button>
<Button variant="pill" pressed>Latched</Button>
<Toggle defaultPressed led>DSP</Toggle>`,
    props: [
      { name: 'variant', type: "'default' | 'secondary' | 'outline' | 'destructive' | 'ghost' | 'pill' | 'round' | 'round-sm' | 'square'", defaultValue: "'default'", description: 'Visual button style adapting cleanly per theme.' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'icon'", defaultValue: "'md'", description: 'Dimensions & padding preset.' },
      { name: 'pressed', type: 'boolean', defaultValue: 'false', description: 'Shows active/latched state (glow rim in Atomic Plastic, illuminated ink in Hi-Fi).' },
      { name: 'Toggle.led', type: 'boolean', defaultValue: 'false', description: 'Pairs toggle cap with status LED indicator.' },
    ],
    renderPreview: () => <ButtonPreview />,
  },
  {
    id: 'sliders-jog',
    title: 'Sliders & JogDial',
    category: 'Controls & Knobs',
    importPath: 'retrodeck-ui/primitives',
    summary: 'Accessible pointer/wheel/keyboard horizontal sliders, dual-thumb range sliders, double-click-to-zero vertical EQ faders, and angular scrubbing rotary JogDials.',
    code: `<HorizontalSlider value={vol} min={0} max={100} onChange={setVol} />
<RangeSlider value={[20, 80]} min={0} max={100} onChange={setRange} />
<VerticalSlider value={gain} min={-12} max={12} label="60" onChange={setGain} />
<JogDial value={frame} min={0} max={240} unitsPerRevolution={48} onChange={setFrame} />`,
    props: [
      { name: 'value / onChange', type: 'number / [number, number]', description: 'Controlled value + change callback.' },
      { name: 'showFill', type: 'boolean', defaultValue: 'true', description: 'HorizontalSlider track fill illumination toggle.' },
      { name: 'JogDial.unitsPerRevolution', type: 'number', description: 'Units traversed per full 360-degree turn.' },
      { name: 'JogDial.ticks', type: 'number', defaultValue: '24', description: 'Radial bezel tick count.' },
    ],
    renderPreview: () => <SlidersAndJogPreview />,
  },
  {
    id: 'selection-controls',
    title: 'Checkbox, Switch, RadioGroup, Select & ToggleGroup',
    category: 'Controls & Knobs',
    importPath: 'retrodeck-ui/primitives',
    summary: 'Complete form selection primitives including tri-state checkboxes, rocker switches, LED-socket radio groups, custom portal-backed Select dropdowns, and single/multiple toggle groups.',
    code: `<Checkbox checked={val} onCheckedChange={setVal} label="ReplayGain" />
<Switch checked={on} onCheckedChange={setOn} label="Limiter" />
<Select value={driver} onValueChange={setDriver} options={[{ value: 'wasapi', label: 'WASAPI' }]} />
<RadioGroup value={rate} onValueChange={setRate} orientation="horizontal">
  <RadioGroupItem value="44k" label="44.1 kHz" />
  <RadioGroupItem value="48k" label="48 kHz" />
</RadioGroup>`,
    props: [
      { name: 'Checkbox.checked', type: "boolean | 'indeterminate'", description: 'Supports tri-state mixed selection.' },
      { name: 'Select.options', type: '{ value: string; label: ReactNode; disabled?: boolean }[]', description: 'Dropdown option list rendered cleanly inside FloatingPortal.' },
      { name: 'ToggleGroup.type', type: "'single' | 'multiple'", defaultValue: "'single'", description: 'Radio-like single pill or multi-select DSP bank.' },
    ],
    renderPreview: () => <SelectionPreview />,
  },
  {
    id: 'forms-auth',
    title: 'Form, Input, PasswordToggleField & OTP',
    category: 'Forms & Auth',
    importPath: 'retrodeck-ui/primitives',
    summary: 'Zero-dependency validated Form container with built-in required/minLength/pattern rules, recessed LCD Input fields, password reveal toggles, and segmented 6-slot OneTimePasswordField.',
    code: `<Form onSubmit={(vals) => console.log(vals)}>
  <FormField name="station" label="Station ID" rules={{ required: 'Required' }} />
  <PasswordToggleField defaultValue="secret-key" />
  <OneTimePasswordField value={otp} onChange={setOtp} length={6} />
  <FormSubmit>Save</FormSubmit>
</Form>`,
    props: [
      { name: 'Form.onSubmit', type: '(values: Record<string, string>) => void', description: 'Receives validated field map when all FormField rules pass.' },
      { name: 'FormField.rules', type: 'FormValidationRules', description: 'required, minLength, maxLength, pattern, and custom validate fn.' },
      { name: 'OneTimePasswordField.length', type: 'number', defaultValue: '6', description: 'Supports auto-advance, backspace step-back, and full paste.' },
    ],
    renderPreview: () => <FormsPreview />,
  },
  {
    id: 'cards-layout',
    title: 'Card, Badge, Alert, Progress, Avatar & AspectRatio',
    category: 'Layout & Overlays',
    importPath: 'retrodeck-ui/primitives',
    summary: 'Compound surface cards (including LCD variant & per-card Atomic Plastic shell/PCB props), status badges, semantic alerts, segmented progress meters, avatars, and locked aspect-ratio containers.',
    code: `<Card variant="lcd" circuit="motherboard" interactive>
  <CardHeader>
    <CardTitle>Logic Bus Card</CardTitle>
    <Badge variant="accent">BUS-68K</Badge>
  </CardHeader>
  <CardContent><PixelDigits value="96:24" /></CardContent>
  <CardFooter><Button size="sm">Inspect</Button></CardFooter>
</Card>`,
    props: [
      { name: 'Card.variant', type: "'default' | 'lcd' | 'recess'", defaultValue: "'default'", description: 'Chassis surface, dark LCD glass, or recessed well.' },
      { name: 'Card.circuit', type: 'AtomicCircuit', description: 'Per-card PCB override ("handheld-pcb" | "audio-dsp" | "motherboard" | URL).' },
      { name: 'Alert.variant', type: "'info' | 'destructive'", defaultValue: "'info'", description: 'Inline notice banner styling.' },
      { name: 'Progress.segmented', type: 'boolean', defaultValue: 'false', description: 'Segmented hardware LED meter bar.' },
    ],
    renderPreview: () => <CardAndLayoutPreview />,
  },
  {
    id: 'overlays-nav',
    title: 'Dialogs, Menus, Portals, Tabs & Accordion',
    category: 'Layout & Overlays',
    importPath: 'retrodeck-ui/primitives',
    summary: 'FloatingPortal-backed overlays (Dialog, AlertDialog, DropdownMenu, ContextMenu, Popover, HoverCard, Tooltip, useToast) paired with chamfered Tabs, Accordion, Collapsible, and ScrollArea.',
    code: `<Dialog trigger={<Button>Open</Button>} title="PREFS" description="Configure DSP." />
<DropdownMenu trigger={<Button>Menu ▾</Button>}>
  <DropdownMenuItem onSelect={handleSave}>Save</DropdownMenuItem>
</DropdownMenu>
<Tabs defaultValue="a">
  <TabsList><TabsTrigger value="a">Tab A</TabsTrigger></TabsList>
  <TabsContent value="a">Content</TabsContent>
</Tabs>`,
    props: [
      { name: 'FloatingPortal inheritance', type: 'Automatic', description: 'All portals automatically inherit active RetroDeckTheme & Atomic Plastic CSS variables.' },
      { name: 'Dialog.role', type: "'dialog' | 'alertdialog'", description: 'Keyboard Escape dismissal & backdrop click control.' },
      { name: 'Accordion.type', type: "'single' | 'multiple'", defaultValue: "'single'", description: 'Expand one or multiple collapsible sections.' },
    ],
    renderPreview: () => <OverlaysAndTabsPreview />,
  },
  {
    id: 'player-decks',
    title: 'Composed Player Stacks & AtomicHandheld',
    category: 'Player Decks',
    importPath: 'retrodeck-ui/player',
    summary: 'Drop-in AudioPlayer / PlayerStack that automatically morphs between Classic 3-Unit Chrome, sculpted LiquidMintPod, rackmount StudioHiFiDeck, and playable AtomicHandheld (with Audio EQ & 2D cartridges).',
    code: `<PlayerStack
  player={{ title: 'RETRODECK', trackTitle: '1. Night Driver', status: 'playing', duration: 322 }}
  equalizer={{ enabled: true, bands: [2, 1, 0, -1, 0, 2, 4, 5, 4, 3] }}
  playlist={{ tracks, activeTrackId }}
/>

// Or use AtomicHandheld standalone:
<AtomicHandheld defaultMode="game" defaultCartridge="brick" shellColor="atomic-emerald" />`,
    props: [
      { name: 'AudioPlayer.status', type: "'playing' | 'paused' | 'stopped'", description: 'Drives animated EQ bars, LCD status, and LED indicators.' },
      { name: 'AtomicHandheld.defaultMode', type: "'audio' | 'game'", defaultValue: "'audio'", description: 'Starts in Web Audio spectrum mode or 2D cartridge game mode.' },
      { name: 'AtomicHandheld.defaultCartridge', type: "'viper' | 'brick' | 'meteor'", defaultValue: "'viper'", description: 'Built-in playable dot-matrix mini-game cartridge.' },
    ],
    renderPreview: () => (
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <AtomicHandheld
          defaultMode="game"
          defaultCartridge="brick"
          trackTitle="1. Cobalt Echo - Night Driver"
          duration={322}
          currentTime={84}
        />
      </div>
    ),
  },
];
