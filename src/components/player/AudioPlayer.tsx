import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  ChromeButton,
  HorizontalSlider,
  LcdDisplay,
  LcdMarquee,
  PauseIcon,
  PillToggle,
  PixelDigits,
  PlayIcon,
  PulseBadgeIcon,
  RepeatIcon,
  ShuffleIcon,
  StopIcon,
  TransportCluster,
  Window,
  resolveElementTheme,
  useRetroDeckTheme,
  type RetroDeckThemeName,
} from '../primitives';
import { LiquidMintPod } from './LiquidMintPod';
import { StudioHiFiDeck } from './StudioHiFiDeck';
import { AtomicHandheld } from './AtomicHandheld';
import { formatShortTime, formatTime, type PlayerStatus } from './types';

export interface AudioPlayerProps {
  title?: string;
  trackTitle?: string;
  currentTime?: number;
  duration?: number;
  kbps?: number;
  khz?: number;
  channels?: 'stereo' | 'mono';
  status?: PlayerStatus;
  volume?: number;
  balance?: number;
  shuffle?: boolean;
  repeat?: boolean;
  eqOpen?: boolean;
  playlistOpen?: boolean;
  shaded?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onStop?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onEject?: () => void;
  onSeek?: (seconds: number) => void;
  onVolumeChange?: (volume: number) => void;
  onBalanceChange?: (balance: number) => void;
  onToggleShuffle?: (active: boolean) => void;
  onToggleRepeat?: (active: boolean) => void;
  onToggleEq?: (open: boolean) => void;
  onTogglePlaylist?: (open: boolean) => void;
  onToggleShade?: () => void;
  onMinimize?: () => void;
  onClose?: () => void;
  onBadgeClick?: () => void;
  /** Default mode for `AtomicHandheld` (`'audio' | 'game'`). */
  handheldMode?: 'audio' | 'game';
  onHandheldModeChange?: (mode: 'audio' | 'game') => void;
  className?: string;
}

const STATUS_TICKS = ['O', 'A', 'I', 'D', 'V'] as const;

export const AudioPlayer: React.FC<AudioPlayerProps> = (props) => {
  const contextTheme = useRetroDeckTheme();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [domTheme, setDomTheme] = useState<RetroDeckThemeName | null>(null);

  useLayoutEffect(() => {
    setDomTheme(resolveElementTheme(hostRef.current, contextTheme));
  }, [contextTheme]);

  const activeTheme = domTheme ?? contextTheme;
  if (activeTheme === 'liquid-mint') {
    return (
      <div ref={hostRef} style={{ display: 'contents' }}>
        <LiquidMintPod {...props} />
      </div>
    );
  }
  if (activeTheme === 'studio-hifi') {
    return (
      <div ref={hostRef} style={{ display: 'contents' }}>
        <StudioHiFiDeck {...props} />
      </div>
    );
  }
  if (activeTheme === 'atomic-plastic') {
    return (
      <div ref={hostRef} style={{ display: 'contents' }}>
        <AtomicHandheld {...props} />
      </div>
    );
  }

  const {
    title = 'AUDIO PLAYER',
    trackTitle = '1. Classified Synth - Intro Loop (0:05)',
    currentTime = 0,
    duration = 5,
    kbps = 128,
    khz = 44,
    channels = 'stereo',
    status = 'stopped',
    volume = 75,
    balance = 0,
    shuffle = false,
    repeat = false,
    eqOpen = true,
    playlistOpen = true,
    shaded = false,
    onPlay,
    onPause,
    onStop,
    onPrev,
    onNext,
    onEject,
    onSeek,
    onVolumeChange,
    onBalanceChange,
    onToggleShuffle,
    onToggleRepeat,
    onToggleEq,
    onTogglePlaylist,
    onToggleShade,
    onMinimize,
    onClose,
    onBadgeClick,
    className = '',
  } = props;
  const displayTime = formatTime(currentTime);
  const marqueeLabel = duration > 0 ? `${trackTitle} (${formatShortTime(duration)})` : trackTitle;

  const statusGlyph =
    status === 'playing' ? (
      <PlayIcon size={8} />
    ) : status === 'paused' ? (
      <PauseIcon size={8} />
    ) : (
      <StopIcon size={7} />
    );

  return (
    <div ref={hostRef} style={{ display: 'contents' }}>
      <Window
        title={title}
        variant="navy"
        width={275}
        shaded={shaded}
        onToggleShade={onToggleShade}
        onMinimize={onMinimize}
        onClose={onClose}
        className={className}
      >
      {/* Top Cobalt Dot-Matrix LCD + Stepped Silver Controls Peninsula */}
      <div className="wc-player__screen-wrap">
        <LcdDisplay className="wc-player__lcd">
          <div className="wc-player__top">
            <div className="wc-player__oaidv" aria-hidden="true">
              {STATUS_TICKS.map((letter) => (
                <span
                  key={letter}
                  title={letter}
                  className={`wc-player__oaidv-tick ${
                    letter === 'I' && status === 'playing' ? 'wc-player__oaidv-tick--active' : ''
                  }`}
                />
              ))}
            </div>

            <div className="wc-player__lcd-main">
              <div className="wc-player__lcd-row1">
                <span className="wc-player__play-state" aria-label={`Status: ${status}`}>
                  {statusGlyph}
                </span>
                <PixelDigits value={displayTime} pixelSize={2.1} aria-label={`Elapsed ${displayTime}`} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <LcdMarquee text={marqueeLabel} animate={status === 'playing'} />
                </div>
              </div>

              <div className="wc-player__lcd-row2">
                <div className="wc-player__tech">
                  <span>
                    <span className="wc-player__tech-val">{kbps}</span> KBPS
                  </span>
                  <span>
                    <span className="wc-player__tech-val">{khz}</span> KHZ
                  </span>
                </div>
                <div className="wc-player__channels">
                  <span
                    className={`wc-player__channel ${channels === 'mono' ? 'wc-player__channel--active' : ''}`}
                  >
                    MONO
                  </span>
                  <span
                    className={`wc-player__channel ${channels === 'stereo' ? 'wc-player__channel--active' : ''}`}
                  >
                    STEREO
                  </span>
                </div>
              </div>
            </div>
          </div>
        </LcdDisplay>

        {/* Stepped Silver Peninsula for Volume, Balance, EQ & PL */}
        <div className="wc-player__mid-peninsula">
          <HorizontalSlider
            value={volume}
            min={0}
            max={100}
            step={1}
            thumbWidth={14}
            onChange={(v) => onVolumeChange?.(v)}
            aria-label="Volume"
            title={`Volume: ${Math.round(volume)}%`}
          />
          <HorizontalSlider
            value={balance}
            min={-100}
            max={100}
            step={5}
            showFill={false}
            thumbWidth={12}
            onChange={(v) => onBalanceChange?.(v)}
            aria-label="Balance"
            title={`Balance: ${balance === 0 ? 'Center' : balance < 0 ? `L ${Math.abs(balance)}%` : `R ${balance}%`}`}
          />
          <div className="wc-player__toggles-cradle">
            <PillToggle
              active={eqOpen}
              onChange={(next) => onToggleEq?.(next)}
              aria-label="Toggle Equalizer"
              title="Toggle Equalizer"
            >
              EQ
            </PillToggle>
            <PillToggle
              active={playlistOpen}
              onChange={(next) => onTogglePlaylist?.(next)}
              aria-label="Toggle Playlist"
              title="Toggle Playlist"
            >
              PL
            </PillToggle>
          </div>
        </div>
      </div>

      {/* Full-Width Seekbar Groove */}
      <div className="wc-player__seek-groove">
        <HorizontalSlider
          value={Math.min(currentTime, Math.max(1, duration))}
          min={0}
          max={Math.max(1, duration)}
          step={0.5}
          onChange={(sec) => onSeek?.(sec)}
          aria-label="Track seek position"
          title={`${formatTime(currentTime)} / ${formatTime(duration)}`}
        />
      </div>

      {/* Machined Horizontal Faceplate Seam */}
      <div className="wc-player__seam" aria-hidden="true" />

      {/* Bottom Transport + Shuffle/Repeat Island + Amber Prism Mark */}
      <div className="wc-player__bottom">
        <TransportCluster
          status={status}
          onPrev={onPrev}
          onPlay={onPlay}
          onPause={onPause}
          onStop={onStop}
          onNext={onNext}
          onEject={onEject}
        />

        <div className="wc-player__extra-island">
          <PillToggle
            active={shuffle}
            round
            led
            onChange={(next) => onToggleShuffle?.(next)}
            aria-label="Toggle Shuffle"
            title="Shuffle"
          >
            <ShuffleIcon />
          </PillToggle>
          <PillToggle
            active={repeat}
            round
            led
            onChange={(next) => onToggleRepeat?.(next)}
            aria-label="Toggle Repeat"
            title="Repeat"
          >
            <RepeatIcon />
          </PillToggle>
          <ChromeButton
            variant="square"
            style={{
              background: 'transparent',
              border: 'none',
              boxShadow: 'none',
              width: 16,
              height: 16,
            }}
            aria-label="Classified UI info"
            title="Classified UI"
            onClick={onBadgeClick}
          >
            <PulseBadgeIcon size={14} />
          </ChromeButton>
        </div>
      </div>
      </Window>
    </div>
  );
};
