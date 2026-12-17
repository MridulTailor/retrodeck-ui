import React, { useMemo, useState } from 'react';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  ChromeButton,
  EjectIcon,
  FolderIcon,
  LcdDisplay,
  ListBox,
  ListIcon,
  MinusIcon,
  MiscIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  PrevIcon,
  StopIcon,
  Window,
} from '../primitives';
import { formatShortTime, type MediaTrack } from './types';

export interface PlaylistPanelProps {
  tracks: MediaTrack[];
  activeTrackId?: string;
  currentTime?: number;
  shaded?: boolean;
  listHeight?: number;
  onSelectTrack?: (track: MediaTrack, index: number) => void;
  onAddTracks?: () => void;
  onRemoveTrack?: (trackId: string) => void;
  onSortOrSelectMenu?: () => void;
  onMiscMenu?: () => void;
  onOpenFolder?: () => void;
  onPrev?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  onStop?: () => void;
  onNext?: () => void;
  onMoveTrackUp?: (trackId: string) => void;
  onMoveTrackDown?: (trackId: string) => void;
  onToggleShade?: () => void;
  onClose?: () => void;
  className?: string;
}

export const PlaylistPanel: React.FC<PlaylistPanelProps> = ({
  tracks,
  activeTrackId,
  currentTime = 0,
  shaded = false,
  listHeight = 84,
  onSelectTrack,
  onAddTracks,
  onRemoveTrack,
  onSortOrSelectMenu,
  onMiscMenu,
  onOpenFolder,
  onPrev,
  onPlay,
  onPause,
  onStop,
  onNext,
  onMoveTrackUp,
  onMoveTrackDown,
  onToggleShade,
  onClose,
  className = '',
}) => {
  const [heightPx, setHeightPx] = useState(listHeight);

  const listItems = useMemo(
    () =>
      tracks.map((track, idx) => ({
        id: track.id,
        label: `${idx + 1}. ${track.artist ? `${track.artist} - ${track.title}` : track.title}`,
        meta: formatShortTime(track.durationSeconds),
      })),
    [tracks]
  );

  const totalSeconds = useMemo(
    () => tracks.reduce((sum, t) => sum + t.durationSeconds, 0),
    [tracks]
  );

  const miniTimer = `${formatShortTime(currentTime)}/${formatShortTime(totalSeconds)}`;

  return (
    <Window
      title="PLAYLIST"
      variant="navy"
      width={275}
      shaded={shaded}
      showMinimize={false}
      resizable
      minHeight={130}
      maxHeight={360}
      onResizeHeight={(nextWinHeight) => {
        setHeightPx(Math.max(54, nextWinHeight - 66));
      }}
      onToggleShade={onToggleShade}
      onClose={onClose}
      className={`wc-pl-window ${className}`.trim()}
    >
      <ListBox
        items={listItems}
        activeId={activeTrackId}
        height={heightPx}
        aria-label="Playlist tracks"
        onSelect={(id, idx) => {
          const track = tracks[idx] ?? tracks.find((t) => t.id === id);
          if (track) onSelectTrack?.(track, idx);
        }}
        onDoubleClickItem={(id, idx) => {
          const track = tracks[idx] ?? tracks.find((t) => t.id === id);
          if (track) {
            onSelectTrack?.(track, idx);
            onPlay?.();
          }
        }}
      />

      <div className="wc-pl__footer">
        <div className="wc-pl__actions">
          <ChromeButton
            variant="round-sm"
            aria-label="Add files"
            title="Add files"
            onClick={onAddTracks}
          >
            <PlusIcon size={8} />
          </ChromeButton>
          <ChromeButton
            variant="round-sm"
            aria-label="Remove selected track"
            title="Remove track"
            disabled={!activeTrackId}
            onClick={() => activeTrackId && onRemoveTrack?.(activeTrackId)}
          >
            <MinusIcon size={8} />
          </ChromeButton>
          <ChromeButton
            variant="round-sm"
            aria-label="List options"
            title="List options"
            onClick={onSortOrSelectMenu}
          >
            <ListIcon size={8} />
          </ChromeButton>
          <ChromeButton
            variant="round-sm"
            aria-label="Misc options"
            title="Misc options"
            onClick={onMiscMenu}
          >
            <MiscIcon size={8} />
          </ChromeButton>
        </div>

        <LcdDisplay className="wc-pl__mini-lcd" scanlines={false}>
          <div className="wc-pl__mini-time">{miniTimer}</div>
          <div className="wc-pl__mini-transport">
            <button type="button" className="wc-pl__mini-btn" aria-label="Previous" onClick={onPrev}>
              <PrevIcon size={6} />
            </button>
            <button type="button" className="wc-pl__mini-btn" aria-label="Play" onClick={onPlay}>
              <PlayIcon size={6} />
            </button>
            <button type="button" className="wc-pl__mini-btn" aria-label="Pause" onClick={onPause}>
              <PauseIcon size={6} />
            </button>
            <button type="button" className="wc-pl__mini-btn" aria-label="Stop" onClick={onStop}>
              <StopIcon size={6} />
            </button>
            <button type="button" className="wc-pl__mini-btn" aria-label="Next" onClick={onNext}>
              <NextIcon size={6} />
            </button>
            <button type="button" className="wc-pl__mini-btn" aria-label="Load" onClick={onOpenFolder}>
              <EjectIcon size={6} />
            </button>
          </div>
        </LcdDisplay>

        <div className="wc-pl__right-tools">
          <ChromeButton
            variant="square"
            aria-label="Load playlist or audio"
            title="Load audio files"
            onClick={onOpenFolder}
          >
            <FolderIcon size={10} />
          </ChromeButton>
          <div className="wc-pl__spinners">
            <button
              type="button"
              className="wc-pl__spinner-btn"
              aria-label="Move track up"
              title="Move track up"
              onClick={() => activeTrackId && onMoveTrackUp?.(activeTrackId)}
            >
              <ChevronUpIcon size={5} />
            </button>
            <button
              type="button"
              className="wc-pl__spinner-btn"
              aria-label="Move track down"
              title="Move track down"
              onClick={() => activeTrackId && onMoveTrackDown?.(activeTrackId)}
            >
              <ChevronDownIcon size={5} />
            </button>
          </div>
        </div>
      </div>
    </Window>
  );
};
