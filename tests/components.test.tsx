import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  AudioPlayer,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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

  it('renders Atomic Plastic retro handheld, D-pad, shell presets, custom color, and portals', () => {
    const onPlay = vi.fn();
    const onStop = vi.fn();
    const onPrev = vi.fn();
    const onNext = vi.fn();
    const onVolumeChange = vi.fn();
    const onToggleEq = vi.fn();
    const onTogglePlaylist = vi.fn();

    const { container } = render(
      <RetroDeckTheme theme="atomic-plastic">
        <PlayerStack
          showEqualizer
          showPlaylist
          player={{
            volume: 70,
            onPlay,
            onStop,
            onPrev,
            onNext,
            onVolumeChange,
            onToggleEq,
            onTogglePlaylist,
          }}
          equalizer={{}}
          playlist={{ tracks: sampleTracks }}
        />
        <Select
          value="atomic-emerald"
          onValueChange={() => {}}
          options={[
            { value: 'atomic-emerald', label: 'Atomic Emerald' },
            { value: 'glacier-blue', label: 'Glacier Blue' },
          ]}
          aria-label="Shell picker"
        />
      </RetroDeckTheme>
    );

    const themeWrapper = container.querySelector('[data-retrodeck-theme="atomic-plastic"]');
    expect(themeWrapper).toBeInTheDocument();
    expect(themeWrapper).toHaveAttribute('data-atomic-shell', 'atomic-emerald');
    expect(container.querySelector('.ap-handheld')).toBeInTheDocument();
    expect(container.querySelector('.wc-eq-window')).not.toBeInTheDocument();
    expect(container.querySelector('.wc-pl-window')).not.toBeInTheDocument();

    // Rubber A/B buttons & D-pad controls (plus physical D-pad directional pivot)
    fireEvent.click(screen.getAllByRole('button', { name: 'Play' })[0]);
    expect(onPlay).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByRole('button', { name: 'Stop' })[0]);
    expect(onStop).toHaveBeenCalledTimes(1);

    const volUpBtn = screen.getByRole('button', { name: 'Volume Up' });
    fireEvent.pointerDown(volUpBtn);
    expect(container.querySelector('.ap-handheld__dpad')).toHaveClass('ap-handheld__dpad--up');
    fireEvent.pointerUp(volUpBtn);
    fireEvent.click(volUpBtn);
    expect(onVolumeChange).toHaveBeenCalledWith(75);

    fireEvent.click(screen.getByRole('button', { name: 'Volume Down' }));
    expect(onVolumeChange).toHaveBeenCalledWith(65);

    fireEvent.click(screen.getAllByRole('button', { name: 'Previous' })[0]);
    expect(onPrev).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByRole('button', { name: 'Next' })[0]);
    expect(onNext).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Equalizer' }));
    expect(onToggleEq).toHaveBeenCalledWith(false);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Playlist' }));
    expect(onTogglePlaylist).toHaveBeenCalledWith(false);

    // Clicking a shell color swatch synchronizes handheld, theme container, and portals
    fireEvent.click(screen.getByRole('button', { name: 'Glacier Blue shell' }));
    expect(container.querySelector('.ap-handheld')).toHaveAttribute(
      'data-atomic-shell',
      'glacier-blue'
    );
    expect(themeWrapper).toHaveAttribute('data-atomic-shell', 'glacier-blue');

    // Portaled Select inherits synchronized atomic-plastic theme & shell
    fireEvent.click(screen.getByRole('combobox', { name: 'Shell picker' }));
    const listbox = screen.getByRole('listbox', { name: 'Shell picker' });
    const portalHost = listbox.closest('[data-retrodeck-theme="atomic-plastic"]');
    expect(portalHost).toHaveAttribute('data-atomic-shell', 'glacier-blue');
  });

  it('supports arbitrary custom CSS shellColor on RetroDeckTheme atomic-plastic', () => {
    const { container } = render(
      <RetroDeckTheme theme="atomic-plastic" shellColor="#ff2d8d">
        <div>Custom shell</div>
      </RetroDeckTheme>
    );
    const host = container.querySelector('[data-retrodeck-theme="atomic-plastic"]') as HTMLElement;
    expect(host).toHaveAttribute('data-atomic-shell', 'custom');
    expect(host.style.getPropertyValue('--ap-shell-color')).toBe('#ff2d8d');
  });

  it('supports circuit selection globally and per Card, Window, AtomicHandheld, and portal', () => {
    const { container } = render(
      <RetroDeckTheme theme="atomic-plastic" circuit="audio-dsp" shellColor="atomic-emerald">
        <Card data-testid="card-override" shellColor="#ff2d8d" circuit="motherboard">
          <CardHeader>
            <CardTitle>Custom PCB Card</CardTitle>
          </CardHeader>
          <CardContent>Board details</CardContent>
        </Card>
        <Card data-testid="card-url" circuit="https://example.com/pcb.png">
          <CardContent>Custom photo</CardContent>
        </Card>
        <Window title="CIRCUIT WIN" circuit="audio-dsp">
          <div>Window body</div>
        </Window>
        <Select
          aria-label="Circuit picker"
          value="one"
          onValueChange={() => {}}
          options={[{ value: 'one', label: 'One' }]}
        />
      </RetroDeckTheme>
    );

    const themeHost = container.querySelector('[data-retrodeck-theme="atomic-plastic"]') as HTMLElement;
    expect(themeHost).toHaveAttribute('data-atomic-circuit', 'audio-dsp');
    expect(themeHost.style.getPropertyValue('--ap-circuit-image')).toContain('data:image/svg+xml');

    const cardOverride = screen.getByTestId('card-override');
    expect(cardOverride).toHaveAttribute('data-atomic-circuit', 'motherboard');
    expect(cardOverride).toHaveAttribute('data-atomic-shell', 'custom');
    expect(cardOverride.style.getPropertyValue('--ap-shell-color')).toBe('#ff2d8d');

    const cardUrl = screen.getByTestId('card-url');
    expect(cardUrl).toHaveAttribute('data-atomic-circuit', 'custom');
    expect(cardUrl.style.getPropertyValue('--ap-circuit-image')).toContain(
      'https://example.com/pcb.png'
    );

    const windowHost = container.querySelector('section.wc-window') as HTMLElement;
    expect(windowHost).toHaveAttribute('data-atomic-circuit', 'audio-dsp');

    fireEvent.click(screen.getByRole('combobox', { name: 'Circuit picker' }));
    const listbox = screen.getByRole('listbox', { name: 'Circuit picker' });
    const portalHost = listbox.closest('[data-retrodeck-theme="atomic-plastic"]');
    expect(portalHost).toHaveAttribute('data-atomic-circuit', 'audio-dsp');
  });

  it('separates shellColor, accentColor, displayColor, finishes, opacity, contrast ink, and idle Stop button', () => {
    const { container } = render(
      <RetroDeckTheme
        theme="atomic-plastic"
        shellColor="glacier-blue"
        accentColor="amber"
        displayColor="#fff4d6"
        circuitOpacity={0.65}
        plasticOpacity={0.78}
        plasticFinish="frosted"
      >
        <AudioPlayer status="stopped" />
        <Select
          aria-label="Finish portal picker"
          value="a"
          onValueChange={() => {}}
          options={[{ value: 'a', label: 'A' }]}
        />
      </RetroDeckTheme>
    );

    const host = container.querySelector('[data-retrodeck-theme="atomic-plastic"]') as HTMLElement;
    expect(host).toHaveAttribute('data-atomic-shell', 'glacier-blue');
    expect(host).toHaveAttribute('data-atomic-finish', 'frosted');
    expect(host.style.getPropertyValue('--ap-shell-color')).toBe('#1D7DB8');
    expect(host.style.getPropertyValue('--ap-accent-color')).toBe('#FFC145');
    expect(host.style.getPropertyValue('--ap-display-color')).toBe('#fff4d6');
    // Bright amber accent selects dark contrasting ink automatically
    expect(host.style.getPropertyValue('--ap-accent-ink')).toBe('#07140c');
    expect(host.style.getPropertyValue('--ap-circuit-opacity')).toBe('0.65');
    expect(host.style.getPropertyValue('--ap-plastic-opacity')).toBe('0.78');
    expect(host.style.getPropertyValue('--ap-finish-blur')).toBe('2.1px');

    // Idle B/Stop button should not glow active while stopped
    const stopBtn = screen.getByRole('button', { name: 'Stop' });
    expect(stopBtn).not.toHaveClass('ap-handheld__ab-btn--active');

    // Portals inherit full finish + separated colors + opacity tokens
    fireEvent.click(screen.getByRole('combobox', { name: 'Finish portal picker' }));
    const listbox = screen.getByRole('listbox', { name: 'Finish portal picker' });
    const portalHost = listbox.closest('[data-retrodeck-theme="atomic-plastic"]') as HTMLElement;
    expect(portalHost).toHaveAttribute('data-atomic-finish', 'frosted');
    expect(portalHost.style.getPropertyValue('--ap-accent-color')).toBe('#FFC145');
    expect(portalHost.style.getPropertyValue('--ap-display-color')).toBe('#fff4d6');
    expect(portalHost.style.getPropertyValue('--ap-circuit-opacity')).toBe('0.65');
    expect(portalHost.style.getPropertyValue('--ap-plastic-opacity')).toBe('0.78');
  });

  it('plays built-in 2D dot-matrix games inside AtomicHandheld and cycles cartridges', () => {
    render(
      <RetroDeckTheme theme="atomic-plastic">
        <AudioPlayer handheldMode="game" />
      </RetroDeckTheme>
    );

    expect(screen.getByText('VIPER-89')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /VIPER dot-matrix board/i })).toBeInTheDocument();

    // Start Viper via A button and steer with D-pad
    fireEvent.click(screen.getByRole('button', { name: 'Game A Action' }));
    expect(screen.getByLabelText('Battery LED active')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'D-Pad Down' }));

    // Cycle cartridges via SELECT -> BRICK-92 -> METEOR-94
    fireEvent.click(screen.getByRole('button', { name: 'Select Cartridge' }));
    expect(screen.getByText('BRICK-92')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /BRICKS dot-matrix board/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Select Cartridge' }));
    expect(screen.getByText('METEOR-94')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /METEOR dot-matrix board/i })).toBeInTheDocument();
  });
});
