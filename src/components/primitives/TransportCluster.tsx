import React from 'react';
import { ChromeButton } from './ChromeButton';
import {
  EjectIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  StopIcon,
} from './Icons';

export type TransportStatus = 'playing' | 'paused' | 'stopped';

export interface TransportClusterProps {
  status?: TransportStatus;
  onPrev?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  onStop?: () => void;
  onNext?: () => void;
  onEject?: () => void;
  className?: string;
}

export const TransportCluster: React.FC<TransportClusterProps> = ({
  status = 'stopped',
  onPrev,
  onPlay,
  onPause,
  onStop,
  onNext,
  onEject,
  className = '',
}) => {
  return (
    <div className={`wc-recess ${className}`.trim()}>
      <div className="wc-transport" role="group" aria-label="Playback transport">
        <ChromeButton variant="round" aria-label="Previous track" title="Previous" onClick={onPrev}>
          <PrevIcon />
        </ChromeButton>
        <ChromeButton
          variant="round"
          pressed={status === 'playing'}
          aria-label="Play"
          title="Play"
          onClick={onPlay}
        >
          <PlayIcon />
        </ChromeButton>
        <ChromeButton
          variant="round"
          pressed={status === 'paused'}
          aria-label="Pause"
          title="Pause"
          onClick={onPause}
        >
          <PauseIcon />
        </ChromeButton>
        <ChromeButton
          variant="round"
          pressed={status === 'stopped'}
          aria-label="Stop"
          title="Stop"
          onClick={onStop}
        >
          <StopIcon />
        </ChromeButton>
        <ChromeButton variant="round" aria-label="Next track" title="Next" onClick={onNext}>
          <NextIcon />
        </ChromeButton>
        <ChromeButton variant="round-sm" aria-label="Open file" title="Open file" onClick={onEject}>
          <EjectIcon />
        </ChromeButton>
      </div>
    </div>
  );
};
