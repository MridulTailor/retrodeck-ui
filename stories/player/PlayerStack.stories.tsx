import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  AtomicHandheld,
  AudioPlayer,
  DEFAULT_EQ_PRESETS,
  EqualizerPanel,
  PlayerStack,
  PlaylistPanel,
  type MediaTrack,
  type PlayerStatus,
} from 'retrodeck-ui/player';

const SAMPLE_TRACKS: MediaTrack[] = [
  {
    id: 'trk-1',
    title: 'Night Driver',
    artist: 'Cobalt Echo',
    durationSeconds: 322,
  },
  {
    id: 'trk-2',
    title: 'Phosphor Drift',
    artist: 'VFD Telemetry',
    durationSeconds: 248,
  },
  {
    id: 'trk-3',
    title: 'Mercury Transit',
    artist: 'Chrome Subchassis',
    durationSeconds: 194,
  },
  {
    id: 'trk-4',
    title: 'Clear Shell 98',
    artist: 'Atomic Oscillator',
    durationSeconds: 276,
  },
];

const InteractiveRack: React.FC<{ initialStatus?: PlayerStatus }> = ({
  initialStatus = 'playing',
}) => {
  const [status, setStatus] = useState<PlayerStatus>(initialStatus);
  const [activeId, setActiveId] = useState(SAMPLE_TRACKS[0].id);
  const [currentTime, setCurrentTime] = useState(84);
  const [volume, setVolume] = useState(76);
  const [balance, setBalance] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(true);
  const [eqEnabled, setEqEnabled] = useState(true);
  const [eqAuto, setEqAuto] = useState(false);
  const [preamp, setPreamp] = useState(2);
  const [bands, setBands] = useState<number[]>([3, 2, 1, -1, -2, 0, 2, 4, 5, 4]);

  const activeIndex = Math.max(
    0,
    SAMPLE_TRACKS.findIndex((t) => t.id === activeId)
  );
  const activeTrack = SAMPLE_TRACKS[activeIndex] ?? SAMPLE_TRACKS[0];

  const stepTrack = (delta: number) => {
    const nextIdx = (activeIndex + delta + SAMPLE_TRACKS.length) % SAMPLE_TRACKS.length;
    setActiveId(SAMPLE_TRACKS[nextIdx].id);
    setCurrentTime(0);
  };

  return (
    <PlayerStack
      player={{
        title: 'RETRODECK STUDIO',
        trackTitle: `${activeIndex + 1}. ${activeTrack.artist} - ${activeTrack.title}`,
        currentTime,
        duration: activeTrack.durationSeconds,
        kbps: 192,
        khz: 44,
        channels: 'stereo',
        status,
        volume,
        balance,
        shuffle,
        repeat,
        onPlay: () => setStatus('playing'),
        onPause: () => setStatus('paused'),
        onStop: () => {
          setStatus('stopped');
          setCurrentTime(0);
        },
        onPrev: () => stepTrack(-1),
        onNext: () => stepTrack(1),
        onSeek: setCurrentTime,
        onVolumeChange: setVolume,
        onBalanceChange: setBalance,
        onToggleShuffle: setShuffle,
        onToggleRepeat: setRepeat,
      }}
      equalizer={{
        enabled: eqEnabled,
        auto: eqAuto,
        preamp,
        bands,
        presets: DEFAULT_EQ_PRESETS,
        onToggleEnabled: setEqEnabled,
        onToggleAuto: setEqAuto,
        onPreampChange: setPreamp,
        onBandChange: (i, v) =>
          setBands((prev) => prev.map((bandVal, idx) => (idx === i ? v : bandVal))),
        onSelectPreset: (preset) => {
          setPreamp(preset.preamp);
          setBands([...preset.bands]);
        },
      }}
      playlist={{
        tracks: SAMPLE_TRACKS,
        activeTrackId: activeId,
        currentTime,
        onSelectTrack: (track) => {
          setActiveId(track.id);
          setCurrentTime(0);
          setStatus('playing');
        },
        onPlay: () => setStatus('playing'),
        onPause: () => setStatus('paused'),
        onStop: () => setStatus('stopped'),
        onPrev: () => stepTrack(-1),
        onNext: () => stepTrack(1),
      }}
    />
  );
};

const meta: Meta<typeof PlayerStack> = {
  title: 'Player/PlayerStack',
  component: PlayerStack,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Composed audio rack that adapts automatically across `classified`, `liquid-mint` (`LiquidMintPod`), `studio-hifi` (`StudioHiFiDeck`), and `atomic-plastic` (`AtomicHandheld`). Switch themes from the toolbar or inspect dedicated theme stories below.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof PlayerStack>;

export const AdaptiveStack: Story = {
  render: () => <InteractiveRack />,
};

export const ClassifiedChromeRack: Story = {
  parameters: {
    retroDeck: { fixedTheme: 'classified' },
  },
  render: () => <InteractiveRack />,
};

export const LiquidMintDeck: Story = {
  parameters: {
    retroDeck: { fixedTheme: 'liquid-mint' },
  },
  render: () => <InteractiveRack />,
};

export const StudioHiFiRack: Story = {
  parameters: {
    retroDeck: { fixedTheme: 'studio-hifi' },
  },
  render: () => <InteractiveRack />,
};

export const AtomicHandheldAudio: Story = {
  parameters: {
    retroDeck: { fixedTheme: 'atomic-plastic' },
  },
  render: () => (
    <AtomicHandheld
      defaultMode="audio"
      status="playing"
      trackTitle="1. Cobalt Echo - Night Driver"
      currentTime={84}
      duration={322}
      kbps={192}
      khz={44}
      volume={78}
      repeat
    />
  ),
};

export const AtomicHandheldGamePak: Story = {
  parameters: {
    retroDeck: { fixedTheme: 'atomic-plastic' },
  },
  render: () => (
    <AtomicHandheld
      defaultMode="game"
      defaultCartridge="brick"
      shellColor="atomic-emerald"
      plasticFinish="crystal"
      circuit="handheld-pcb"
    />
  ),
};

export const StandaloneAudioPlayer: Story = {
  render: () => (
    <AudioPlayer
      title="MONITOR DECK"
      trackTitle="2. VFD Telemetry - Phosphor Drift"
      currentTime={42}
      duration={248}
      kbps={320}
      khz={48}
      status="playing"
      volume={82}
    />
  ),
};

export const StandaloneEqualizerAndPlaylist: Story = {
  parameters: {
    retroDeck: { fixedTheme: 'classified' },
  },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <EqualizerPanel
        enabled
        preamp={1.5}
        bands={[4, 3, 1, 0, -1, 0, 2, 4, 5, 3]}
      />
      <PlaylistPanel tracks={SAMPLE_TRACKS} activeTrackId="trk-2" currentTime={42} />
    </div>
  ),
};
