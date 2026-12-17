import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ATOMIC_SHELL_PRESETS,
  getAtomicSurfaceProps,
  LcdMarquee,
  PixelDigits,
  playPlasticClick,
  resolveAtomicShellTokens,
  useAtomicCircuit,
  useAtomicShellColor,
  useAtomicThemeConfig,
  useRetroDeckPreferences,
  useSetAtomicShellColor,
  type AtomicAccentColor,
  type AtomicCircuit,
  type AtomicPlasticFinish,
  type AtomicShellColor,
} from '../primitives';
import { formatShortTime, formatTime } from './types';
import type { AudioPlayerProps } from './AudioPlayer';
import {
  createInitialGameState,
  GAME_COLS,
  HANDHELD_CARTRIDGES,
  handleGameActionA,
  handleGameDirection,
  renderHandheldGrid,
  stepHandheldGame,
  type GameDirection,
  type HandheldCartridgeId,
  type HandheldGameState,
} from './handheldGames';

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export interface AtomicHandheldProps extends AudioPlayerProps {
  /** Override translucent polycarbonate shell color independently (preset name or CSS color). */
  shellColor?: AtomicShellColor;
  /** Called when user picks one of the shell color swatches on the handheld. */
  onShellColorChange?: (color: AtomicShellColor) => void;
  /** Override illumination accent color (`'amber'`, `'mint'`, `'crimson'`, `'ice-blue'`, `'warm-white'`, or CSS color). */
  accentColor?: AtomicAccentColor;
  /** Override dot-matrix LCD display color independently. */
  displayColor?: AtomicAccentColor;
  /** Override internal PCB circuit image behind translucent plastic. */
  circuit?: AtomicCircuit;
  /** Override circuit visibility multiplier (`0`..`1`). */
  circuitOpacity?: number;
  /** Override resin plastic opacity (`0`..`1`). */
  plasticOpacity?: number;
  /** Override molded plastic finish (`'crystal' | 'frosted' | 'solid-abs'`). */
  plasticFinish?: AtomicPlasticFinish;
  /** Optional click audio on handheld buttons (inherits RetroDeckTheme soundEffects, default false). */
  soundEffects?: boolean;
  /** Optional phosphor display power-on glow animation (inherits RetroDeckTheme powerOnAnimation). */
  powerOnAnimation?: boolean;
  /** Initial handheld mode when uncontrolled (`'audio'` default or `'game'`). */
  defaultMode?: 'audio' | 'game';
  /** Initial 2D cartridge when in game mode (`'viper' | 'brick' | 'meteor'`). */
  defaultCartridge?: HandheldCartridgeId;
}

export const AtomicHandheld: React.FC<AtomicHandheldProps> = ({
  title = 'ATOMIC DECK',
  trackTitle = '1. Classified Synth - Intro Loop',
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
  shellColor: propShellColor,
  onShellColorChange,
  accentColor: propAccentColor,
  displayColor: propDisplayColor,
  circuit: propCircuit,
  circuitOpacity: propCircuitOpacity,
  plasticOpacity: propPlasticOpacity,
  plasticFinish: propPlasticFinish,
  soundEffects: propSoundEffects,
  powerOnAnimation: propPowerOn,
  handheldMode: controlledMode,
  onHandheldModeChange,
  defaultMode = 'audio',
  defaultCartridge = 'viper',
  className = '',
}) => {
  const themeShellColor = useAtomicShellColor();
  const themeCircuit = useAtomicCircuit();
  const themeConfig = useAtomicThemeConfig();
  const setThemeShellColor = useSetAtomicShellColor();
  const themePrefs = useRetroDeckPreferences();

  const soundOn = propSoundEffects ?? themePrefs.soundEffects;
  const powerAnim = propPowerOn ?? themePrefs.powerOnAnimation;

  const effectiveShell = propShellColor ?? themeShellColor ?? 'atomic-emerald';
  const effectiveCircuit = propCircuit ?? themeCircuit ?? 'handheld-pcb';
  const shellTokens = resolveAtomicShellTokens(effectiveShell);
  const atomicAttrs = getAtomicSurfaceProps({
    shellColor: effectiveShell,
    accentColor: propAccentColor ?? themeConfig.accentColor,
    displayColor: propDisplayColor ?? themeConfig.displayColor,
    circuit: effectiveCircuit,
    circuitOpacity: propCircuitOpacity ?? themeConfig.circuitOpacity,
    plasticOpacity: propPlasticOpacity ?? themeConfig.plasticOpacity,
    plasticFinish: propPlasticFinish ?? themeConfig.plasticFinish,
  });
  const seekRef = useRef<HTMLDivElement | null>(null);
  const [dpadTilt, setDpadTilt] = useState<'up' | 'down' | 'left' | 'right' | null>(null);
  const [selectLit, setSelectLit] = useState(false);
  const [startLit, setStartLit] = useState(false);
  const [internalMode, setInternalMode] = useState<'audio' | 'game'>(controlledMode ?? defaultMode);
  const activeMode = controlledMode !== undefined ? controlledMode : internalMode;
  const isGame = activeMode === 'game';

  const [game, setGame] = useState<HandheldGameState>(() =>
    createInitialGameState(defaultCartridge)
  );
  const [hiScores, setHiScores] = useState<Record<HandheldCartridgeId, number>>({
    viper: 0,
    brick: 0,
    meteor: 0,
  });

  const activeCartridgeMeta =
    HANDHELD_CARTRIDGES.find((c) => c.id === game.cartridge) ?? HANDHELD_CARTRIDGES[0];

  const toggleMode = () => {
    const next = isGame ? 'audio' : 'game';
    if (controlledMode === undefined) setInternalMode(next);
    onHandheldModeChange?.(next);
    triggerClick('rocker');
  };

  const loadCartridge = (cartId: HandheldCartridgeId) => {
    triggerClick('detent');
    setGame(createInitialGameState(cartId));
  };

  useEffect(() => {
    setHiScores((prev) =>
      game.score > prev[game.cartridge] ? { ...prev, [game.cartridge]: game.score } : prev
    );
  }, [game.score, game.cartridge]);

  useEffect(() => {
    if (!isGame || !game.running || game.over) return;
    const timer = window.setInterval(() => {
      setGame((prev) => stepHandheldGame(prev));
    }, activeCartridgeMeta.tickMs);
    return () => window.clearInterval(timer);
  }, [isGame, game.running, game.over, activeCartridgeMeta.tickMs]);

  const gamePixels = useMemo(() => (isGame ? renderHandheldGrid(game) : []), [isGame, game]);

  const triggerGameDir = (dir: GameDirection) => {
    triggerClick('rubber');
    setGame((prev) => handleGameDirection(prev, dir));
  };

  const triggerGameA = () => {
    triggerClick('detent');
    setGame((prev) => handleGameActionA(prev));
  };

  const triggerGameB = () => {
    triggerClick('rubber');
    setGame((prev) => {
      if (prev.over || !prev.running) return createInitialGameState(prev.cartridge);
      return { ...prev, running: false };
    });
  };

  const cycleCartridge = () => {
    triggerClick('rocker');
    const idx = HANDHELD_CARTRIDGES.findIndex((c) => c.id === game.cartridge);
    const next = HANDHELD_CARTRIDGES[(idx + 1) % HANDHELD_CARTRIDGES.length];
    setGame(createInitialGameState(next.id));
  };

  const handleHandheldKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isGame) return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      triggerGameDir('up');
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      triggerGameDir('down');
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      triggerGameDir('left');
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      triggerGameDir('right');
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerGameA();
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      setGame((prev) => createInitialGameState(prev.cartridge));
    }
  };

  const triggerClick = (kind: 'rubber' | 'rocker' | 'detent' = 'rubber') => {
    if (soundOn) playPlasticClick(kind);
  };

  const safeDuration = Math.max(1, duration);
  const seekPct = clamp((currentTime / safeDuration) * 100, 0, 100);
  const displayTime = formatTime(currentTime);
  const marqueeLabel = duration > 0 ? `${trackTitle} (${formatShortTime(duration)})` : trackTitle;

  const spectrumCols = useMemo(() => {
    const cols: number[] = [];
    for (let i = 0; i < 14; i++) {
      if (status !== 'playing') {
        cols.push(0);
      } else {
        const phase = currentTime * 3.4 + i * 0.72;
        const h = Math.round(2.8 + 2.4 * Math.sin(phase) * Math.cos(phase * 0.4 + i));
        cols.push(clamp(h, 1, 5));
      }
    }
    return cols;
  }, [status, currentTime]);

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

  const handlePickShell = (nextColor: AtomicShellColor) => {
    triggerClick('rocker');
    // Synchronize entire theme container unless shellColor is explicitly locked on this module
    if (propShellColor === undefined) {
      setThemeShellColor(nextColor);
    }
    onShellColorChange?.(nextColor);
  };

  return (
    <div
      className={`ap-handheld ${className}`.trim()}
      data-atomic-shell={atomicAttrs['data-atomic-shell'] ?? shellTokens.preset}
      data-atomic-circuit={atomicAttrs['data-atomic-circuit']}
      data-atomic-finish={atomicAttrs['data-atomic-finish']}
      data-atomic-poweron={powerAnim ? 'true' : 'false'}
      data-handheld-mode={activeMode}
      style={atomicAttrs.style}
      tabIndex={isGame ? 0 : undefined}
      onKeyDown={handleHandheldKeyDown}
      role="region"
      aria-label={title}
    >
      {/* Hardware Mount Overlay (Cartridge Edge Pins, Kapton Ribbon, AA Springs, Speaker Coil & Brass Screws) */}
      <svg
        className="ap-handheld__pcb"
        viewBox="0 0 312 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Subtle Cartridge Pins Inside Upper Translucent Wall */}
        <g fill="#e5c158" fillOpacity="0.48">
          {Array.from({ length: 18 }, (_, i) => (
            <rect key={i} x={88 + i * 7.5} y={14} width={4} height={9} rx={0.8} />
          ))}
        </g>

        {/* Amber Kapton Display Flex Ribbon Connecting LCD Module to Main Board */}
        <path
          d="M126 174 C126 196, 178 196, 178 214"
          stroke="#d88e2e"
          strokeOpacity="0.34"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M126 174 C126 196, 178 196, 178 214"
          stroke="#f5ba58"
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeDasharray="3 3"
        />

        {/* Subtle Dual AA Battery Compartment Outline & Nickel Coil Springs Behind Lower Shell */}
        <g stroke="#d4e0ea" strokeOpacity="0.16" strokeWidth="1.2">
          <rect x="34" y="346" width="84" height="24" rx="5" fill="#07100b" fillOpacity="0.22" />
          <path d="M40 352v12 M44 353v10 M48 355v6" stroke="#c8d4de" strokeOpacity="0.28" strokeWidth="1.3" />
          <rect x="34" y="376" width="84" height="24" rx="5" fill="#07100b" fillOpacity="0.22" />
          <path d="M112 382v12 M108 383v10 M104 385v6" stroke="#c8d4de" strokeOpacity="0.28" strokeWidth="1.3" />
        </g>

        <g transform="translate(248, 404)">
          <circle cx="0" cy="0" r="26" fill="#09110c" fillOpacity="0.45" stroke="#d49e52" strokeOpacity="0.42" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="18" stroke="#e4be63" strokeOpacity="0.34" strokeDasharray="3 2" />
          <circle cx="0" cy="0" r="8" fill="#1a2228" fillOpacity="0.58" />
        </g>

        {/* 4 Hollow Molded Translucent Screw Posts with Brass Threaded Inserts */}
        {[
          [22, 22],
          [290, 22],
          [18, 428],
          [282, 444],
        ].map(([sx, sy], idx) => (
          <g key={idx} transform={`translate(${sx}, ${sy})`}>
            <circle cx="0" cy="0" r="8" fill="#ffffff" fillOpacity="0.14" stroke="#ffffff" strokeOpacity="0.28" />
            <circle cx="0" cy="0" r="4.6" fill="#0c150f" fillOpacity="0.6" stroke="#d4aa52" strokeOpacity="0.62" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="2.2" fill="#20282c" />
            <path d="M-1.5 0 H1.5 M0 -1.5 V1.5" stroke="#d4aa52" strokeOpacity="0.5" strokeWidth="0.7" />
          </g>
        ))}
      </svg>

      {/* Top Ruby Infrared Window & Game Pak Cartridge Seam */}
      <span className="ap-handheld__ir-window" aria-hidden="true" />

      {/* Foreground Hardware */}
      <div className="ap-handheld__content">
        <div className="ap-handheld__cart-grip">
          <button
            type="button"
            className={`wc-pill ap-handheld__cart-btn ${isGame ? 'wc-pill--active' : ''}`}
            aria-pressed={isGame}
            aria-label={isGame ? 'Switch to Audio Deck' : 'Play 2D Game Pak'}
            title="Click to switch between 2D Game Pak and Audio Deck"
            onClick={toggleMode}
          >
            {isGame ? 'GAME PAK · 2D' : 'LOAD GAME · 2D'}
          </button>
        </div>
        <div className="ap-handheld__topstrip">
          <span className="ap-handheld__brand">{title}</span>
          {isGame ? (
            <div className="ap-handheld__mini-actions" role="group" aria-label="2D Cartridges">
              {HANDHELD_CARTRIDGES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`wc-pill ${game.cartridge === c.id ? 'wc-pill--active' : ''}`}
                  style={{ minHeight: 16, padding: '0 6px', fontSize: 8 }}
                  aria-pressed={game.cartridge === c.id}
                  onClick={() => loadCartridge(c.id)}
                >
                  {c.title}
                </button>
              ))}
            </div>
          ) : (
            <div className="ap-handheld__mini-actions">
              <button
                type="button"
                className={`wc-pill ${shuffle ? 'wc-pill--active' : ''}`}
                style={{ minHeight: 16, padding: '0 7px', fontSize: 8.5 }}
                onClick={() => {
                  triggerClick('rubber');
                  onToggleShuffle?.(!shuffle);
                }}
                aria-pressed={shuffle}
                aria-label="Shuffle"
              >
                SHF
              </button>
              <button
                type="button"
                className={`wc-pill ${repeat ? 'wc-pill--active' : ''}`}
                style={{ minHeight: 16, padding: '0 7px', fontSize: 8.5 }}
                onClick={() => {
                  triggerClick('rubber');
                  onToggleRepeat?.(!repeat);
                }}
                aria-pressed={repeat}
                aria-label="Repeat"
              >
                REP
              </button>
              <button
                type="button"
                className="wc-btn wc-btn--pill"
                style={{ minHeight: 16, padding: '0 7px', fontSize: 8.5 }}
                onClick={() => {
                  triggerClick('rubber');
                  onEject?.();
                }}
                aria-label="Eject / Open Audio"
              >
                OPEN
              </button>
            </div>
          )}
        </div>

        {/* Recessed Smoked Display Bezel */}
        <div className="ap-handheld__bezel">
          <div className="ap-handheld__bezel-header">
            <span className="ap-handheld__bezel-caption">
              {isGame ? `${activeCartridgeMeta.code} · 2D DOT MATRIX` : `DOT MATRIX WITH ${channels.toUpperCase()} SOUND`}
            </span>
            <span className="ap-handheld__bezel-caption">
              {isGame ? `HI ${String(hiScores[game.cartridge]).padStart(3, '0')}` : `VOL ${volume}%`}
            </span>
          </div>

          <div className="ap-handheld__lens-grid">
            <div className="ap-handheld__batt-col">
              <span
                className={`ap-handheld__batt-led ${
                  (isGame ? game.running : status === 'playing') ? 'ap-handheld__batt-led--on' : ''
                }`}
                aria-label={
                  (isGame ? game.running : status === 'playing')
                    ? 'Battery LED active'
                    : 'Battery LED standby'
                }
              />
              <span className="ap-handheld__batt-text">BATT</span>
            </div>

            <div className="ap-handheld__screen">
              {isGame ? (
                <>
                  <div className="ap-handheld__screen-meta">
                    <span>{activeCartridgeMeta.code}</span>
                    <span>SCORE {String(game.score).padStart(4, '0')}</span>
                  </div>

                  <div className="ap-handheld__game-wrap">
                    <div
                      className="ap-handheld__game-grid"
                      style={{ gridTemplateColumns: `repeat(${GAME_COLS}, 1fr)` }}
                      role="img"
                      aria-label={`${activeCartridgeMeta.title} dot-matrix board, score ${game.score}`}
                    >
                      {gamePixels.map((lvl, idx) => (
                        <span
                          key={idx}
                          className={`ap-handheld__px ${
                            lvl === 2
                              ? 'ap-handheld__px--lit'
                              : lvl === 1
                                ? 'ap-handheld__px--dim'
                                : ''
                          }`}
                        />
                      ))}
                    </div>
                    {!game.running && (
                      <div className="ap-handheld__game-banner">
                        {game.over ? (
                          <span>GAME OVER · PRESS A</span>
                        ) : (
                          <span>{activeCartridgeMeta.title} · PRESS A</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="ap-handheld__screen-bottom">
                    <span
                      style={{
                        fontFamily: 'var(--wc-font-pixel)',
                        fontSize: 6,
                        color: 'var(--ap-display-color, var(--ap-accent-color))',
                        opacity: 0.85,
                      }}
                    >
                      {activeCartridgeMeta.hint}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="ap-handheld__screen-meta">
                    <span>{status.toUpperCase()}</span>
                    <span>
                      {kbps}K / {khz}HZ
                    </span>
                  </div>

                  <div className="ap-handheld__spectrum" aria-hidden="true">
                    {spectrumCols.map((height, colIdx) => (
                      <div key={colIdx} className="ap-handheld__spec-col">
                        {Array.from({ length: 5 }, (_, rowIdx) => (
                          <span
                            key={rowIdx}
                            className={`ap-handheld__spec-seg ${
                              rowIdx < height ? 'ap-handheld__spec-seg--lit' : ''
                            }`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>

                  <LcdMarquee text={marqueeLabel} className="ap-handheld__marquee" />

                  <div
                    ref={seekRef}
                    role="slider"
                    tabIndex={0}
                    aria-label="Playback position"
                    aria-valuemin={0}
                    aria-valuemax={safeDuration}
                    aria-valuenow={Math.round(currentTime)}
                    className="ap-handheld__seek"
                    onPointerDown={handleSeekPointerDown}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') onSeek?.(clamp(currentTime + 5, 0, safeDuration));
                      if (e.key === 'ArrowLeft') onSeek?.(clamp(currentTime - 5, 0, safeDuration));
                    }}
                  >
                    <div className="ap-handheld__seek-fill" style={{ width: `${seekPct}%` }} />
                  </div>

                  <div className="ap-handheld__screen-bottom">
                    <PixelDigits value={displayTime} pixelSize={2} />
                    <span
                      style={{
                        fontFamily: 'var(--wc-font-pixel)',
                        fontSize: 6.5,
                        color: 'var(--ap-display-color, var(--ap-accent-color))',
                      }}
                    >
                      {selectLit ? 'MONO' : 'CH-2'} · {startLit ? 'BOOST' : '60HZ'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Synchronized Translucent Shell Selector */}
        <div className="ap-handheld__shell-bar">
          <span className="ap-handheld__shell-label">
            SHELL:{' '}
            {ATOMIC_SHELL_PRESETS.find((p) => p.id === shellTokens.preset)?.name.toUpperCase() ??
              shellTokens.preset.toUpperCase()}
          </span>
          <div className="ap-handheld__swatches" role="group" aria-label="Shell color presets">
            {ATOMIC_SHELL_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`ap-handheld__swatch ${
                  shellTokens.preset === preset.id ? 'ap-handheld__swatch--active' : ''
                }`}
                style={{ backgroundColor: preset.shell }}
                title={`${preset.name} translucent shell`}
                aria-label={`${preset.name} shell`}
                aria-pressed={shellTokens.preset === preset.id}
                onClick={() => handlePickShell(preset.id)}
              />
            ))}
          </div>
        </div>

        {/* Control Deck: Directional Pivoting Silicone D-Pad + Angled A/B Buttons */}
        <div className="ap-handheld__deck">
          <div className="ap-handheld__dpad-well">
            <div
              className={`ap-handheld__dpad ${
                dpadTilt ? `ap-handheld__dpad--${dpadTilt}` : ''
              }`.trim()}
              role="group"
              aria-label="Console D-Pad"
            >
              <button
                type="button"
                className="ap-handheld__dpad-btn ap-handheld__dpad-btn--up"
                aria-label={isGame ? 'D-Pad Up' : 'Volume Up'}
                title={isGame ? 'D-Pad Up' : 'Volume Up'}
                onPointerDown={() => setDpadTilt('up')}
                onPointerUp={() => setDpadTilt(null)}
                onPointerLeave={() => setDpadTilt(null)}
                onClick={() => {
                  if (isGame) triggerGameDir('up');
                  else {
                    triggerClick('rubber');
                    onVolumeChange?.(clamp(volume + 5, 0, 100));
                  }
                }}
              >
                ▲
              </button>
              <button
                type="button"
                className="ap-handheld__dpad-btn ap-handheld__dpad-btn--down"
                aria-label={isGame ? 'D-Pad Down' : 'Volume Down'}
                title={isGame ? 'D-Pad Down' : 'Volume Down'}
                onPointerDown={() => setDpadTilt('down')}
                onPointerUp={() => setDpadTilt(null)}
                onPointerLeave={() => setDpadTilt(null)}
                onClick={() => {
                  if (isGame) triggerGameDir('down');
                  else {
                    triggerClick('rubber');
                    onVolumeChange?.(clamp(volume - 5, 0, 100));
                  }
                }}
              >
                ▼
              </button>
              <button
                type="button"
                className="ap-handheld__dpad-btn ap-handheld__dpad-btn--left"
                aria-label={isGame ? 'D-Pad Left' : 'Previous'}
                title={isGame ? 'D-Pad Left' : 'Previous Track'}
                onPointerDown={() => setDpadTilt('left')}
                onPointerUp={() => setDpadTilt(null)}
                onPointerLeave={() => setDpadTilt(null)}
                onClick={() => {
                  if (isGame) triggerGameDir('left');
                  else {
                    triggerClick('rubber');
                    onPrev?.();
                  }
                }}
              >
                ◀
              </button>
              <button
                type="button"
                className="ap-handheld__dpad-btn ap-handheld__dpad-btn--right"
                aria-label={isGame ? 'D-Pad Right' : 'Next'}
                title={isGame ? 'D-Pad Right' : 'Next Track'}
                onPointerDown={() => setDpadTilt('right')}
                onPointerUp={() => setDpadTilt(null)}
                onPointerLeave={() => setDpadTilt(null)}
                onClick={() => {
                  if (isGame) triggerGameDir('right');
                  else {
                    triggerClick('rubber');
                    onNext?.();
                  }
                }}
              >
                ▶
              </button>
              <div className="ap-handheld__dpad-center" aria-hidden="true" />
            </div>
          </div>

          <div className="ap-handheld__ab-cluster" role="group" aria-label="Action buttons">
            <div className="ap-handheld__ab-wrap">
              <button
                type="button"
                className="ap-handheld__ab-btn"
                aria-label={isGame ? 'Game B / Reset' : 'Stop'}
                title={isGame ? 'B: Pause / Reset' : 'B: Stop'}
                onClick={() => {
                  if (isGame) triggerGameB();
                  else {
                    triggerClick('rubber');
                    onStop?.();
                  }
                }}
              >
                B
              </button>
              <span className="ap-handheld__ab-label">
                {isGame ? (game.running && !game.over ? 'PAUSE' : 'RESET') : 'STOP'}
              </span>
            </div>

            <div className="ap-handheld__ab-wrap" style={{ marginTop: -12 }}>
              <button
                type="button"
                className={`ap-handheld__ab-btn ap-handheld__ab-btn--has-led ${
                  (isGame ? game.running : status === 'playing') ? 'ap-handheld__ab-btn--active' : ''
                }`}
                aria-label={
                  isGame
                    ? game.over
                      ? 'Retry Game'
                      : 'Game A Action'
                    : status === 'playing'
                      ? 'Pause'
                      : 'Play'
                }
                title={isGame ? 'A: Start / Action' : status === 'playing' ? 'A: Pause' : 'A: Play'}
                onClick={() => {
                  if (isGame) triggerGameA();
                  else {
                    triggerClick('rubber');
                    if (status === 'playing') onPause?.();
                    else onPlay?.();
                  }
                }}
              >
                A
              </button>
              <span className="ap-handheld__ab-label">
                {isGame
                  ? game.over
                    ? 'RETRY'
                    : game.running
                      ? game.cartridge === 'meteor'
                        ? 'FIRE'
                        : 'STEP'
                      : 'PLAY'
                  : status === 'playing'
                    ? 'PAUSE'
                    : 'PLAY'}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Row: Silicone Select / Start Pills + Speaker Grille */}
        <div className="ap-handheld__bottom-row">
          <div className="ap-handheld__rubber-pills" role="group" aria-label="Select and Start">
            <div className="ap-handheld__pill-col">
              <button
                type="button"
                className={`ap-handheld__rubber-pill ${
                  !isGame && selectLit ? 'ap-handheld__rubber-pill--active' : ''
                }`}
                aria-label={isGame ? 'Select Cartridge' : 'Toggle Equalizer'}
                aria-pressed={isGame ? undefined : selectLit}
                onClick={() => {
                  if (isGame) cycleCartridge();
                  else {
                    triggerClick('rocker');
                    setSelectLit((prev) => !prev);
                    onToggleEq?.(!eqOpen);
                  }
                }}
              />
              <span className="ap-handheld__pill-label">SELECT</span>
            </div>

            <div className="ap-handheld__pill-col">
              <button
                type="button"
                className={`ap-handheld__rubber-pill ${
                  (isGame ? game.running : startLit) ? 'ap-handheld__rubber-pill--active' : ''
                }`}
                aria-label={isGame ? 'Start or Pause Game' : 'Toggle Playlist'}
                aria-pressed={isGame ? game.running : startLit}
                onClick={() => {
                  if (isGame) {
                    triggerClick('rocker');
                    setGame((prev) =>
                      prev.over
                        ? { ...createInitialGameState(prev.cartridge), running: true }
                        : { ...prev, running: !prev.running }
                    );
                  } else {
                    triggerClick('rocker');
                    setStartLit((prev) => !prev);
                    onTogglePlaylist?.(!playlistOpen);
                  }
                }}
              />
              <span className="ap-handheld__pill-label">START</span>
            </div>
          </div>

          <div className="ap-handheld__speaker" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="ap-handheld__speaker-slot" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
