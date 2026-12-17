import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ATOMIC_ACCENT_PRESETS,
  ATOMIC_CIRCUIT_PRESETS,
  ATOMIC_PLASTIC_FINISHES,
  ATOMIC_SHELL_PRESETS,
  Accordion,
  AccordionItem,
  Alert,
  AlertDescription,
  AlertDialog,
  AlertTitle,
  AspectRatio,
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
  ChromeButton,
  Collapsible,
  ContextMenu,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  DEFAULT_EQ_PRESETS,
  Dialog,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  Form,
  FormField,
  FormSubmit,
  Grid,
  Heading,
  HorizontalSlider,
  HoverCard,
  Input,
  JogDial,
  Label,
  LcdDisplay,
  LcdMarquee,
  ListBox,
  Menubar,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  OneTimePasswordField,
  PasswordToggleField,
  PillToggle,
  PixelDigits,
  PlayerStack,
  PlusIcon,
  Popover,
  Progress,
  RETRODECK_THEMES,
  RadioGroup,
  RadioGroupItem,
  RangeSlider,
  resolveAtomicShellTokens,
  RetroDeckTheme,
  ScrollArea,
  Select,
  Separator,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  ToastProvider,
  ToggleGroup,
  Toolbar,
  ToolbarButton,
  ToolbarLink,
  ToolbarSeparator,
  Tooltip,
  VerticalSlider,
  Window,
  useToast,
  type AtomicAccentColor,
  type AtomicCircuit,
  type AtomicPlasticFinish,
  type AtomicShellColor,
  type MediaTrack,
  type PlayerStatus,
  type RetroDeckThemeName,
} from 'retrodeck-ui';
import { ClassifiedAudioEngine, DEMO_TRACKS } from './audioEngine';
import { DocsView } from './DocsView';

function parseHashRoute(): { view: 'playground' | 'docs'; docId: string } {
  if (typeof window === 'undefined') return { view: 'playground', docId: 'getting-started' };
  const h = window.location.hash.replace(/^#\/?/, '');
  if (h === 'docs' || h.startsWith('docs/')) {
    const slug = h.slice(4).replace(/^\/+/, '') || 'getting-started';
    return { view: 'docs', docId: slug };
  }
  return { view: 'playground', docId: 'getting-started' };
}

interface DemoContentProps {
  theme: RetroDeckThemeName;
  onThemeChange: (next: RetroDeckThemeName) => void;
  shellColor: AtomicShellColor;
  onShellColorChange: (next: AtomicShellColor) => void;
  accentColor: AtomicAccentColor | undefined;
  onAccentColorChange: (next: AtomicAccentColor | undefined) => void;
  displayColor: AtomicAccentColor | undefined;
  onDisplayColorChange: (next: AtomicAccentColor | undefined) => void;
  circuit: AtomicCircuit;
  onCircuitChange: (next: AtomicCircuit) => void;
  circuitOpacity: number;
  onCircuitOpacityChange: (next: number) => void;
  plasticOpacity: number;
  onPlasticOpacityChange: (next: number) => void;
  plasticFinish: AtomicPlasticFinish;
  onPlasticFinishChange: (next: AtomicPlasticFinish) => void;
  soundEffects: boolean;
  onSoundEffectsChange: (enabled: boolean) => void;
  powerOnAnimation: boolean;
  onPowerOnAnimationChange: (enabled: boolean) => void;
}

const DemoContent: React.FC<DemoContentProps> = ({
  theme,
  onThemeChange,
  shellColor,
  onShellColorChange,
  accentColor,
  onAccentColorChange,
  displayColor,
  onDisplayColorChange,
  circuit,
  onCircuitChange,
  circuitOpacity,
  onCircuitOpacityChange,
  plasticOpacity,
  onPlasticOpacityChange,
  plasticFinish,
  onPlasticFinishChange,
  soundEffects,
  onSoundEffectsChange,
  powerOnAnimation,
  onPowerOnAnimationChange,
}) => {
  const engineRef = useRef<ClassifiedAudioEngine | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();

  const [tracks, setTracks] = useState<MediaTrack[]>(DEMO_TRACKS);
  const [activeTrackId, setActiveTrackId] = useState<string>(DEMO_TRACKS[0].id);
  const [status, setStatus] = useState<PlayerStatus>('stopped');
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(72);
  const [balance, setBalance] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  const [eqOpen, setEqOpen] = useState(true);
  const [playlistOpen, setPlaylistOpen] = useState(true);
  const [mainShaded, setMainShaded] = useState(false);
  const [eqShaded, setEqShaded] = useState(false);
  const [plShaded, setPlShaded] = useState(false);

  const [eqEnabled, setEqEnabled] = useState(true);
  const [eqAuto, setEqAuto] = useState(false);
  const [preamp, setPreamp] = useState(0);
  const [bands, setBands] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const [activePresetName, setActivePresetName] = useState<string>('Flat');

  // Primitives showcase state
  const [cpuLoad, setCpuLoad] = useState(62);
  const [netRate, setNetRate] = useState(44);
  const [freqRange, setFreqRange] = useState<[number, number]>([20, 78]);
  const [telemetryOn, setTelemetryOn] = useState(true);
  const [selectedService, setSelectedService] = useState('svc-audio');
  const [crossfade, setCrossfade] = useState(true);
  const [replayGain, setReplayGain] = useState<'indeterminate' | boolean>('indeterminate');
  const [outputDriver, setOutputDriver] = useState('directsound');
  const [sampleMode, setSampleMode] = useState('44khz');
  const [dspFlags, setDspFlags] = useState<string[]>(['limiter']);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [lastMenuAction, setLastMenuAction] = useState('Ready');
  const [otpCode, setOtpCode] = useState('5501');
  const [scrubFrame, setScrubFrame] = useState(42);
  const [handheldMode, setHandheldMode] = useState<'audio' | 'game'>('game');
  const [customCircuitUrl, setCustomCircuitUrl] = useState('');
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [route, setRoute] = useState(parseHashRoute);

  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigatePlayground = () => {
    window.location.hash = '#/';
    setRoute((prev) => ({ ...prev, view: 'playground' }));
  };

  const navigateDoc = (docId: string) => {
    window.location.hash = `#/docs/${docId}`;
    setRoute({ view: 'docs', docId });
  };

  const activeTrackIndex = Math.max(
    0,
    tracks.findIndex((t) => t.id === activeTrackId)
  );
  const activeTrack = tracks[activeTrackIndex] ?? tracks[0];

  useEffect(() => {
    engineRef.current = new ClassifiedAudioEngine();
    return () => {
      engineRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    engineRef.current?.setBalance(balance);
  }, [balance]);

  useEffect(() => {
    engineRef.current?.setEqualizer(eqEnabled, preamp, bands);
  }, [eqEnabled, preamp, bands]);

  const startPlayback = (track: MediaTrack, startSec: number) => {
    if (!engineRef.current) return;
    if (track.src) {
      engineRef.current.startFile(
        track.src,
        startSec,
        volume,
        balance,
        eqEnabled,
        preamp,
        bands,
        () => handleNext()
      );
    } else {
      engineRef.current.startSynth(track.id, volume, balance, eqEnabled, preamp, bands);
    }
    setStatus('playing');
  };

  useEffect(() => {
    if (status !== 'playing' || !activeTrack) return;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= activeTrack.durationSeconds) {
          if (repeat && tracks.length === 1) {
            return 0;
          }
          handleNext();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  });

  const handlePlay = () => {
    if (!activeTrack) return;
    startPlayback(activeTrack, currentTime);
  };

  const handlePause = () => {
    engineRef.current?.stopAllAudio();
    setStatus((prev) => (prev === 'playing' ? 'paused' : 'playing'));
    if (status === 'paused' && activeTrack) {
      startPlayback(activeTrack, currentTime);
    }
  };

  const handleStop = () => {
    engineRef.current?.stopAllAudio();
    setStatus('stopped');
    setCurrentTime(0);
  };

  const selectByIndex = (idx: number, autoplay: boolean) => {
    const wrapped = (idx + tracks.length) % tracks.length;
    const nextTrack = tracks[wrapped];
    if (!nextTrack) return;
    setActiveTrackId(nextTrack.id);
    setCurrentTime(0);
    if (autoplay) {
      startPlayback(nextTrack, 0);
    }
  };

  const handleNext = () => {
    if (tracks.length === 0) return;
    if (shuffle && tracks.length > 1) {
      let randIdx = activeTrackIndex;
      while (randIdx === activeTrackIndex) {
        randIdx = Math.floor(Math.random() * tracks.length);
      }
      selectByIndex(randIdx, true);
      return;
    }
    if (!repeat && activeTrackIndex === tracks.length - 1) {
      handleStop();
      return;
    }
    selectByIndex(activeTrackIndex + 1, status === 'playing');
  };

  const handlePrev = () => {
    if (tracks.length === 0) return;
    selectByIndex(activeTrackIndex - 1, status === 'playing');
  };

  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: MediaTrack[] = Array.from(files).map((file, idx) => ({
      id: `local-${Date.now()}-${idx}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      durationSeconds: 180,
      kbps: 320,
      khz: 44,
      channels: 'stereo',
      src: URL.createObjectURL(file),
    }));
    setTracks((prev) => [...prev, ...added]);
    if (added[0]) {
      setActiveTrackId(added[0].id);
      setCurrentTime(0);
      startPlayback(added[0], 0);
    }
  };

  const serviceItems = useMemo(
    () => [
      { id: 'svc-audio', label: '1. WebAudio DSP Bus', meta: `${eqEnabled ? 'EQ' : 'BYP'}` },
      { id: 'svc-lcd', label: '2. Dot-Matrix Renderer', meta: '5x7' },
      { id: 'svc-chrome', label: '3. Metallic Bevel Engine', meta: 'CSS' },
      { id: 'svc-tree', label: '4. Modular UI Primitives', meta: 'ESM' },
    ],
    [eqEnabled]
  );

  const activeThemeMeta = RETRODECK_THEMES.find((t) => t.id === theme) ?? RETRODECK_THEMES[0];
  const shellTokens = resolveAtomicShellTokens(shellColor);
  const controlSuiteTitle = `${activeThemeMeta.name.toUpperCase()} CONTROL SUITE`;

  const liveJsxSnippet = useMemo(() => {
    const themeProps =
      theme === 'atomic-plastic'
        ? `\n  theme="atomic-plastic"\n  shellColor="${shellColor}"${accentColor ? `\n  accentColor="${accentColor}"` : ''}${displayColor ? `\n  displayColor="${displayColor}"` : ''}\n  circuit="${circuit}"\n  plasticFinish="${plasticFinish}"`
        : `\n  theme="${theme}"`;
    return `import 'retrodeck-ui/styles.css';
import { RetroDeckTheme, Button, Card } from 'retrodeck-ui/primitives';

export function App() {
  return (
    <RetroDeckTheme${themeProps}
    >
      <Button variant="secondary">Secondary</Button>
      <Card circuit="${circuit === 'none' ? 'audio-dsp' : String(circuit)}">Ready</Card>
    </RetroDeckTheme>
  );
}`;
  }, [theme, shellColor, accentColor, displayColor, circuit, plasticFinish]);

  const copyInstallCmd = () => {
    navigator.clipboard?.writeText('npm install retrodeck-ui').catch(() => {});
    setCopiedCmd(true);
    toast({ title: 'COPIED', description: 'npm install retrodeck-ui copied to clipboard.' });
    window.setTimeout(() => setCopiedCmd(false), 1800);
  };

  const copySnippet = () => {
    navigator.clipboard?.writeText(liveJsxSnippet).catch(() => {});
    setCopiedCode(true);
    toast({ title: 'JSX COPIED', description: 'Live component snippet copied cleanly.' });
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          theme === 'liquid-mint'
            ? 'radial-gradient(circle at top, #132220 0%, #06090a 72%)'
            : theme === 'studio-hifi'
            ? 'radial-gradient(circle at top, #22252c 0%, #0c0e12 72%)'
            : theme === 'atomic-plastic'
            ? `radial-gradient(circle at top, ${shellTokens.pcb} 0%, #040806 74%)`
            : 'radial-gradient(circle at top, #1f252e 0%, #111419 70%)',
        color: '#dde6f0',
        padding: '28px 20px 56px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => handleFilesSelected(e.target.files)}
      />

      <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <header style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <Heading as="h1" size="xl" variant="inverted" style={{ letterSpacing: '0.02em' }}>
                RetroDeck UI
              </Heading>
              <Text size="sm" variant="inverted">
                Lightweight, zero-dependency, skinnable React UI library — <strong>{activeThemeMeta.name}</strong> theme.
              </Text>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8ca3bc' }}>
                Theme:
              </span>
              <ToggleGroup
                type="single"
                value={theme}
                onValueChange={(next) => {
                  if (
                    typeof next === 'string' &&
                    (next === 'classified' ||
                      next === 'liquid-mint' ||
                      next === 'studio-hifi' ||
                      next === 'atomic-plastic')
                  ) {
                    onThemeChange(next);
                  }
                }}
                options={RETRODECK_THEMES.map((t) => ({ value: t.id, label: t.name }))}
                aria-label="Theme switcher"
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <Toolbar aria-label="Install and project links">
              <ToolbarButton size="sm" pressed={copiedCmd} onClick={copyInstallCmd}>
                {copiedCmd ? '✓ Copied npm install' : '$ npm install retrodeck-ui'}
              </ToolbarButton>
              <ToolbarSeparator />
              <ToolbarLink
                href="https://github.com/MridulTailor/retrodeck-ui"
                target="_blank"
                rel="noreferrer"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
                </svg>
                GitHub
              </ToolbarLink>
              <ToolbarLink
                href="https://www.npmjs.com/package/retrodeck-ui"
                target="_blank"
                rel="noreferrer"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <path d="M1 2h14v12H1V2zm2 2v8h4.5V6.5h2V12H13V4H3z" />
                </svg>
                npm
              </ToolbarLink>
              <ToolbarLink
                href="https://github.com/MridulTailor/retrodeck-ui/blob/main/docs/PRIMITIVES.md"
                target="_blank"
                rel="noreferrer"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <path d="M3 1.5h6.5L13 5v9.5H3V1.5z" />
                  <path d="M9.5 1.5V5H13M5.5 8h5M5.5 11h5" />
                </svg>
                API Spec
              </ToolbarLink>
            </Toolbar>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Toolbar aria-label="View switch">
                <ToolbarButton
                  size="sm"
                  pressed={route.view === 'playground'}
                  onClick={navigatePlayground}
                >
                  Playground
                </ToolbarButton>
                <ToolbarButton
                  size="sm"
                  pressed={route.view === 'docs'}
                  onClick={() => navigateDoc(route.docId)}
                >
                  Component Docs
                </ToolbarButton>
              </Toolbar>
              <div style={{ fontSize: 11.5, color: '#8ca3bc' }}>
                {route.view === 'docs' ? (
                  <>
                    Live previews inherit the active theme above.
                  </>
                ) : theme === 'atomic-plastic' ? (
                  <>
                    Play <strong>Viper / Bricks / Meteor</strong> or toggle <strong>Audio</strong>.
                  </>
                ) : (
                  <>
                    Click <strong>Play</strong> for live Web Audio synth + EQ.
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {theme === 'atomic-plastic' && (
          <section
            aria-label="Atomic Plastic customizer"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              padding: '10px 14px',
              borderRadius: 12,
              background: 'rgba(4, 12, 8, 0.56)',
              border: `1px solid color-mix(in srgb, ${shellTokens.shell} 42%, rgba(255,255,255,0.12))`,
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 8px 20px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: shellTokens.accent, minWidth: 48 }}>
                  Shell
                </span>
                {ATOMIC_SHELL_PRESETS.map((preset) => (
                  <ChromeButton
                    key={preset.id}
                    variant="pill"
                    pressed={shellColor === preset.id}
                    onClick={() => onShellColorChange(preset.id)}
                  >
                    {preset.name}
                  </ChromeButton>
                ))}
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 10,
                    color: '#d4e2ec',
                    cursor: 'pointer',
                    marginLeft: 2,
                  }}
                >
                  Custom:
                  <input
                    type="color"
                    aria-label="Custom translucent shell color"
                    value={shellTokens.shell}
                    onChange={(e) => onShellColorChange(e.target.value)}
                    style={{ width: 22, height: 18, padding: 0, border: '1px solid rgba(255,255,255,0.28)', background: 'transparent', cursor: 'pointer' }}
                  />
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: shellTokens.accent }}>
                  Finish
                </span>
                {ATOMIC_PLASTIC_FINISHES.map((fin) => (
                  <ChromeButton
                    key={fin.id}
                    variant="pill"
                    pressed={plasticFinish === fin.id}
                    onClick={() => onPlasticFinishChange(fin.id)}
                  >
                    {fin.name}
                  </ChromeButton>
                ))}
                <ChromeButton
                  variant="pill"
                  pressed={soundEffects}
                  onClick={() => onSoundEffectsChange(!soundEffects)}
                >
                  {soundEffects ? 'Clicks ON' : 'Clicks OFF'}
                </ChromeButton>
                <ChromeButton
                  variant="pill"
                  pressed={powerOnAnimation}
                  onClick={() => onPowerOnAnimationChange(!powerOnAnimation)}
                >
                  {powerOnAnimation ? 'Power Glow ON' : 'Power Glow OFF'}
                </ChromeButton>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: shellTokens.accent, minWidth: 48 }}>
                  Circuit
                </span>
                {ATOMIC_CIRCUIT_PRESETS.map((preset) => (
                  <ChromeButton
                    key={preset.id}
                    variant="pill"
                    pressed={circuit === preset.id}
                    onClick={() => onCircuitChange(preset.id)}
                  >
                    {preset.name}
                  </ChromeButton>
                ))}
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, width: 175 }}>
                  <Input
                    value={customCircuitUrl}
                    placeholder="Custom PCB URL..."
                    aria-label="Custom circuit image URL"
                    onChange={(e) => setCustomCircuitUrl(e.target.value)}
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      if (customCircuitUrl.trim()) onCircuitChange(customCircuitUrl.trim());
                    }}
                  >
                    Set
                  </Button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: shellTokens.accent }}>
                  Circuit {Math.round(circuitOpacity * 100)}%
                </span>
                <div style={{ width: 96 }}>
                  <HorizontalSlider
                    value={Math.round(circuitOpacity * 100)}
                    min={0}
                    max={100}
                    step={5}
                    aria-label="Circuit transparency"
                    onChange={(v) => onCircuitOpacityChange(v / 100)}
                  />
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: shellTokens.accent }}>
                  Resin {Math.round(plasticOpacity * 100)}%
                </span>
                <div style={{ width: 96 }}>
                  <HorizontalSlider
                    value={Math.round(plasticOpacity * 100)}
                    min={0}
                    max={100}
                    step={5}
                    aria-label="Plastic transparency"
                    onChange={(v) => onPlasticOpacityChange(v / 100)}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: shellTokens.accent, minWidth: 48 }}>
                  Glow
                </span>
                <ChromeButton
                  variant="pill"
                  pressed={accentColor === undefined}
                  onClick={() => {
                    onAccentColorChange(undefined);
                    onDisplayColorChange(undefined);
                  }}
                >
                  Match Shell
                </ChromeButton>
                {ATOMIC_ACCENT_PRESETS.map((acc) => (
                  <ChromeButton
                    key={acc.id}
                    variant="pill"
                    pressed={accentColor === acc.id}
                    onClick={() => onAccentColorChange(acc.id)}
                  >
                    {acc.name}
                  </ChromeButton>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: shellTokens.accent }}>
                  LCD
                </span>
                <Select
                  value={displayColor ?? 'sync'}
                  aria-label="LCD display color"
                  onValueChange={(next) =>
                    onDisplayColorChange(next === 'sync' ? undefined : next)
                  }
                  options={[
                    { value: 'sync', label: 'Sync to Glow' },
                    ...ATOMIC_ACCENT_PRESETS.map((a) => ({ value: a.id, label: a.name })),
                  ]}
                />
              </div>
            </div>
          </section>
        )}

        {route.view === 'docs' ? (
          <DocsView
            activeDocId={route.docId}
            onSelectDoc={navigateDoc}
            onBackToPlayground={navigatePlayground}
          />
        ) : (
        <main
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(320px, auto) minmax(340px, 1fr)',
            gap: 28,
            alignItems: 'start',
          }}
        >
          {/* Left Column: Full Composed Classified Player Stack */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#89a5c4' }}>
              {theme === 'atomic-plastic' ? 'Retro Handheld Pod' : 'Composed Player Stack'}
            </div>
            <PlayerStack
              showEqualizer={eqOpen}
              showPlaylist={playlistOpen}
              player={{
                handheldMode,
                onHandheldModeChange: setHandheldMode,
                trackTitle: activeTrack
                  ? `${activeTrackIndex + 1}. ${activeTrack.artist ? `${activeTrack.artist} - ` : ''}${activeTrack.title}`
                  : 'No Track Loaded',
                currentTime,
                duration: activeTrack?.durationSeconds ?? 0,
                kbps: activeTrack?.kbps ?? 128,
                khz: activeTrack?.khz ?? 44,
                channels: activeTrack?.channels ?? 'stereo',
                status,
                volume,
                balance,
                shuffle,
                repeat,
                shaded: mainShaded,
                onPlay: handlePlay,
                onPause: handlePause,
                onStop: handleStop,
                onPrev: handlePrev,
                onNext: handleNext,
                onEject: () => fileInputRef.current?.click(),
                onSeek: (sec) => {
                  setCurrentTime(sec);
                  engineRef.current?.seekFile(sec);
                },
                onVolumeChange: setVolume,
                onBalanceChange: setBalance,
                onToggleShuffle: setShuffle,
                onToggleRepeat: setRepeat,
                onToggleEq: setEqOpen,
                onTogglePlaylist: setPlaylistOpen,
                onToggleShade: () => setMainShaded((s) => !s),
              }}
              equalizer={{
                enabled: eqEnabled,
                auto: eqAuto,
                preamp,
                bands,
                activePresetName,
                shaded: eqShaded,
                onToggleEnabled: setEqEnabled,
                onToggleAuto: setEqAuto,
                onPreampChange: setPreamp,
                onBandChange: (idx, val) => {
                  setActivePresetName('Custom');
                  setBands((prev) => prev.map((b, i) => (i === idx ? val : b)));
                },
                onSelectPreset: (preset) => {
                  setActivePresetName(preset.name);
                  setPreamp(preset.preamp);
                  setBands([...preset.bands]);
                },
                onToggleShade: () => setEqShaded((s) => !s),
                onClose: () => setEqOpen(false),
              }}
              playlist={{
                tracks,
                activeTrackId,
                currentTime,
                shaded: plShaded,
                onSelectTrack: (track) => {
                  setActiveTrackId(track.id);
                  setCurrentTime(0);
                  if (status === 'playing') {
                    startPlayback(track, 0);
                  }
                },
                onAddTracks: () => fileInputRef.current?.click(),
                onOpenFolder: () => fileInputRef.current?.click(),
                onRemoveTrack: (id) => {
                  setTracks((prev) => prev.filter((t) => t.id !== id));
                },
                onMoveTrackUp: (id) => {
                  setTracks((prev) => {
                    const idx = prev.findIndex((t) => t.id === id);
                    if (idx <= 0) return prev;
                    const copy = [...prev];
                    [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                    return copy;
                  });
                },
                onMoveTrackDown: (id) => {
                  setTracks((prev) => {
                    const idx = prev.findIndex((t) => t.id === id);
                    if (idx < 0 || idx >= prev.length - 1) return prev;
                    const copy = [...prev];
                    [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                    return copy;
                  });
                },
                onPrev: handlePrev,
                onPlay: handlePlay,
                onPause: handlePause,
                onStop: handleStop,
                onNext: handleNext,
                onToggleShade: () => setPlShaded((s) => !s),
                onClose: () => setPlaylistOpen(false),
              }}
            />
          </div>

          {/* Right Column: Complete Modular Primitives Showcase */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#89a5c4' }}>
              Modular Primitives Gallery ({activeThemeMeta.name} Theme)
            </div>

            <Window title={controlSuiteTitle} variant="navy" width="100%">
              <Menubar aria-label="Workspace menu">
                <MenubarMenu id="file" label="File">
                  <MenubarItem shortcut="⌘O" onSelect={() => fileInputRef.current?.click()}>
                    Open Audio...
                  </MenubarItem>
                  <MenubarSeparator />
                  <MenubarItem onSelect={() => setDialogOpen(true)}>Preferences</MenubarItem>
                </MenubarMenu>
                <MenubarMenu id="dsp" label="DSP">
                  <MenubarItem onSelect={() => setEqEnabled((e) => !e)}>
                    {eqEnabled ? 'Bypass EQ' : 'Enable EQ'}
                  </MenubarItem>
                  <MenubarItem
                    onSelect={() =>
                      toast({
                        title: 'DSP SNAPSHOT',
                        description: `Driver ${outputDriver.toUpperCase()} · Range ${freqRange[0]}–${freqRange[1]}%`,
                      })
                    }
                  >
                    Notify Status
                  </MenubarItem>
                </MenubarMenu>
              </Menubar>

              <Tabs defaultValue="controls">
                <TabsList aria-label="Primitive categories">
                  <TabsTrigger value="controls">Controls</TabsTrigger>
                  <TabsTrigger value="menus">Overlays &amp; Nav</TabsTrigger>
                  <TabsTrigger value="forms">Forms &amp; Auth</TabsTrigger>
                  <TabsTrigger value="layout">Data &amp; Layout</TabsTrigger>
                  <TabsTrigger value="code">JSX Code</TabsTrigger>
                </TabsList>

                <TabsContent value="controls">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                      <Switch
                        checked={crossfade}
                        onCheckedChange={setCrossfade}
                        label="Crossfade Engine"
                      />
                      <Checkbox
                        checked={replayGain}
                        onCheckedChange={(v) => setReplayGain(v)}
                        label="ReplayGain (Tri-state)"
                      />
                    </div>

                    <Separator />

                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                      <RadioGroup
                        value={outputDriver}
                        onValueChange={setOutputDriver}
                        orientation="horizontal"
                        aria-label="Output driver"
                      >
                        <RadioGroupItem value="directsound" label="DirectSound" />
                        <RadioGroupItem value="wasapi" label="WASAPI" />
                        <RadioGroupItem value="asio" label="ASIO" />
                      </RadioGroup>

                      <ToggleGroup
                        type="multiple"
                        value={dspFlags}
                        onValueChange={(next) => setDspFlags(next as string[])}
                        aria-label="DSP modules"
                        options={[
                          { value: 'limiter', label: 'LIM' },
                          { value: 'dither', label: 'DITHER' },
                          { value: 'mono', label: 'MONO' },
                        ]}
                      />
                    </div>

                    <Separator />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'center' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <Progress value={cpuLoad} segmented aria-label="DSP Buffer" />
                        <HorizontalSlider
                          value={cpuLoad}
                          min={0}
                          max={100}
                          onChange={setCpuLoad}
                          aria-label="CPU Throttle"
                        />
                        <RangeSlider
                          value={freqRange}
                          min={0}
                          max={100}
                          onChange={setFreqRange}
                          aria-label="Passband Range"
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <VerticalSlider
                          value={cpuLoad}
                          min={0}
                          max={100}
                          step={1}
                          height={52}
                          label="CPU"
                          aria-label="CPU level"
                          onChange={setCpuLoad}
                        />
                        <VerticalSlider
                          value={netRate}
                          min={0}
                          max={100}
                          step={1}
                          height={52}
                          label="NET"
                          aria-label="Net level"
                          onChange={setNetRate}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                      <Button size="sm" variant="default">Default</Button>
                      <Button size="sm" variant="secondary">Secondary</Button>
                      <Button size="sm" variant="outline">Outline</Button>
                      <Button size="sm" variant="destructive">Destroy</Button>
                      <Button size="sm" variant="ghost">Ghost</Button>
                      <Button
                        size="icon"
                        variant="secondary"
                        aria-label="Quick Add"
                        onClick={() => toast({ title: 'ACTION', description: 'Icon button triggered.' })}
                      >
                        <PlusIcon size={9} />
                      </Button>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                      <Toolbar aria-label="DSP quick actions">
                        <ToolbarButton onClick={handlePlay}>Play</ToolbarButton>
                        <ToolbarButton onClick={handleStop}>Stop</ToolbarButton>
                        <ToolbarSeparator />
                        <ToolbarButton
                          onClick={() =>
                            toast({
                              title: 'TOAST ALERT',
                              description: 'RetroDeck UI notification active.',
                              actionLabel: 'Undo',
                              onAction: () => setLastMenuAction('Toast Undone'),
                            })
                          }
                        >
                          Trigger Toast
                        </ToolbarButton>
                      </Toolbar>

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <JogDial
                          value={scrubFrame}
                          min={0}
                          max={240}
                          step={1}
                          unitsPerRevolution={48}
                          size={44}
                          ticks={20}
                          aria-label="Timeline scrub jog dial"
                          title={`Scrub Counter: ${String(Math.floor(scrubFrame / 24)).padStart(2, '0')}:${String(scrubFrame % 24).padStart(2, '0')}`}
                          onChange={setScrubFrame}
                        />
                        <LcdDisplay style={{ padding: '6px 9px' }}>
                          <PixelDigits
                            value={`${String(Math.floor(scrubFrame / 24)).padStart(2, '0')}:${String(scrubFrame % 24).padStart(2, '0')}`}
                            pixelSize={2}
                            aria-label="Scrub counter"
                          />
                        </LcdDisplay>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="menus">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <NavigationMenu aria-label="Audio navigation">
                      <NavigationMenuLink href="#deck" active onClick={(e) => e.preventDefault()}>
                        Deck
                      </NavigationMenuLink>
                      <NavigationMenuItem id="modules" label="Modules">
                        <div style={{ padding: 6, fontSize: 10 }}>
                          <strong>Active Modules:</strong> AudioPlayer, EqualizerPanel, PlaylistPanel
                        </div>
                      </NavigationMenuItem>
                      <NavigationMenuLink href="#docs" onClick={(e) => e.preventDefault()}>
                        API
                      </NavigationMenuLink>
                    </NavigationMenu>

                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                      <Select
                        value={sampleMode}
                        onValueChange={setSampleMode}
                        aria-label="Sample rate"
                        options={[
                          { value: '44khz', label: '44.1 kHz / 16-bit' },
                          { value: '48khz', label: '48.0 kHz / 24-bit' },
                          { value: '96khz', label: '96.0 kHz / 32-bit' },
                        ]}
                      />

                      <DropdownMenu
                        trigger={<ChromeButton variant="pill">Actions ▾</ChromeButton>}
                      >
                        <DropdownMenuLabel>Session Actions</DropdownMenuLabel>
                        <DropdownMenuItem shortcut="⌘P" onSelect={() => setLastMenuAction('Preset Saved')}>
                          Save Preset
                        </DropdownMenuItem>
                        <DropdownMenuItem shortcut="⌘R" onSelect={() => setLastMenuAction('Buffers Flushed')}>
                          Flush Buffers
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onSelect={() => {
                            const preset = DEFAULT_EQ_PRESETS[Math.floor(Math.random() * DEFAULT_EQ_PRESETS.length)];
                            setActivePresetName(preset.name);
                            setPreamp(preset.preamp);
                            setBands([...preset.bands]);
                            setLastMenuAction(`Loaded ${preset.name}`);
                          }}
                        >
                          Randomize EQ
                        </DropdownMenuItem>
                      </DropdownMenu>

                      <Popover
                        title="DSP STATUS"
                        trigger={<ChromeButton variant="pill">Popover</ChromeButton>}
                      >
                        <LcdDisplay style={{ padding: '5px 7px' }}>
                          <div style={{ fontSize: 9.5, color: 'var(--wc-lcd-text, #ffffff)' }}>
                            Driver: <strong>{outputDriver.toUpperCase()}</strong>
                          </div>
                          <div style={{ fontSize: 8.5, color: 'var(--wc-lcd-text-ice, #b8d4ff)', marginTop: 2 }}>
                            Range: {freqRange[0]}%–{freqRange[1]}% · {dspFlags.join(', ') || 'none'}
                          </div>
                        </LcdDisplay>
                      </Popover>

                      <HoverCard
                        title="SKIN PREVIEW"
                        trigger={<ChromeButton variant="pill">Hover Card</ChromeButton>}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Avatar alt="Classified Synth" status="online" size="md" />
                          <div style={{ fontSize: 10 }}>
                            <strong>Classified Synth</strong>
                            <div style={{ opacity: 0.75 }}>Brushed Chrome v1.0</div>
                          </div>
                        </div>
                      </HoverCard>

                      <Tooltip content="Hardware-style LCD tooltip">
                        <ChromeButton variant="pill">Tooltip</ChromeButton>
                      </Tooltip>
                    </div>

                    <ContextMenu
                      menu={
                        <>
                          <ContextMenuLabel>Context Actions</ContextMenuLabel>
                          <ContextMenuItem onSelect={() => setLastMenuAction('Copied Signal')}>
                            Copy Signal Spec
                          </ContextMenuItem>
                          <ContextMenuSeparator />
                          <ContextMenuItem onSelect={() => setAlertOpen(true)}>
                            Reset Equalizer
                          </ContextMenuItem>
                        </>
                      }
                    >
                      <LcdDisplay style={{ padding: '6px 8px', cursor: 'context-menu' }}>
                        <div style={{ fontSize: 9.5, color: 'var(--wc-lcd-text, #c4dcff)' }}>
                          Right-click anywhere in this dot-matrix LCD box to open the ContextMenu.
                        </div>
                      </LcdDisplay>
                    </ContextMenu>

                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                      <ChromeButton variant="pill" onClick={() => setDialogOpen(true)}>
                        Open Dialog
                      </ChromeButton>
                      <ChromeButton variant="pill" onClick={() => setAlertOpen(true)}>
                        Open AlertDialog
                      </ChromeButton>
                      <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--wc-ink-dark)' }}>
                        Last Action: {lastMenuAction}
                      </span>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="forms">
                  <Form
                    onSubmit={(vals) => {
                      setLastMenuAction(`Saved Key for ${vals.station}`);
                      toast({
                        title: 'AUTH VERIFIED',
                        description: `Station "${vals.station}" authenticated with OTP ${otpCode}.`,
                      });
                    }}
                  >
                    <FormField
                      name="station"
                      label="Station ID"
                      placeholder="classified-fm"
                      rules={{
                        required: 'Station ID is required',
                        minLength: { value: 3, message: 'Minimum 3 characters' },
                      }}
                    />

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <Label htmlFor="stream-pass" pixel required>
                        Stream Key
                      </Label>
                      <PasswordToggleField
                        id="stream-pass"
                        name="streamKey"
                        defaultValue="classified-chrome-key"
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <Label pixel>Hardware OTP Pin</Label>
                      <OneTimePasswordField
                        value={otpCode}
                        onChange={setOtpCode}
                        length={6}
                        aria-label="Hardware OTP Pin"
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 2 }}>
                      <FormSubmit>Verify & Save</FormSubmit>
                    </div>
                  </Form>
                </TabsContent>

                <TabsContent value="layout">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 10, alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <Avatar alt="Classified Synth" status="online" size="sm" />
                        <Avatar alt="Classified UI" status="online" size="md" />
                        <Avatar alt="Auto Pilot" status="offline" size="lg" />
                      </div>
                      <AspectRatio ratio={16 / 4}>
                        <div style={{ fontSize: 9.5, color: 'var(--wc-lcd-text, #dbeaff)', padding: '0 8px', textAlign: 'center' }}>
                          AspectRatio (16:4) Locked LCD Viewport
                        </div>
                      </AspectRatio>
                    </div>

                    <Collapsible title="Single Collapsible Panel" defaultOpen={false}>
                      Standalone collapsible section matching the brushed-chrome header & cobalt panel.
                    </Collapsible>

                    <Accordion type="single" defaultValue={['dsp']}>
                      <AccordionItem value="dsp" title="DSP Routing Matrix">
                        Signal path: Input → Preamp ({preamp} dB) → 10-Band Peaking EQ → Stereo Panner → Output Gain.
                      </AccordionItem>
                      <AccordionItem value="skin" title="Classified v5.5 Spec">
                        Built with pure CSS variables, 1px hard chrome bevels, deep press states, and zero external runtime deps.
                      </AccordionItem>
                    </Accordion>

                    <ScrollArea height={70}>
                      <div style={{ padding: '4px 6px', lineHeight: 1.5 }}>
                        <div>[00:01] Initialized RetroDeck CSS Tokens</div>
                        <div>[00:02] Mounted 10-Band BiquadFilterNode Chain</div>
                        <div>[00:03] Loaded Menubar, ContextMenu, NavigationMenu, Toolbar</div>
                        <div>[00:04] Loaded Form, Label, OTP Field, Password Toggle</div>
                        <div>[00:05] Loaded Avatar, AspectRatio, Alert, Collapsible, Toast</div>
                      </div>
                    </ScrollArea>

                    <Grid columns="1fr 1fr" gap={8}>
                      <Alert variant="info">
                        <AlertTitle>DSP Synced</AlertTitle>
                        <AlertDescription>24-bit stream ready.</AlertDescription>
                      </Alert>
                      <Alert variant="destructive">
                        <AlertTitle>Peak Clipping</AlertTitle>
                        <AlertDescription>Headroom below 0.5 dB.</AlertDescription>
                      </Alert>
                    </Grid>
                  </div>
                </TabsContent>

                <TabsContent value="code">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text size="xs">Live JSX reflecting your active theme &amp; Atomic Plastic choices:</Text>
                      <Button size="sm" variant="secondary" onClick={copySnippet}>
                        {copiedCode ? '✓ Copied JSX' : 'Copy JSX'}
                      </Button>
                    </div>
                    <LcdDisplay style={{ padding: '8px 10px' }}>
                      <pre
                        style={{
                          margin: 0,
                          fontSize: 10,
                          lineHeight: 1.45,
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                          color: 'var(--wc-lcd-text, #dbeaff)',
                          whiteSpace: 'pre-wrap',
                          overflowX: 'auto',
                        }}
                      >
                        {liveJsxSnippet}
                      </pre>
                    </LcdDisplay>
                  </div>
                </TabsContent>
              </Tabs>
            </Window>

            <Window title="TELEMETRY LCD" variant="tabbed" width="100%" showMinimize={false}>
              <LcdDisplay style={{ padding: '7px 9px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <PixelDigits
                    value={`${String(cpuLoad).padStart(2, '0')}:${String(netRate).padStart(2, '0')}`}
                    pixelSize={2}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <LcdMarquee
                      text={telemetryOn ? `DRIVER ${outputDriver.toUpperCase()} // ${sampleMode.toUpperCase()}` : 'TELEMETRY STANDBY'}
                      animate={telemetryOn}
                    />
                    <div style={{ fontSize: 8, color: 'var(--wc-lcd-text-ice, #9cc0ff)', marginTop: 2 }}>
                      PRESET {activePresetName.toUpperCase()} · {lastMenuAction.toUpperCase()}
                    </div>
                  </div>
                  <PillToggle active={telemetryOn} led onChange={setTelemetryOn}>
                    LIVE
                  </PillToggle>
                </div>
              </LcdDisplay>
              <ListBox
                items={serviceItems}
                activeId={selectedService}
                height={76}
                aria-label="Library modules"
                onSelect={(id) => setSelectedService(id)}
              />
            </Window>

            <Grid columns={2} gap={12}>
              <Card circuit="audio-dsp">
                <CardHeader>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <CardTitle>Audio DSP Card</CardTitle>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <Badge variant="default">48K</Badge>
                      <Badge variant="secondary">24B</Badge>
                      <Badge variant="accent">DAC-96K</Badge>
                    </div>
                  </div>
                  <CardDescription>
                    Card primitive with user-chosen <code style={{ fontSize: 9 }}>circuit="audio-dsp"</code>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Text size="xs">
                    Pass any preset name or image URL via <code style={{ fontSize: 9 }}>circuit</code>.
                  </Text>
                </CardContent>
              </Card>

              <Card variant="lcd" circuit="motherboard">
                <CardHeader>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <CardTitle>Logic Bus Card</CardTitle>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <Badge variant="lcd">BUS-68K</Badge>
                      <Badge variant="outline">LCD</Badge>
                    </div>
                  </div>
                  <CardDescription>
                    <code style={{ fontSize: 9 }}>variant="lcd"</code> with <code style={{ fontSize: 9 }}>circuit="motherboard"</code>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Text size="xs">
                    Automatic OLED text contrast &amp; CardFooter support.
                  </Text>
                </CardContent>
                <CardFooter>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => toast({ title: 'BUS ACTIVE', description: 'CardFooter action clicked.' })}
                  >
                    Inspect Bus
                  </Button>
                </CardFooter>
              </Card>
            </Grid>
          </div>
        </main>
        )}
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="DECK PREFERENCES"
        description="Configure your RetroDeck audio workspace. Press Escape or click close to dismiss."
        footer={
          <>
            <ChromeButton variant="pill" onClick={() => setDialogOpen(false)}>
              Close
            </ChromeButton>
            <ChromeButton
              variant="pill"
              onClick={() => {
                setLastMenuAction('Preferences Applied');
                setDialogOpen(false);
              }}
            >
              Apply
            </ChromeButton>
          </>
        }
      >
        <LcdDisplay style={{ padding: '6px 8px' }}>
          <div style={{ fontSize: 9.5, color: '#ffffff' }}>
            Active Driver: {outputDriver.toUpperCase()} · {sampleMode.toUpperCase()}
          </div>
        </LcdDisplay>
      </Dialog>

      <AlertDialog
        open={alertOpen}
        onOpenChange={setAlertOpen}
        title="RESET EQUALIZER?"
        description="This will reset the Preamp and all 10 EQ bands back to 0 dB (Flat)."
        cancelLabel="Cancel"
        confirmLabel="Reset EQ"
        onConfirm={() => {
          setActivePresetName('Flat');
          setPreamp(0);
          setBands([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
          setLastMenuAction('EQ Reset to Flat');
        }}
      />
    </div>
  );
};

export const App: React.FC = () => {
  const [theme, setTheme] = useState<RetroDeckThemeName>('classified');
  const [shellColor, setShellColor] = useState<AtomicShellColor>('atomic-emerald');
  const [accentColor, setAccentColor] = useState<AtomicAccentColor | undefined>(undefined);
  const [displayColor, setDisplayColor] = useState<AtomicAccentColor | undefined>(undefined);
  const [circuit, setCircuit] = useState<AtomicCircuit>('handheld-pcb');
  const [circuitOpacity, setCircuitOpacity] = useState(0.85);
  const [plasticOpacity, setPlasticOpacity] = useState(0.45);
  const [plasticFinish, setPlasticFinish] = useState<AtomicPlasticFinish>('crystal');
  const [soundEffects, setSoundEffects] = useState(false);
  const [powerOnAnimation, setPowerOnAnimation] = useState(true);
  return (
    <RetroDeckTheme
      theme={theme}
      shellColor={shellColor}
      onShellColorChange={setShellColor}
      accentColor={accentColor}
      displayColor={displayColor}
      circuit={circuit}
      onCircuitChange={setCircuit}
      circuitOpacity={circuitOpacity}
      plasticOpacity={plasticOpacity}
      plasticFinish={plasticFinish}
      soundEffects={soundEffects}
      powerOnAnimation={powerOnAnimation}
    >
      <ToastProvider>
        <DemoContent
          theme={theme}
          onThemeChange={setTheme}
          shellColor={shellColor}
          onShellColorChange={setShellColor}
          accentColor={accentColor}
          onAccentColorChange={setAccentColor}
          displayColor={displayColor}
          onDisplayColorChange={setDisplayColor}
          circuit={circuit}
          onCircuitChange={setCircuit}
          circuitOpacity={circuitOpacity}
          onCircuitOpacityChange={setCircuitOpacity}
          plasticOpacity={plasticOpacity}
          onPlasticOpacityChange={setPlasticOpacity}
          plasticFinish={plasticFinish}
          onPlasticFinishChange={setPlasticFinish}
          soundEffects={soundEffects}
          onSoundEffectsChange={setSoundEffects}
          powerOnAnimation={powerOnAnimation}
          onPowerOnAnimationChange={setPowerOnAnimation}
        />
      </ToastProvider>
    </RetroDeckTheme>
  );
};
