import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  DownloadCloud, 
  CheckCircle2, 
  Share2, 
  Search, 
  Radio, 
  Disc, 
  Music2, 
  Flame, 
  Layers, 
  Clock, 
  Sparkles,
  Shuffle
} from 'lucide-react';
import { Playlist, StreamingPlatform, Track } from '../types';
import { PLATFORM_CONFIGS } from '../data/mockCatalog';
import { TrackRow } from './TrackRow';
import { OfficialPlatformIcon } from './PlatformIcons';

interface PlaylistViewProps {
  playlist: Playlist;
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayTrack: (track: Track) => void;
  onPauseTrack: () => void;
  onPlayAll: (playlist: Playlist, shuffle?: boolean) => void;
  onDownloadTrack: (track: Track) => Promise<void>;
  onRemoveDownload: (trackId: string) => Promise<void>;
  onDownloadAllInPlaylist: (playlist: Playlist) => Promise<void>;
  onToggleFavorite?: (trackId: string) => void;
  onSwitchPlatform?: (track: Track, platform: StreamingPlatform) => void;
  onOpenLooselyStudio?: () => void;
}

export const PlaylistView: React.FC<PlaylistViewProps> = ({
  playlist,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onPauseTrack,
  onPlayAll,
  onDownloadTrack,
  onRemoveDownload,
  onDownloadAllInPlaylist,
  onToggleFavorite,
  onSwitchPlatform,
  onOpenLooselyStudio,
}) => {
  const [searchFilter, setSearchFilter] = useState('');

  const filteredTracks = playlist.tracks.filter(
    (t) =>
      t.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.artist.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.album.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const totalDurationSeconds = playlist.tracks.reduce((acc, t) => acc + t.duration, 0);
  const durationMinutes = Math.floor(totalDurationSeconds / 60);

  const allDownloaded = playlist.tracks.every((t) => t.isDownloaded);

  const getPlatformIcon = (platform: StreamingPlatform) => {
    return <OfficialPlatformIcon platform={platform} className="w-3.5 h-3.5" />;
  };

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6 select-none">
      {/* Playlist Hero Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-end gap-6 p-6 lg:p-8 rounded-2xl bg-black/40 border border-white/5 backdrop-blur-xl">
        <img
          src={playlist.coverUrl}
          alt={playlist.title}
          className="w-44 h-44 lg:w-52 lg:h-52 rounded-xl object-cover shadow-2xl ring-1 ring-white/10 shrink-0"
          referrerPolicy="no-referrer"
        />

        <div className="space-y-3 min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 uppercase tracking-wider font-mono">
              Unified Playlist
            </span>
            <div className="flex items-center gap-1">
              {playlist.sourcePlatforms.map((sp) => (
                <span key={sp} title={PLATFORM_CONFIGS[sp]?.name} className="p-1 rounded bg-white/5 border border-white/5">
                  {getPlatformIcon(sp)}
                </span>
              ))}
            </div>
          </div>

          <h1 className="text-2xl lg:text-4xl font-extrabold text-white tracking-tight">{playlist.title}</h1>
          <p className="text-xs lg:text-sm text-white/60 leading-relaxed max-w-2xl">{playlist.description}</p>

          <div className="flex items-center gap-3 text-xs text-white/40 font-mono pt-1">
            <span>Created by <strong className="text-white/80">{playlist.createdBy}</strong></span>
            <span>•</span>
            <span>{playlist.tracks.length} tracks</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> {durationMinutes} mins
            </span>
          </div>
        </div>
      </div>

      {/* Actions Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onPlayAll(playlist, false)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-black font-extrabold text-xs shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Play className="w-4 h-4 fill-current ml-0.5" />
            <span>Play Playlist</span>
          </button>

          <button
            onClick={() => onPlayAll(playlist, true)}
            className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors border border-white/10"
            title="Shuffle Play"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDownloadAllInPlaylist(playlist)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition-all border ${
              allDownloaded
                ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                : 'bg-white/5 text-white/80 hover:bg-white/10 border-white/10 hover:text-white'
            }`}
            title="Download entire playlist for zero-internet offline playback"
          >
            {allDownloaded ? <CheckCircle2 className="w-4 h-4 text-blue-400" /> : <DownloadCloud className="w-4 h-4" />}
            <span>{allDownloaded ? 'All Cached Offline' : 'Download for Offline'}</span>
          </button>
        </div>

        {/* Filter within playlist */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Filter in playlist..."
            className="pl-8 pr-3 py-1.5 bg-white/5 text-xs rounded-full text-white placeholder-white/40 border border-white/10 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Tracks List */}
      <div className="space-y-1">
        {filteredTracks.map((track, idx) => {
          const isCurrent = currentTrack?.id === track.id;
          return (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              isPlaying={isPlaying}
              isCurrentTrack={isCurrent}
              onPlay={() => onPlayTrack(track)}
              onPause={onPauseTrack}
              onDownload={onDownloadTrack}
              onRemoveDownload={onRemoveDownload}
              onToggleFavorite={onToggleFavorite}
              onSwitchPlatform={onSwitchPlatform}
              onOpenLooselyStudio={onOpenLooselyStudio}
            />
          );
        })}
      </div>
    </div>
  );
};
