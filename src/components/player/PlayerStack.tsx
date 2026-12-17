import React from 'react';
import { useRetroDeckTheme } from '../primitives';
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
  const theme = useRetroDeckTheme();
  const standaloneHandheld = theme === 'atomic-plastic';

  return (
    <div className={`wc-stack ${className}`.trim()}>
      <AudioPlayer
        {...player}
        eqOpen={showEqualizer}
        playlistOpen={showPlaylist}
      />
      {!standaloneHandheld && showEqualizer && equalizer && <EqualizerPanel {...equalizer} />}
      {!standaloneHandheld && showPlaylist && playlist && <PlaylistPanel {...playlist} />}
    </div>
  );
};
