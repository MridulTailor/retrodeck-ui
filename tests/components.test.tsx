import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  AudioPlayer,
  DEFAULT_EQ_PRESETS,
  EqualizerPanel,
  HorizontalSlider,
  JogDial,
  ListBox,
  PillToggle,
  PixelDigits,
  PlayerStack,
  PlaylistPanel,
  RetroDeckTheme,
  Select,
  VerticalSlider,
  Window,
  type MediaTrack,
} from '../src';

describe('Classified UI Primitives', () => {
  it('renders Window with shade toggle and closes cleanly', () => {
    const onToggleShade = vi.fn();
    const onClose = vi.fn();
    const { rerender } = render(
      <Window title="TEST WIN" onToggleShade={onToggleShade} onClose={onClose}>
        <div>Inside body</div>
      </Window>
    );

    expect(screen.getByText('TEST WIN')).toBeInTheDocument();
    expect(screen.getByText('Inside body')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Shade TEST WIN' }));
    expect(onToggleShade).toHaveBeenCalledTimes(1);

    rerender(
      <Window title="TEST WIN" shaded onToggleShade={onToggleShade} onClose={onClose}>
        <div>Inside body</div>
      </Window>
    );
    expect(screen.queryByText('Inside body')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close TEST WIN' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders PixelDigits as accessible dot-matrix SVG', () => {
    render(<PixelDigits value="04:20" aria-label="Elapsed 04:20" />);
    expect(screen.getByRole('img', { name: 'Elapsed 04:20' })).toBeInTheDocument();
  });

  it('toggles PillToggle state and updates aria-pressed', () => {
    const onChange = vi.fn();
    render(
      <PillToggle active={false} led onChange={onChange}>
        ON
      </PillToggle>
    );
    const btn = screen.getByRole('button', { name: 'ON' });
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(btn);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('supports keyboard navigation on HorizontalSlider and VerticalSlider', () => {
    const onHChange = vi.fn();
    const onVChange = vi.fn();
    render(
      <div>
        <HorizontalSlider value={50} min={0} max={100} step={5} onChange={onHChange} aria-label="Vol" />
        <VerticalSlider value={0} min={-12} max={12} step={1} onChange={onVChange} aria-label="60 Hz" />
      </div>
    );

    const hSlider = screen.getByRole('slider', { name: 'Vol' });
    fireEvent.keyDown(hSlider, { key: 'ArrowRight' });
    expect(onHChange).toHaveBeenCalledWith(55);

    const vSlider = screen.getByRole('slider', { name: '60 Hz' });
    fireEvent.keyDown(vSlider, { key: 'ArrowUp' });
    expect(onVChange).toHaveBeenCalledWith(1);
  });

  it('supports ListBox selection and keyboard stepping', () => {
    const onSelect = vi.fn();
    render(
      <ListBox
        items={[
          { id: 'a', label: 'Track A', meta: '1:00' },
          { id: 'b', label: 'Track B', meta: '2:00' },
        ]}
        activeId="a"
        onSelect={onSelect}
        aria-label="Tracks"
      />
    );

    const listbox = screen.getByRole('listbox', { name: 'Tracks' });
    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    expect(onSelect).toHaveBeenCalledWith('b', 1);
  });
});

describe('Classified UI Composed Player Modules', () => {
  const sampleTracks: MediaTrack[] = [
    { id: '1', artist: 'Classified Synth', title: 'Intro Loop', durationSeconds: 5 },
    { id: '2', artist: 'Cobalt Echo', title: 'Night Driver', durationSeconds: 322 },
  ];

  it('renders AudioPlayer transport and toggles', () => {
    const onPlay = vi.fn();
    const onToggleEq = vi.fn();
    render(
      <AudioPlayer
        trackTitle="1. Classified Synth - Intro Loop"
        currentTime={0}
        duration={5}
        eqOpen
        playlistOpen={false}
        onPlay={onPlay}
        onToggleEq={onToggleEq}
      />
    );

    fireEvent.click(screen.getAllByRole('button', { name: 'Play' })[0]);
    expect(onPlay).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Equalizer' }));
    expect(onToggleEq).toHaveBeenCalledWith(false);
  });

  it('renders EqualizerPanel presets menu and selects preset', () => {
    const onSelectPreset = vi.fn();
    render(<EqualizerPanel onSelectPreset={onSelectPreset} />);

    fireEvent.click(screen.getByRole('button', { name: 'PRESETS' }));
    const rockItem = screen.getByRole('menuitem', { name: 'Rock' });
    fireEvent.click(rockItem);

    expect(onSelectPreset).toHaveBeenCalledWith(
      DEFAULT_EQ_PRESETS.find((p) => p.name === 'Rock')
    );
  });

  it('renders PlaylistPanel and triggers track selection', () => {
    const onSelectTrack = vi.fn();
    render(
      <PlaylistPanel
        tracks={sampleTracks}
        activeTrackId="1"
        currentTime={0}
        onSelectTrack={onSelectTrack}
      />
    );

    expect(screen.getByText('0:00/5:27')).toBeInTheDocument();
    fireEvent.click(screen.getByText('2. Cobalt Echo - Night Driver'));
    expect(onSelectTrack).toHaveBeenCalledWith(sampleTracks[1], 1);
  });

  it('renders PlayerStack toggling panels cleanly', () => {
    const { rerender } = render(
      <PlayerStack
        showEqualizer
        showPlaylist
        player={{}}
        equalizer={{}}
        playlist={{ tracks: sampleTracks }}
      />
    );
    expect(screen.getByLabelText('AUDIO PLAYER')).toBeInTheDocument();
    expect(screen.getByLabelText('EQUALIZER')).toBeInTheDocument();
    expect(screen.getByLabelText('PLAYLIST')).toBeInTheDocument();

    rerender(
      <PlayerStack
        showEqualizer={false}
        showPlaylist={false}
        player={{}}
        equalizer={{}}
        playlist={{ tracks: sampleTracks }}
      />
    );
    expect(screen.queryByLabelText('EQUALIZER')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('PLAYLIST')).not.toBeInTheDocument();
  });

  it('switches cleanly to liquid-mint theme including Player Pod and portaled menus', () => {
    const onPlay = vi.fn();
    const onVolumeChange = vi.fn();
    const { container } = render(
      <RetroDeckTheme theme="liquid-mint">
        <PlayerStack
          showEqualizer
          showPlaylist
          player={{
            volume: 72,
            onPlay,
            onVolumeChange,
          }}
          equalizer={{ activePresetName: 'Smile' }}
          playlist={{ tracks: sampleTracks }}
        />
        <Select
          value="a"
          onValueChange={() => {}}
          options={[
            { value: 'a', label: 'Alpha' },
            { value: 'b', label: 'Beta' },
          ]}
          aria-label="Theme select"
        />
      </RetroDeckTheme>
    );

    const themeWrapper = container.querySelector('[data-retrodeck-theme="liquid-mint"]');
    expect(themeWrapper).toBeInTheDocument();
    expect(container.querySelector('.rd-pod')).toBeInTheDocument();
    expect(screen.getByText('SMILE')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Play' })[0]);
    expect(onPlay).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Increase volume' }));
    expect(onVolumeChange).toHaveBeenCalledWith(77);

    // Portaled Select menu inherits liquid-mint attribute
    fireEvent.click(screen.getByRole('combobox', { name: 'Theme select' }));
    const listbox = screen.getByRole('listbox', { name: 'Theme select' });
    expect(listbox.closest('[data-retrodeck-theme="liquid-mint"]')).toBeInTheDocument();
  });

  it('renders Studio Hi-Fi rackmount deck and interactive JogDial primitive', () => {
    const onScrub = vi.fn();
    const onSeek = vi.fn();
    const { container } = render(
      <RetroDeckTheme theme="studio-hifi">
        <PlayerStack
          showEqualizer
          showPlaylist
          player={{
            currentTime: 2,
            duration: 20,
            volume: 65,
            onSeek,
          }}
          equalizer={{ activePresetName: 'Flat' }}
          playlist={{ tracks: sampleTracks }}
        />
        <JogDial value={10} min={0} max={100} step={2} onChange={onScrub} aria-label="Timecode dial" />
      </RetroDeckTheme>
    );

    expect(container.querySelector('[data-retrodeck-theme="studio-hifi"]')).toBeInTheDocument();
    expect(container.querySelector('.rd-hifi-deck')).toBeInTheDocument();

    const dial = screen.getByRole('slider', { name: 'Timecode dial' });
    fireEvent.keyDown(dial, { key: 'ArrowRight' });
    expect(onScrub).toHaveBeenCalledWith(12);

    fireEvent.keyDown(dial, { key: 'PageUp' });
    expect(onScrub).toHaveBeenCalledWith(30);

    fireEvent.keyDown(dial, { key: 'Home' });
    expect(onScrub).toHaveBeenCalledWith(0);

    const deckScrub = screen.getByRole('slider', { name: 'Track seek position' });
    fireEvent.keyDown(deckScrub, { key: 'ArrowUp' });
    expect(onSeek).toHaveBeenCalledWith(2.5);
  });
});
