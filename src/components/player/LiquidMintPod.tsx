import React, { useMemo, useRef } from 'react';
import {
  EjectIcon,
  LcdMarquee,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  RepeatIcon,
  StopIcon,
} from '../primitives';
import { formatShortTime, formatTime } from './types';
import type { AudioPlayerProps } from './AudioPlayer';

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

/* 7-segment bitmask [a,b,c,d,e,f,g] for VFD clock */
const SEG7_MAP: Record<string, [number, number, number, number, number, number, number]> = {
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

const VfdSevenSegmentClock: React.FC<{ value: string }> = ({ value }) => {
  const chars = value.split('');
  const segRects = (
    x: number,
    y: number,
    mask: [number, number, number, number, number, number, number]
  ) => {
    const w = 10;
    const h = 16;
    const t = 2.1;
    const defs: Array<{ key: number; rx: number; ry: number; rw: number; rh: number }> = [
      { key: 0, rx: x + 1.4, ry: y, rw: w - 2.8, rh: t },
      { key: 1, rx: x + w - t, ry: y + 1.2, rw: t, rh: h / 2 - 1.6 },
      { key: 2, rx: x + w - t, ry: y + h / 2 + 0.4, rw: t, rh: h / 2 - 1.6 },
      { key: 3, rx: x + 1.4, ry: y + h - t, rw: w - 2.8, rh: t },
      { key: 4, rx: x, ry: y + h / 2 + 0.4, rw: t, rh: h / 2 - 1.6 },
      { key: 5, rx: x, ry: y + 1.2, rw: t, rh: h / 2 - 1.6 },
      { key: 6, rx: x + 1.4, ry: y + h / 2 - t / 2, rw: w - 2.8, rh: t },
    ];
    return defs.map((d) => {
      const lit = mask[d.key] === 1;
      return (
        <rect
          key={d.key}
          x={d.rx}
          y={d.ry}
          width={d.rw}
          height={d.rh}
          rx={0.7}
          fill={lit ? '#c6fff2' : 'rgba(94, 248, 209, 0.11)'}
          style={lit ? { filter: 'drop-shadow(0 0 1.8px rgba(91, 245, 206, 0.85))' } : undefined}
        />
      );
    });
  };

  let cursorX = 0;
  const elements: React.ReactNode[] = [];
  chars.forEach((ch, idx) => {
    if (ch === ':') {
      elements.push(
        <g key={`c-${idx}`}>
          <rect x={cursorX + 1} y={4.5} width={2.2} height={2.4} rx={0.5} fill="#c6fff2" />
          <rect x={cursorX + 1} y={10.5} width={2.2} height={2.4} rx={0.5} fill="#c6fff2" />
        </g>
      );
      cursorX += 6;
    } else {
      const mask = SEG7_MAP[ch] ?? SEG7_MAP['0'];
      elements.push(<g key={`d-${idx}`}>{segRects(cursorX, 1, mask)}</g>);
      cursorX += 13;
    }
  });

  const totalW = Math.max(1, cursorX - 2);
  return (
    <svg
      width={totalW}
      height={18}
      viewBox={`0 0 ${totalW} 18`}
      role="img"
      aria-label={`Elapsed ${value}`}
      style={{ display: 'block', flexShrink: 0 }}
    >
      {elements}
    </svg>
  );
};

interface PodCircleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  sizeVariant: 'play' | 'sm' | 'mini';
  active?: boolean;
}

const PodCircleButton: React.FC<PodCircleButtonProps> = ({
  sizeVariant,
  active = false,
  className = '',
  children,
  ...props
}) => (
  <button
    type="button"
    className={`rd-pod__circle-btn rd-pod__circle-btn--${sizeVariant} ${
      active ? 'rd-pod__circle-btn--active' : ''
    } ${className}`.trim()}
    {...props}
  >
    <span className="rd-pod__btn-cap">{children}</span>
  </button>
);

export const LiquidMintPod: React.FC<AudioPlayerProps> = ({
  title = 'RETRODECK VFD',
  trackTitle = '1. Classified Synth - Intro Loop (0:05)',
  currentTime = 0,
  duration = 5,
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
  className = '',
}) => {
  const dialRef = useRef<HTMLDivElement | null>(null);
  const seekRef = useRef<HTMLDivElement | null>(null);
  const podRef = useRef<HTMLDivElement | null>(null);
  const spotRef = useRef<SVGRadialGradientElement | null>(null);

  const handlePodPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = podRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rx = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const ry = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    el.style.setProperty('--rd-lx', (rx * 2 - 1).toFixed(3));
    el.style.setProperty('--rd-ly', (ry * 2 - 1).toFixed(3));
    spotRef.current?.setAttribute('cx', rx.toFixed(3));
    spotRef.current?.setAttribute('cy', ry.toFixed(3));
  };

  const displayTime = formatTime(currentTime);
  const marqueeLabel = duration > 0 ? `${trackTitle} (${formatShortTime(duration)})` : trackTitle;
  const safeDuration = Math.max(1, duration);
  const seekPct = clamp((currentTime / safeDuration) * 100, 0, 100);

  const spectrumHeights = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i < 16; i++) {
      if (status !== 'playing') {
        out.push(status === 'paused' ? (i % 3) + 1 : 0);
      } else {
        const phase = currentTime * 3.1 + i * 0.75;
        const h = Math.round(3.5 + 3.2 * Math.sin(phase) * Math.cos(phase * 0.45 + i));
        out.push(clamp(h, 1, 7));
      }
    }
    return out;
  }, [status, currentTime]);

  const vuLevelL = status === 'playing' ? 7 + Math.round(2.5 * Math.sin(currentTime * 4.2)) : 0;
  const vuLevelR = status === 'playing' ? 6 + Math.round(3 * Math.cos(currentTime * 3.7)) : 0;

  const dialSegments = 22;
  const litSegments = Math.round((clamp(volume, 0, 100) / 100) * dialSegments);
  const dialNumber = String(Math.round(clamp(volume, 0, 99))).padStart(2, '0');

  const handleDialPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    const startY = e.clientY;
    const startX = e.clientX;
    const startVol = volume;
    e.currentTarget.setPointerCapture?.(e.pointerId);

    const onMove = (ev: PointerEvent) => {
      const delta = (startY - ev.clientY) + (ev.clientX - startX) * 0.6;
      onVolumeChange?.(Math.round(clamp(startVol + delta * 0.8, 0, 100)));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleSeekPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = seekRef.current;
    if (!el) return;
    const updateAt = (clientX: number) => {
      const rect = el.getBoundingClientRect();
      const ratio = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
      onSeek?.(Math.round(ratio * safeDuration * 2) / 2);
    };
    updateAt(e.clientX);
    const onMove = (ev: PointerEvent) => updateAt(ev.clientX);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div
      ref={podRef}
      onPointerMove={handlePodPointerMove}
      className={`rd-pod ${shaded ? 'rd-pod--shaded' : ''} ${className}`.trim()}
      role="region"
      aria-label={title}
    >
      {/* Sculpted Warm-Neutral Liquid Mercury Housing + Curved VFD Lens */}
      <svg
        className="rd-pod__chassis-svg"
        viewBox="0 0 320 186"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rdChromeBody" x1="0.1" y1="0" x2="0.88" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="12%" stopColor="#e5eef6" />
            <stop offset="24%" stopColor="#727f8e" />
            <stop offset="30%" stopColor="#262f39" />
            <stop offset="39%" stopColor="#b2c0cf" />
            <stop offset="48%" stopColor="#ffffff" />
            <stop offset="56%" stopColor="#c4d1de" />
            <stop offset="68%" stopColor="#566270" />
            <stop offset="79%" stopColor="#eef5fc" />
            <stop offset="90%" stopColor="#353f4b" />
            <stop offset="100%" stopColor="#cdd8e3" />
          </linearGradient>
          <linearGradient id="rdMercuryTopRim" x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#5c6876" />
            <stop offset="65%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#8997a6" />
          </linearGradient>
          <radialGradient ref={spotRef} id="rdMercurySpot" cx="0.34" cy="0.28" r="0.46">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.84)" />
            <stop offset="42%" stopColor="rgba(210, 238, 255, 0.22)" />
            <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
          </radialGradient>
          <linearGradient id="rdPocketBezel" x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="#1d242c" />
            <stop offset="32%" stopColor="#6c7886" />
            <stop offset="68%" stopColor="#e8f0f8" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
          <linearGradient id="rdVfdGlass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#081b1c" />
            <stop offset="42%" stopColor="#0c2627" />
            <stop offset="78%" stopColor="#040f10" />
            <stop offset="100%" stopColor="#020708" />
          </linearGradient>
          <linearGradient id="rdGlassDomeHighlight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.44)" />
            <stop offset="30%" stopColor="rgba(185, 255, 238, 0.15)" />
            <stop offset="70%" stopColor="rgba(91, 245, 206, 0.03)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </linearGradient>
          <linearGradient id="rdGlassLowerShadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(0, 0, 0, 0)" />
            <stop offset="74%" stopColor="rgba(0, 0, 0, 0.34)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0.9)" />
          </linearGradient>
        </defs>

        {/* Organic Sculpted Pebble Housing */}
        <path
          d="M 22 108
             C 18 46, 78 14, 152 10
             C 208 7, 232 2, 266 8
             C 298 14, 314 40, 306 76
             C 298 110, 266 124, 224 134
             C 180 144, 146 178, 86 178
             C 40 178, 24 148, 22 108 Z"
          fill="url(#rdChromeBody)"
          stroke="#252423"
          strokeWidth="2"
        />
        <path
          d="M 22 108
             C 18 46, 78 14, 152 10
             C 208 7, 232 2, 266 8
             C 298 14, 314 40, 306 76
             C 298 110, 266 124, 224 134
             C 180 144, 146 178, 86 178
             C 40 178, 24 148, 22 108 Z"
          fill="url(#rdMercurySpot)"
        />
        <path
          d="M 25 107
             C 22 49, 80 18, 152 14
             C 207 11, 231 6, 265 12
             C 294 17, 310 42, 302 75
             C 294 107, 263 120, 222 130
             C 178 140, 145 174, 87 174
             C 43 174, 28 146, 25 107 Z"
          fill="none"
          stroke="url(#rdMercuryTopRim)"
          strokeWidth="1.5"
          opacity="0.95"
        />

        {/* Curved Obsidian VFD Lens: Recessed Chrome Cutout + Raised Convex Glass */}
        {!shaded && (
          <>
            <path
              d="M 30 114
                 C 28 67, 86 47, 166 47
                 C 215 47, 235 60, 233 87
                 C 231 109, 200 121, 170 137
                 C 139 153, 102 162, 58 156
                 C 35 153, 31 136, 30 114 Z"
              fill="none"
              stroke="url(#rdPocketBezel)"
              strokeWidth="3.2"
            />
            <path
              d="M 33 114
                 C 31 70, 88 50, 166 50
                 C 212 50, 232 62, 230 86
                 C 228 106, 198 118, 168 134
                 C 138 150, 102 158, 60 153
                 C 38 150, 34 134, 33 114 Z"
              fill="url(#rdVfdGlass)"
              stroke="#080c0d"
              strokeWidth="1.6"
            />
            <path
              d="M 35 113
                 C 33 72, 89 52, 166 52
                 C 210 52, 229 63, 227 86
                 C 225 104, 196 116, 167 132
                 C 137 147, 102 155, 61 151
                 C 40 148, 36 133, 35 113 Z"
              fill="none"
              stroke="rgba(225, 255, 248, 0.42)"
              strokeWidth="0.9"
            />
            <path
              d="M 37 101
                 C 37 72, 92 54, 166 54
                 C 206 54, 224 64, 226 80
                 C 188 73, 92 81, 37 101 Z"
              fill="url(#rdGlassDomeHighlight)"
            />
            <path
              d="M 35 115
                 C 68 134, 146 126, 227 88
                 C 224 106, 197 117, 168 133
                 C 138 148, 102 156, 60 152
                 C 39 149, 36 134, 35 115 Z"
              fill="url(#rdGlassLowerShadow)"
            />
          </>
        )}

        {/* Speaker Grille Micro Pores */}
        {!shaded &&
          Array.from({ length: 8 }).map((_, idx) => (
            <circle
              key={idx}
              cx={54 + idx * 4.7}
              cy={164}
              r={1.15}
              fill="#2c2c2b"
            />
          ))}
      </svg>

      {/* Top Transport Button Arc (Machined Chrome Sockets + Glossy Obsidian Domes) */}
      <div className="rd-pod__transport" role="group" aria-label="Transport controls">
        <PodCircleButton
          sizeVariant="sm"
          style={{ left: 9, top: 20 }}
          aria-label="Previous track"
          title="Previous"
          onClick={onPrev}
        >
          <PrevIcon size={8} />
        </PodCircleButton>
        <PodCircleButton
          sizeVariant="play"
          active={status === 'playing'}
          style={{ left: 33, top: 8 }}
          aria-label="Play"
          aria-pressed={status === 'playing'}
          title="Play"
          onClick={onPlay}
        >
          <PlayIcon size={10} />
        </PodCircleButton>
        <PodCircleButton
          sizeVariant="sm"
          active={status === 'paused'}
          style={{ left: 62, top: 4 }}
          aria-label="Pause"
          aria-pressed={status === 'paused'}
          title="Pause"
          onClick={onPause}
        >
          <PauseIcon size={8} />
        </PodCircleButton>
        <PodCircleButton
          sizeVariant="sm"
          active={status === 'stopped'}
          style={{ left: 86, top: 3 }}
          aria-label="Stop"
          aria-pressed={status === 'stopped'}
          title="Stop"
          onClick={onStop}
        >
          <StopIcon size={7} />
        </PodCircleButton>
        <PodCircleButton
          sizeVariant="sm"
          style={{ left: 111, top: 4 }}
          aria-label="Next track"
          title="Next"
          onClick={onNext}
        >
          <NextIcon size={8} />
        </PodCircleButton>
      </div>

      {/* Rotary Knurled-Chrome Segmented Volume Dial */}
      <div
        ref={dialRef}
        className="rd-pod__dial-wrap"
        role="slider"
        tabIndex={0}
        aria-label="Volume"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(volume)}
        title={`Volume: ${Math.round(volume)}%`}
        onPointerDown={handleDialPointerDown}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            onVolumeChange?.(clamp(volume + 5, 0, 100));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            onVolumeChange?.(clamp(volume - 5, 0, 100));
          }
        }}
      >
        <svg className="rd-pod__dial-ring" viewBox="0 0 60 60" aria-hidden="true">
          <circle cx="30" cy="30" r="28" fill="#18191a" stroke="#ebeae7" strokeWidth="2.5" />
          <circle
            cx="30"
            cy="30"
            r="26.5"
            fill="none"
            stroke="#5c5e5f"
            strokeWidth="2.5"
            strokeDasharray="1.5 1.8"
          />
          <circle cx="30" cy="30" r="24" fill="#070a0b" stroke="#85888a" strokeWidth="1" />
          {Array.from({ length: dialSegments }).map((_, idx) => {
            const angle = (-210 + (idx / (dialSegments - 1)) * 240) * (Math.PI / 180);
            const x1 = 30 + Math.cos(angle) * 18.5;
            const y1 = 30 + Math.sin(angle) * 18.5;
            const x2 = 30 + Math.cos(angle) * 22.2;
            const y2 = 30 + Math.sin(angle) * 22.2;
            const lit = idx < litSegments;
            return (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={lit ? '#66f7d2' : '#26302f'}
                strokeWidth="2.1"
                strokeLinecap="butt"
              />
            );
          })}
        </svg>
        <div className="rd-pod__dial-core">
          <span className="rd-pod__dial-val">{dialNumber}</span>
          <span className="rd-pod__dial-lbl">VOL</span>
        </div>
        <button
          type="button"
          className="rd-pod__dial-step"
          style={{ left: 16 }}
          aria-label="Decrease volume"
          onClick={() => onVolumeChange?.(clamp(volume - 5, 0, 100))}
        >
          -
        </button>
        <button
          type="button"
          className="rd-pod__dial-step"
          style={{ right: 16 }}
          aria-label="Increase volume"
          onClick={() => onVolumeChange?.(clamp(volume + 5, 0, 100))}
        >
          +
        </button>
      </div>

      {/* Right-Side Hardware Circular Stack (strictly inside chrome contour) */}
      <div className="rd-pod__right-btns">
        <PodCircleButton
          sizeVariant="sm"
          active={eqOpen}
          style={{ right: 25, top: 76 }}
          aria-label="Toggle Equalizer"
          aria-pressed={eqOpen}
          title="Toggle Equalizer"
          onClick={() => onToggleEq?.(!eqOpen)}
        >
          EQ
        </PodCircleButton>
        <PodCircleButton
          sizeVariant="sm"
          active={playlistOpen}
          style={{ right: 43, top: 95 }}
          aria-label="Toggle Playlist"
          aria-pressed={playlistOpen}
          title="Toggle Playlist"
          onClick={() => onTogglePlaylist?.(!playlistOpen)}
        >
          PL
        </PodCircleButton>
        <PodCircleButton
          sizeVariant="sm"
          style={{ right: 71, top: 102 }}
          aria-label="Toggle Shade"
          aria-pressed={shaded}
          title="Shade / Expand"
          onClick={onToggleShade}
        >
          —
        </PodCircleButton>
        <PodCircleButton
          sizeVariant="mini"
          style={{ left: 191, top: 20 }}
          aria-label="Open file"
          title="Open audio file"
          onClick={onEject}
        >
          <EjectIcon size={6} />
        </PodCircleButton>
        <PodCircleButton
          sizeVariant="mini"
          active={repeat}
          style={{ left: 211, top: 22 }}
          aria-label="Toggle Repeat"
          aria-pressed={repeat}
          title="Repeat"
          onClick={() => onToggleRepeat?.(!repeat)}
        >
          <RepeatIcon size={7} />
        </PodCircleButton>
      </div>

      {/* Center Curved Obsidian VFD Display */}
      {!shaded && (
        <div className="rd-pod__vfd">
          <div className="rd-pod__vfd-top">
            <div className="rd-pod__spectrum" aria-hidden="true">
              {spectrumHeights.map((h, colIdx) => (
                <div key={colIdx} className="rd-pod__spec-col">
                  {Array.from({ length: 7 }).map((_, rowIdx) => (
                    <span
                      key={rowIdx}
                      className={`rd-pod__spec-cell ${
                        rowIdx < h ? 'rd-pod__spec-cell--lit' : ''
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="rd-pod__flags" aria-hidden="true">
              <span className={`rd-pod__flag ${channels === 'stereo' ? 'rd-pod__flag--on' : ''}`}>
                ST
              </span>
              <span className={`rd-pod__flag ${eqOpen ? 'rd-pod__flag--on' : ''}`}>EQ</span>
              <span className={`rd-pod__flag ${playlistOpen ? 'rd-pod__flag--on' : ''}`}>PL</span>
            </div>
          </div>

          <div className="rd-pod__vfd-track">
            <LcdMarquee text={marqueeLabel} animate={status === 'playing'} />
          </div>

          <div className="rd-pod__vfd-seek">
            <div
              ref={seekRef}
              className="rd-pod__seek-track"
              role="slider"
              tabIndex={0}
              aria-label="Track seek position"
              aria-valuemin={0}
              aria-valuemax={safeDuration}
              aria-valuenow={currentTime}
              onPointerDown={handleSeekPointerDown}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  onSeek?.(clamp(currentTime + 5, 0, safeDuration));
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  onSeek?.(clamp(currentTime - 5, 0, safeDuration));
                }
              }}
            >
              <div className="rd-pod__seek-dots" />
              <div className="rd-pod__seek-bar" style={{ width: `${seekPct}%` }} />
              <div className="rd-pod__seek-cursor" style={{ left: `${seekPct}%` }} />
            </div>
            <span className="rd-pod__duration">{formatShortTime(duration)}</span>
          </div>

          <div className="rd-pod__vfd-bottom">
            <div className="rd-pod__clock-wrap">
              <span aria-label={`Status: ${status}`} style={{ color: '#d8fff6', display: 'inline-flex' }}>
                {status === 'playing' ? (
                  <PlayIcon size={8} />
                ) : status === 'paused' ? (
                  <PauseIcon size={8} />
                ) : (
                  <StopIcon size={7} />
                )}
              </span>
              <VfdSevenSegmentClock value={displayTime} />
            </div>

            <div className="rd-pod__vu" aria-hidden="true">
              {[
                { label: 'L', level: vuLevelL },
                { label: 'R', level: vuLevelR },
              ].map((ch) => (
                <div key={ch.label} className="rd-pod__vu-row">
                  <span>{ch.label}</span>
                  <div className="rd-pod__vu-bars">
                    {Array.from({ length: 10 }).map((_, idx) => {
                      const lit = idx < ch.level;
                      const cls = !lit
                        ? 'rd-pod__vu-seg'
                        : idx >= 8
                        ? 'rd-pod__vu-seg rd-pod__vu-seg--amber'
                        : 'rd-pod__vu-seg rd-pod__vu-seg--mint';
                      return <span key={idx} className={cls} />;
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rd-pod__brand" aria-hidden="true">
            {title.includes('AUDIO') ? 'RETRODECK VFD' : title}
          </div>
        </div>
      )}

      {/* Bottom SFX / Shuffle Mint LED Pip */}
      {!shaded && (
        <button
          type="button"
          className={`rd-pod__sfx ${shuffle ? 'rd-pod__sfx--on' : ''}`}
          aria-label="Toggle Shuffle"
          aria-pressed={shuffle}
          title="Shuffle / SFX"
          onClick={() => onToggleShuffle?.(!shuffle)}
        >
          <span className="rd-pod__sfx-dot" aria-hidden="true" />
          <span>SFX</span>
        </button>
      )}
    </div>
  );
};
