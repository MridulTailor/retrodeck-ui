import React, { useMemo } from 'react';
import {
  EjectIcon,
  JogDial,
  LcdDisplay,
  LcdMarquee,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  StopIcon,
  Window,
} from '../primitives';
import { PixelDigits } from '../primitives/LcdDisplay';
import { formatShortTime, formatTime } from './types';
import type { AudioPlayerProps } from './AudioPlayer';

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export const StudioHiFiDeck: React.FC<AudioPlayerProps> = ({
  title = 'RETRODECK HI-FI',
  trackTitle = '1. Classified Synth - Intro Loop (0:05)',
  currentTime = 0,
  duration = 5,
  kbps = 128,
  khz = 44,
  channels = 'stereo',
  status = 'stopped',
  volume = 75,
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
  onToggleShuffle,
  onToggleRepeat,
  onToggleEq,
  onTogglePlaylist,
  onToggleShade,
  onMinimize,
  onClose,
  className = '',
}) => {
  const displayTime = formatTime(currentTime);
  const safeDuration = Math.max(1, duration);
  const marqueeLabel = duration > 0 ? `${trackTitle} (${formatShortTime(duration)})` : trackTitle;

  const eqMiniBars = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i < 8; i++) {
      if (status === 'playing') {
        out.push(clamp(Math.round(2.5 + 2.2 * Math.sin(currentTime * 3.8 + i * 0.9)), 1, 5));
      } else {
        out.push(status === 'paused' ? (i % 2) + 1 : 0);
      }
    }
    return out;
  }, [status, currentTime]);

  const statusGlyph =
    status === 'playing' ? (
      <PlayIcon size={8} />
    ) : status === 'paused' ? (
      <PauseIcon size={8} />
    ) : (
      <StopIcon size={7} />
    );

  return (
    <Window
      title={title.includes('AUDIO') ? 'RETRODECK HI-FI' : title}
      variant="navy"
      shaded={shaded}
      onToggleShade={onToggleShade}
      onMinimize={onMinimize}
      onClose={onClose}
      className={`rd-hifi-deck ${className}`.trim()}
    >
      {/* Row 1: Dual Jet-Black VFD OLED Displays (Clock + Track Marquee) */}
      <div className="rd-hifi__top-screens">
        <LcdDisplay className="rd-hifi__clock-lcd" scanlines>
          <div className="rd-hifi__clock-inner">
            <div className="rd-hifi__clock-top">
              <span className="rd-hifi__state-icon" aria-label={`Status: ${status}`}>
                {statusGlyph}
              </span>
              <PixelDigits
                value={displayTime}
                pixelSize={1.85}
                aria-label={`Elapsed ${displayTime}`}
              />
            </div>
            <div className="rd-hifi__mini-eq" aria-hidden="true">
              {eqMiniBars.map((h, col) => (
                <div key={col} className="rd-hifi__mini-eq-col">
                  {Array.from({ length: 5 }).map((_, row) => (
                    <span
                      key={row}
                      className={`rd-hifi__mini-eq-seg ${
                        row < h ? 'rd-hifi__mini-eq-seg--on' : ''
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </LcdDisplay>

        <div className="rd-hifi__right-top">
          <LcdDisplay className="rd-hifi__marquee-lcd" scanlines={false}>
            <LcdMarquee text={marqueeLabel} animate={status === 'playing'} />
          </LcdDisplay>

          <div className="rd-hifi__meta-row">
            <div className="rd-hifi__bitbox">
              <span className="rd-hifi__bit-num">{kbps}</span>
              <span className="rd-hifi__bit-lbl">KBPS</span>
            </div>
            <div className="rd-hifi__bitbox">
              <span className="rd-hifi__bit-num">{khz}</span>
              <span className="rd-hifi__bit-lbl">KHZ</span>
            </div>
            <div className="rd-hifi__channel-leds" aria-label={`Channel mode ${channels}`}>
              <span className={`rd-hifi__led-tag ${channels === 'mono' ? 'rd-hifi__led-tag--on' : ''}`}>
                <i className="rd-hifi__pip" aria-hidden="true" />
                MO
              </span>
              <span className={`rd-hifi__led-tag ${channels === 'stereo' ? 'rd-hifi__led-tag--on' : ''}`}>
                <i className="rd-hifi__pip" aria-hidden="true" />
                ST
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Dual Spun-Aluminum Rotary Knobs (Jog Scrub + Volume) & Rack Toggles */}
      <div className="rd-hifi__dial-deck">
        <div className="rd-hifi__mode-btns">
          <button
            type="button"
            className={`rd-hifi__well-btn rd-hifi__well-btn--tiny ${
              eqOpen ? 'rd-hifi__well-btn--on' : ''
            }`}
            aria-label="Toggle Equalizer"
            aria-pressed={eqOpen}
            title="Equalizer"
            onClick={() => onToggleEq?.(!eqOpen)}
          >
            <span className="rd-hifi__well-cap">EQ</span>
          </button>
          <button
            type="button"
            className={`rd-hifi__well-btn rd-hifi__well-btn--tiny ${
              playlistOpen ? 'rd-hifi__well-btn--on' : ''
            }`}
            aria-label="Toggle Playlist"
            aria-pressed={playlistOpen}
            title="Playlist"
            onClick={() => onTogglePlaylist?.(!playlistOpen)}
          >
            <span className="rd-hifi__well-cap">PL</span>
          </button>
        </div>

        <JogDial
          value={clamp(currentTime, 0, safeDuration)}
          min={0}
          max={safeDuration}
          step={0.5}
          unitsPerRevolution={Math.max(5, safeDuration / 2)}
          size={44}
          ticks={20}
          label="JOG SCRUB"
          aria-label="Track seek position"
          title={`Scrub: ${formatTime(currentTime)} / ${formatTime(duration)}`}
          onChange={(sec) => onSeek?.(sec)}
        />

        <JogDial
          value={volume}
          min={0}
          max={100}
          step={2}
          size={32}
          ticks={16}
          label="VOL"
          aria-label="Volume"
          title={`Volume: ${Math.round(volume)}%`}
          onChange={(vol) => onVolumeChange?.(vol)}
        />

        <div className="rd-hifi__flags-col">
          <button
            type="button"
            className={`rd-hifi__micro-toggle ${shuffle ? 'rd-hifi__micro-toggle--on' : ''}`}
            aria-label="Toggle Shuffle"
            aria-pressed={shuffle}
            title="Shuffle"
            onClick={() => onToggleShuffle?.(!shuffle)}
          >
            <span className="rd-hifi__pip" aria-hidden="true" />
            <span>SHF</span>
          </button>
          <button
            type="button"
            className={`rd-hifi__micro-toggle ${repeat ? 'rd-hifi__micro-toggle--on' : ''}`}
            aria-label="Toggle Repeat"
            aria-pressed={repeat}
            title="Repeat"
            onClick={() => onToggleRepeat?.(!repeat)}
          >
            <span className="rd-hifi__pip" aria-hidden="true" />
            <span>REP</span>
          </button>
        </div>
      </div>

      {/* Row 3: Machined Conical-Well Brushed Aluminum Transport Row */}
      <div className="rd-hifi__transport-row" role="group" aria-label="Playback transport">
        <div className="rd-hifi__transport-wells">
          <button
            type="button"
            className="rd-hifi__well-btn"
            aria-label="Previous track"
            title="Previous"
            onClick={onPrev}
          >
            <span className="rd-hifi__well-cap">
              <PrevIcon size={8} />
            </span>
          </button>
          <button
            type="button"
            className={`rd-hifi__well-btn ${status === 'playing' ? 'rd-hifi__well-btn--on' : ''}`}
            aria-label="Play"
            aria-pressed={status === 'playing'}
            title="Play"
            onClick={onPlay}
          >
            <span className="rd-hifi__well-cap">
              <PlayIcon size={9} />
            </span>
          </button>
          <button
            type="button"
            className={`rd-hifi__well-btn ${status === 'paused' ? 'rd-hifi__well-btn--on' : ''}`}
            aria-label="Pause"
            aria-pressed={status === 'paused'}
            title="Pause"
            onClick={onPause}
          >
            <span className="rd-hifi__well-cap">
              <PauseIcon size={8} />
            </span>
          </button>
          <button
            type="button"
            className={`rd-hifi__well-btn ${status === 'stopped' ? 'rd-hifi__well-btn--on' : ''}`}
            aria-label="Stop"
            aria-pressed={status === 'stopped'}
            title="Stop"
            onClick={onStop}
          >
            <span className="rd-hifi__well-cap">
              <StopIcon size={7} />
            </span>
          </button>
          <button
            type="button"
            className="rd-hifi__well-btn"
            aria-label="Next track"
            title="Next"
            onClick={onNext}
          >
            <span className="rd-hifi__well-cap">
              <NextIcon size={8} />
            </span>
          </button>
        </div>

        <button
          type="button"
          className="rd-hifi__well-btn rd-hifi__well-btn--tiny"
          aria-label="Open file"
          title="Open audio file"
          onClick={onEject}
        >
          <span className="rd-hifi__well-cap">
            <EjectIcon size={7} />
          </span>
        </button>
      </div>
    </Window>
  );
};
