import React, { useState } from 'react';
import {
  ChromeButton,
  EqCurveDisplay,
  PillToggle,
  VerticalSlider,
  Window,
} from '../primitives';
import {
  DEFAULT_EQ_PRESETS,
  EQ_BAND_LABELS,
  type EqPreset,
} from './types';

export interface EqualizerPanelProps {
  enabled?: boolean;
  auto?: boolean;
  preamp?: number;
  bands?: number[];
  presets?: EqPreset[];
  activePresetName?: string;
  shaded?: boolean;
  onToggleEnabled?: (enabled: boolean) => void;
  onToggleAuto?: (auto: boolean) => void;
  onPreampChange?: (value: number) => void;
  onBandChange?: (index: number, value: number) => void;
  onSelectPreset?: (preset: EqPreset) => void;
  onToggleShade?: () => void;
  onClose?: () => void;
  className?: string;
}

export const EqualizerPanel: React.FC<EqualizerPanelProps> = ({
  enabled = true,
  auto = false,
  preamp = 0,
  bands = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  presets = DEFAULT_EQ_PRESETS,
  activePresetName,
  shaded = false,
  onToggleEnabled,
  onToggleAuto,
  onPreampChange,
  onBandChange,
  onSelectPreset,
  onToggleShade,
  onClose,
  className = '',
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <Window
      title="EQUALIZER"
      variant="tabbed"
      width={275}
      shaded={shaded}
      showMinimize={false}
      onToggleShade={onToggleShade}
      onClose={onClose}
      className={`wc-eq-window ${className}`.trim()}
    >
      <div className="wc-eq__header">
        <div className="wc-eq__modes">
          <PillToggle
            active={enabled}
            onChange={(next) => onToggleEnabled?.(next)}
            aria-label="Enable Equalizer"
          >
            ON
          </PillToggle>
          <PillToggle
            active={auto}
            onChange={(next) => onToggleAuto?.(next)}
            aria-label="Toggle Auto Equalizer"
          >
            AUTO
          </PillToggle>
        </div>

        <div className="wc-eq__curve-wrap">
          <EqCurveDisplay bands={bands} preamp={preamp} enabled={enabled} />
        </div>

        <div className={`wc-eq__presets-wrap ${menuOpen ? 'wc-trigger--open' : ''}`}>
          <ChromeButton
            variant="pill"
            aria-label="PRESETS"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {activePresetName && activePresetName !== 'Flat' ? activePresetName.toUpperCase() : 'PRESETS'}
          </ChromeButton>
          {menuOpen && (
            <div className="wc-eq__preset-menu" role="menu" aria-label="Equalizer presets">
              {presets.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  role="menuitem"
                  className={`wc-eq__preset-item ${
                    activePresetName === preset.name ? 'wc-eq__preset-item--active' : ''
                  }`}
                  onClick={() => {
                    onSelectPreset?.(preset);
                    setMenuOpen(false);
                  }}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="wc-eq__sliders">
        <VerticalSlider
          value={preamp}
          min={-12}
          max={12}
          step={0.5}
          label="PREAMP"
          aria-label="Preamp"
          onChange={(v) => onPreampChange?.(v)}
        />

        <div className="wc-eq__scale" aria-hidden="true">
          <span className="wc-eq__scale-mark">+12 db</span>
          <span className="wc-eq__scale-mark">+0 db</span>
          <span className="wc-eq__scale-mark">-12 db</span>
        </div>

        <div className="wc-eq__studs" aria-hidden="true">
          <span className="wc-eq__stud-cross wc-eq__stud-cross--top" />
          <span className="wc-eq__stud" />
          <span className="wc-eq__stud-cross wc-eq__stud-cross--mid" />
          <span className="wc-eq__stud" />
          <span className="wc-eq__stud-cross wc-eq__stud-cross--bot" />
        </div>

        <div className="wc-eq__bands">
          {EQ_BAND_LABELS.map((freq, idx) => (
            <VerticalSlider
              key={freq}
              value={bands[idx] ?? 0}
              min={-12}
              max={12}
              step={0.5}
              label={freq}
              aria-label={`Equalizer ${freq} Hz`}
              onChange={(v) => onBandChange?.(idx, v)}
            />
          ))}
        </div>
      </div>
    </Window>
  );
};
