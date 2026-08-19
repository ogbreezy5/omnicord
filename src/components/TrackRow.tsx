import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  CheckCircle2, 
  DownloadCloud, 
  Heart, 
  MoreVertical, 
  Sparkles, 
  Radio, 
  Disc, 
  Music2, 
  Flame, 
  Layers, 
  Loader2, 
  Sliders, 
  ListPlus,
  FileText
} from 'lucide-react';
import { StreamingPlatform, Track } from '../types';
import { PLATFORM_CONFIGS } from '../data/mockCatalog';
import { OfficialPlatformIcon } from './PlatformIcons';

interface TrackRowProps {
  track: Track;
  index: number;
  isPlaying: boolean;
  isCurrentTrack: boolean;
  onPlay: () => void;
  onPause: () => void;
  onDownload: (track: Track) => Promise<void>;
  onRemoveDownload: (trackId: string) => Promise<void>;
  onToggleFavorite?: (trackId: string) => void;
  onSwitchPlatform?: (track: Track, platform: StreamingPlatform) => void;
  onOpenLooselyStudio?: () => void;
  onAddToPlaylist?: (track: Track) => void;
  onViewLyrics?: (track: Track) => void;
  isDownloading?: boolean;
}

export const TrackRow: React.FC<TrackRowProps> = ({
  track,
  index,
  isPlaying,
  isCurrentTrack,
  onPlay,
  onPause,
  onDownload,
  onRemoveDownload,
  onToggleFavorite,
  onSwitchPlatform,
  onOpenLooselyStudio,
  onAddToPlaylist,
  onViewLyrics,
  isDownloading = false,
}) => {
  const [showPlatformMenu, setShowPlatformMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const getPlatformIcon = (platform: StreamingPlatform) => {
    return <OfficialPlatformIcon platform={platform} className="w-3.5 h-3.5" />;
  };

  const currentPlatformConfig = PLATFORM_CONFIGS[track.primaryPlatform] || PLATFORM_CONFIGS.spotify;

  return (
    <div
      id={`track-row-${track.id}`}
      className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl transition-all border ${
        isCurrentTrack
          ? 'bg-blue-950/30 border-blue-500/40 text-white shadow-lg shadow-blue-950/20'
          : 'bg-white/[0.02] hover:bg-white/[0.07] border-white/5 hover:border-white/10 text-white/80'
      }`}
    >
      {/* Left section: Play / Cover / Title & Artist */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Index or Play Button */}
        <div className="w-7 h-7 flex items-center justify-center shrink-0">
          {isCurrentTrack && isPlaying ? (
            <button
              onClick={onPause}
              className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
              title="Pause"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
            </button>
          ) : (
            <button
              onClick={onPlay}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                isCurrentTrack
                  ? 'bg-blue-500 text-white'
                  : 'group-hover:bg-white group-hover:text-black text-white/40'
              }`}
              title="Play"
            >
              <span className="group-hover:hidden text-xs font-mono">{index + 1}</span>
              <Play className="w-3.5 h-3.5 hidden group-hover:block fill-current ml-0.5" />
            </button>
          )}
        </div>

        {/* Album Artwork */}
        <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-white/5 shadow-sm">
          <img
            src={track.coverUrl}
            alt={track.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          {track.isDownloaded && (
            <div className="absolute top-0 right-0 bg-blue-500 text-white p-0.5 rounded-bl shadow" title="Downloaded for offline use">
              <CheckCircle2 className="w-2.5 h-2.5" />
            </div>
          )}
        </div>

        {/* Title & Artist */}
        <div className="min-w-0 flex-1 pr-2">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold truncate ${isCurrentTrack ? 'text-blue-300' : 'text-white'}`}>
              {track.title}
            </span>
            {track.availablePlatforms.some(p => p.isMasterQuality) && (
              <span className="hidden sm:inline-block px-1.5 py-0.2 bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[9px] font-bold rounded">
                MASTER
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-white/50 truncate mt-0.5">
            <span className="truncate hover:text-white cursor-pointer">{track.artist}</span>
            <span className="text-white/20">•</span>
            <span className="truncate hidden md:inline">{track.album}</span>
          </div>
        </div>
      </div>

      {/* Middle section: Source Platform Badge & Bitrate Switcher */}
      <div className="hidden lg:flex items-center gap-2 shrink-0 px-2 relative">
        <div className="relative">
          <button
            onClick={() => setShowPlatformMenu(!showPlatformMenu)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/5 border border-white/10 transition-all hover:bg-white/10"
            title="Switch streaming platform source"
          >
            {getPlatformIcon(track.primaryPlatform)}
            <span className="text-white/80">{currentPlatformConfig.name}</span>
            <span className="text-[10px] text-white/40 font-mono">
              ({track.availablePlatforms.find(p => p.platform === track.primaryPlatform)?.bitrate || currentPlatformConfig.defaultBitrate})
            </span>
          </button>

          {/* Platform Switcher Dropdown */}
          {showPlatformMenu && (
            <div className="absolute top-full left-0 mt-1.5 w-60 bg-black/90 border border-white/10 rounded-xl shadow-2xl p-1.5 z-40 backdrop-blur-xl">
              <div className="text-[10px] font-bold text-white/40 px-2 py-1 uppercase tracking-wider">
                Select Stream Quality Source
              </div>
              {track.availablePlatforms.map((p) => {
                const conf = PLATFORM_CONFIGS[p.platform];
                const isSelected = track.primaryPlatform === p.platform;
                return (
                  <button
                    key={p.platform}
                    onClick={() => {
                      if (onSwitchPlatform) onSwitchPlatform(track, p.platform);
                      setShowPlatformMenu(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                      isSelected ? 'bg-blue-600/30 text-blue-200 font-semibold' : 'text-white/70 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {getPlatformIcon(p.platform)}
                      <span>{conf.name}</span>
                    </div>
                    <div className="text-[10px] font-mono text-white/40">
                      {p.format} • {p.bitrate}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* BPM & Key metadata */}
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-white/40">
          <span className="bg-white/5 px-1.5 py-0.5 rounded border border-white/5">{track.bpm} BPM</span>
          <span className="bg-white/5 px-1.5 py-0.5 rounded border border-white/5">{track.key}</span>
        </div>
      </div>

      {/* Right section: Offline Download / Favorite / Duration / Menu */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Offline Download Action */}
        {isDownloading ? (
          <button className="p-1 text-blue-400 animate-spin" title="Downloading to offline storage...">
            <Loader2 className="w-4 h-4" />
          </button>
        ) : track.isDownloaded ? (
          <button
            onClick={() => onRemoveDownload(track.id)}
            className="flex items-center gap-1 px-2 py-1 rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30 hover:bg-blue-500/30 text-[10px] font-medium transition-all"
            title={`Offline ready (${track.downloadSizeMb || 18.2} MB). Click to remove`}
          >
            <CheckCircle2 className="w-3 h-3 text-blue-400" />
            <span className="hidden sm:inline">Offline</span>
          </button>
        ) : (
          <button
            onClick={() => onDownload(track)}
            className="p-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            title="Download for zero-internet offline playback"
          >
            <DownloadCloud className="w-4 h-4" />
          </button>
        )}

        {/* Favorite Heart */}
        <button
          onClick={() => onToggleFavorite && onToggleFavorite(track.id)}
          className={`p-1.5 rounded-lg transition-colors ${
            track.isFavorite ? 'text-rose-500' : 'text-white/40 hover:text-white hover:bg-white/10'
          }`}
          title={track.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`w-4 h-4 ${track.isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Duration */}
        <span className="text-xs font-mono text-white/40 w-10 text-right">
          {formatDuration(track.duration)}
        </span>

        {/* More Menu */}
        <div className="relative">
          <button
            onClick={() => setShowMoreMenu(!showMoreMenu)}
            className="p-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMoreMenu && (
            <div className="absolute right-0 top-full mt-1.5 w-48 bg-black/90 border border-white/10 rounded-xl shadow-2xl p-1 z-40 backdrop-blur-xl">
              <button
                onClick={() => {
                  if (onAddToPlaylist) onAddToPlaylist(track);
                  setShowMoreMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-white/80 hover:bg-white/10 text-left"
              >
                <ListPlus className="w-3.5 h-3.5 text-blue-400" />
                <span>Add to Playlist</span>
              </button>
              <button
                onClick={() => {
                  if (onViewLyrics) onViewLyrics(track);
                  setShowMoreMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-white/80 hover:bg-white/10 text-left"
              >
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
                <span>View Real-time Lyrics</span>
              </button>
              <button
                onClick={() => {
                  if (onOpenLooselyStudio) onOpenLooselyStudio();
                  setShowMoreMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-white/80 hover:bg-white/10 text-left"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                <span>Loosely™ DSP Inspect</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
