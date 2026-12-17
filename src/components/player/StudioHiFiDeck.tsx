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
import { formatShortTime, formatTime } from './types';
import type { AudioPlayerProps } from './AudioPlayer';

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

/* Slender 7-segment bitmask [a,b,c,d,e,f,g] matching reference Hi-Fi OLED */
const HIFI_SEG7: Record<string, [number, number, number, number, number, number, number]> = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
};

const HiFiOledClock: React.FC<{ value: string }> = ({ value }) => {
  const chars = value.split('');
  let cx = 0;
  const nodes: React.ReactNode[] = [];

  chars.forEach((ch, idx) => {
    if (ch === ':') {
      nodes.push(
        <g key={`c-${idx}`}>
          <rect x={cx + 0.5} y={4} width={1.5} height={1.8} fill="#d7dfff" />
          <rect x={cx + 0.5} y={9.5} width={1.5} height={1.8} fill="#d7dfff" />
        </g>
      );
      cx += 4.5;
    } else {
      const m = HIFI_SEG7[ch] ?? HIFI_SEG7['0'];
      const w = 7.2;
      const h = 14;
      const t = 1.2;
      const segs: Array<[number, number, number, number]> = [
        [cx + 1, 0.5, w - 2, t],
        [cx + w - t, 1.4, t, h / 2 - 1.6],
        [cx + w - t, h / 2 + 0.5, t, h / 2 - 1.6],
        [cx + 1, h - t + 0.5, w - 2, t],
        [cx, h / 2 + 0.5, t, h / 2 - 1.6],
        [cx, 1.4, t, h / 2 - 1.6],
        [cx + 1, h / 2 - t / 2 + 0.2, w - 2, t],
      ];
      nodes.push(
        <g key={`d-${idx}`}>
          {segs.map(([sx, sy, sw, sh], sIdx) => (
            <rect
              key={sIdx}
              x={sx}
              y={sy}
              width={sw}
              height={sh}
              rx={0.3}
              fill={m[sIdx] ? '#eef2ff' : 'rgba(116, 134, 255, 0.14)'}
              style={m[sIdx] ? { filter: 'drop-shadow(0 0 1.4px rgba(102, 124, 255, 0.9))' } : undefined}
            />
          ))}
        </g>
      );
      cx += 10.2;
    }
  });

  const totalW = Math.max(1, cx - 2);
  return (
    <svg
      width={totalW}
      height={15}
      viewBox={`0 0 ${totalW} 15`}
      role="img"
      aria-label={`Elapsed ${value}`}
      style={{ display: 'block', flexShrink: 0 }}
    >
      {nodes}
    </svg>
  );
};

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

  return (
    <Window
      title={title.includes('AUDIO') ? 'RETRODECK HI-FI' : title}
      variant="navy"
      width={275}
      shaded={shaded}
      onToggleShade={onToggleShade}
      onMinimize={onMinimize}
      onClose={onClose}
      className={`rd-hifi-deck ${className}`.trim()}
    >
      {/* Top chassis alignment pinholes */}
      <div className="rd-hifi__top-dots" aria-hidden="true">
        <span className="rd-hifi__top-dots-left">
          <i className="rd-hifi__pinhole" />
        </span>
        <span className="rd-hifi__top-dots-right">
          <i className="rd-hifi__pinhole" />
          <i className="rd-hifi__pinhole" />
          <i className="rd-hifi__pinhole" />
        </span>
      </div>

      {/* Row 1: Dual Smoked-Acrylic Beveled VFD OLED Displays */}
      <div className="rd-hifi__top-screens">
        <div className="rd-hifi__side-dots" aria-hidden="true">
          <i className="rd-hifi__pinhole" />
          <i className="rd-hifi__pinhole" />
          <i className="rd-hifi__pinhole" />
          <i className="rd-hifi__pinhole" />
          <i className="rd-hifi__pinhole" />
        </div>
        <LcdDisplay className="rd-hifi__clock-lcd" scanlines={false}>
          <div className="rd-hifi__clock-upper">
            <div className="rd-hifi__matrix-glyph" aria-label={`Status: ${status}`}>
              {Array.from({ length: 16 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`rd-hifi__matrix-dot ${
                    status === 'playing' || (status === 'paused' && idx % 2 === 0)
                      ? 'rd-hifi__matrix-dot--lit'
                      : ''
                  }`}
                />
              ))}
            </div>
            <HiFiOledClock value={displayTime} />
          </div>
          <div className="rd-hifi__clock-lower" aria-hidden="true">
            <div className="rd-hifi__mini-eq">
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

        <div className="rd-hifi__dials-center">
          <span className="rd-hifi__dial-mark rd-hifi__dial-mark--h" aria-hidden="true" />
          <div className="rd-hifi__dial-slot">
            <span className="rd-hifi__dial-mark rd-hifi__dial-mark--v" aria-hidden="true" />
            <JogDial
              value={clamp(currentTime, 0, safeDuration)}
              min={0}
              max={safeDuration}
              step={0.5}
              unitsPerRevolution={Math.max(5, safeDuration / 2)}
              size={50}
              ticks={0}
              aria-label="Track seek position"
              title={`Scrub: ${formatTime(currentTime)} / ${formatTime(duration)}`}
              onChange={(sec) => onSeek?.(sec)}
            />
          </div>
          <span className="rd-hifi__dial-mark rd-hifi__dial-mark--h" aria-hidden="true" />
          <div className="rd-hifi__dial-slot">
            <span className="rd-hifi__dial-mark rd-hifi__dial-mark--v" aria-hidden="true" />
            <JogDial
              value={volume}
              min={0}
              max={100}
              step={2}
              size={38}
              ticks={0}
              aria-label="Volume"
              title={`Volume: ${Math.round(volume)}%`}
              onChange={(vol) => onVolumeChange?.(vol)}
            />
          </div>
          <span className="rd-hifi__dial-mark rd-hifi__dial-mark--h" aria-hidden="true" />
        </div>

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

      {/* Row 3: Machined Conical-Well Raised Aluminum Transport Row */}
      <div className="rd-hifi__transport-row" role="group" aria-label="Playback transport">
        <div className="rd-hifi__transport-wells">
          {(
            [
              {
                label: 'Previous track',
                title: 'Previous',
                active: false,
                onClick: onPrev,
                icon: <PrevIcon size={7} />,
              },
              {
                label: 'Play',
                title: 'Play',
                active: status === 'playing',
                pressedAttr: status === 'playing',
                onClick: onPlay,
                icon: <PlayIcon size={7} />,
              },
              {
                label: 'Pause',
                title: 'Pause',
                active: status === 'paused',
                pressedAttr: status === 'paused',
                onClick: onPause,
                icon: <PauseIcon size={7} />,
              },
              {
                label: 'Stop',
                title: 'Stop',
                active: status === 'stopped',
                pressedAttr: status === 'stopped',
                onClick: onStop,
                icon: <StopIcon size={6} />,
              },
              {
                label: 'Next track',
                title: 'Next',
                active: false,
                onClick: onNext,
                icon: <NextIcon size={7} />,
              },
            ] as const
          ).map((btn) => (
            <div key={btn.label} className="rd-hifi__t-unit">
              <span className="rd-hifi__t-pin" aria-hidden="true" />
              <button
                type="button"
                className={`rd-hifi__well-btn ${btn.active ? 'rd-hifi__well-btn--on' : ''}`}
                aria-label={btn.label}
                aria-pressed={'pressedAttr' in btn ? btn.pressedAttr : undefined}
                title={btn.title}
                onClick={btn.onClick}
              >
                <span className="rd-hifi__well-cap" aria-hidden="true" />
              </button>
              <span className="rd-hifi__t-glyph" aria-hidden="true">
                {btn.icon}
              </span>
            </div>
          ))}
        </div>

        <div className="rd-hifi__t-unit">
          <button
            type="button"
            className="rd-hifi__well-btn rd-hifi__well-btn--tiny"
            aria-label="Open file"
            title="Open audio file"
            onClick={onEject}
          >
            <span className="rd-hifi__well-cap" aria-hidden="true" />
          </button>
          <span className="rd-hifi__t-glyph" aria-hidden="true">
            <EjectIcon size={6} />
          </span>
        </div>
      </div>
    </Window>
  );
};
