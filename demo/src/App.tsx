import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Accordion,
  AccordionItem,
  AlertDialog,
  AspectRatio,
  Avatar,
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
  HorizontalSlider,
  HoverCard,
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
  Popover,
  Progress,
  RETRODECK_THEMES,
  RadioGroup,
  RadioGroupItem,
  RangeSlider,
  RetroDeckTheme,
  ScrollArea,
  Select,
  Separator,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToastProvider,
  ToggleGroup,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  Tooltip,
  VerticalSlider,
  Window,
  useToast,
  type MediaTrack,
  type PlayerStatus,
  type RetroDeckThemeName,
} from 'retrodeck-ui';
import { ClassifiedAudioEngine, DEMO_TRACKS } from './audioEngine';

interface DemoContentProps {
  theme: RetroDeckThemeName;
  onThemeChange: (next: RetroDeckThemeName) => void;
}

const DemoContent: React.FC<DemoContentProps> = ({ theme, onThemeChange }) => {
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

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          theme === 'liquid-mint'
            ? 'radial-gradient(circle at top, #132220 0%, #06090a 72%)'
            : theme === 'studio-hifi'
            ? 'radial-gradient(circle at top, #22252c 0%, #0c0e12 72%)'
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

      <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, letterSpacing: '0.02em', color: '#ffffff' }}>
              RetroDeck UI
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: '#9ab0c7' }}>
              Lightweight, zero-dependency, skinnable React UI library — <strong>{activeThemeMeta.name}</strong> theme.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8ca3bc' }}>
                Theme:
              </span>
              <ToggleGroup
                type="single"
                value={theme}
                onValueChange={(next) => {
                  if (
                    typeof next === 'string' &&
                    (next === 'classified' || next === 'liquid-mint' || next === 'studio-hifi')
                  ) {
                    onThemeChange(next);
                  }
                }}
                options={RETRODECK_THEMES.map((t) => ({ value: t.id, label: t.name }))}
                aria-label="Theme switcher"
              />
            </div>
            <div style={{ fontSize: 11.5, color: '#8ca3bc' }}>
              Click <strong>Play</strong> for live Web Audio synth + 10-band EQ, or test every primitive below.
            </div>
          </div>
        </header>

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
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#89a5c4' }}>
              Composed Player Stack
            </div>
            <PlayerStack
              showEqualizer={eqOpen}
              showPlaylist={playlistOpen}
              player={{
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

            <Window title="CLASSIFIED CONTROL SUITE" variant="navy" width="100%">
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
                  <TabsTrigger value="menus">Overlays & Nav</TabsTrigger>
                  <TabsTrigger value="forms">Forms & Auth</TabsTrigger>
                  <TabsTrigger value="layout">Data & Layout</TabsTrigger>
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
                          <div style={{ fontSize: 9.5, color: '#ffffff' }}>
                            Driver: <strong>{outputDriver.toUpperCase()}</strong>
                          </div>
                          <div style={{ fontSize: 8.5, color: '#b8d4ff', marginTop: 2 }}>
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

                      <Tooltip content="Hardware-style cobalt tooltip">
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
                        <div style={{ fontSize: 9.5, color: '#c4dcff' }}>
                          Right-click anywhere in this cobalt LCD box to open the ContextMenu.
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
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#1b2836' }}>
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
                        <div style={{ fontSize: 9.5, color: '#dbeaff', padding: '0 8px', textAlign: 'center' }}>
                          AspectRatio (16:4) Locked Cobalt Viewport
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
                        <div>[00:01] Initialized Classified Chrome Tokens</div>
                        <div>[00:02] Mounted 10-Band BiquadFilterNode Chain</div>
                        <div>[00:03] Loaded Menubar, ContextMenu, NavigationMenu, Toolbar</div>
                        <div>[00:04] Loaded Form, Label, OTP Field, Password Toggle</div>
                        <div>[00:05] Loaded Avatar, AspectRatio, Collapsible, HoverCard, Toast</div>
                      </div>
                    </ScrollArea>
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
                    <div style={{ fontSize: 8, color: '#9cc0ff', marginTop: 2 }}>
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
                height={58}
                aria-label="Library modules"
                onSelect={(id) => setSelectedService(id)}
              />
            </Window>
          </div>
        </main>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="CLASSIFIED PREFERENCES"
        description="Configure your brushed-chrome audio workspace. Press Escape or click close to dismiss."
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
  return (
    <RetroDeckTheme theme={theme}>
      <ToastProvider>
        <DemoContent theme={theme} onThemeChange={setTheme} />
      </ToastProvider>
    </RetroDeckTheme>
  );
};
