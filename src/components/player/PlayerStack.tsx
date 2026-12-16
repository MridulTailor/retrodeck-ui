import React from 'react';
import { AudioPlayer, type AudioPlayerProps } from './AudioPlayer';
import { EqualizerPanel, type EqualizerPanelProps } from './EqualizerPanel';
import { PlaylistPanel, type PlaylistPanelProps } from './PlaylistPanel';

export interface PlayerStackProps {
  player: AudioPlayerProps;
  equalizer?: EqualizerPanelProps;
  playlist?: PlaylistPanelProps;
  showEqualizer?: boolean;
  showPlaylist?: boolean;
  className?: string;
}

export const PlayerStack: React.FC<PlayerStackProps> = ({
  player,
  equalizer,
  playlist,
  showEqualizer = true,
  showPlaylist = true,
  className = '',
}) => {
  return (
    <div className={`wc-stack ${className}`.trim()}>
      <AudioPlayer
        {...player}
        eqOpen={showEqualizer}
        playlistOpen={showPlaylist}
      />
      {showEqualizer && equalizer && <EqualizerPanel {...equalizer} />}
      {showPlaylist && playlist && <PlaylistPanel {...playlist} />}
    </div>
  );
};
