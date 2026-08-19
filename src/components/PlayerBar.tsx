import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Shuffle, 
  Repeat, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Sparkles, 
  DownloadCloud, 
  CheckCircle2, 
  ListMusic, 
  FileText
} from 'lucide-react';
import { LooselyAudioSettings, StreamingPlatform, Track } from '../types';
import { PLATFORM_CONFIGS } from '../data/mockCatalog';
import { AudioVisualizer } from './AudioVisualizer';
import { OfficialPlatformIcon } from './PlatformIcons';

interface PlayerBarProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  isRepeat: boolean;
  looselySettings: LooselyAudioSettings;
  onPlayPause: () => void;
  onSeek: (seconds: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onToggleLoosely: () => void;
  onOpenLooselyStudio: () => void;
  onToggleFullScreen: () => void;
  onOpenNowPlaying?: () => void;
  onToggleLyrics: () => void;
  onToggleQueue: () => void;
  onDownloadTrack: (track: Track) => void;
  onSwitchPlatform: (track: Track, platform: StreamingPlatform) => void;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  isShuffle,
  isRepeat,
  looselySettings,
  onPlayPause,
  onSeek,
  onNext,
  onPrev,
  onToggleShuffle,
  onToggleRepeat,
  onVolumeChange,
  onToggleMute,
  onOpenLooselyStudio,
  onToggleFullScreen,
  onOpenNowPlaying,
  onToggleLyrics,
  onToggleQueue,
  onDownloadTrack,
  onSwitchPlatform,
}) => {
  const [showPlatformSelect, setShowPlatformSelect] = useState(false);

  if (!currentTrack) {
    return (
      <div className="h-14 bg-black/70 backdrop-blur-2xl border-t border-white/10 flex items-center justify-between px-4 sm:px-6 select-none text-white/40 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center border border-white/5">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <span className="text-[11px] truncate">Select any track across Spotify, Deezer, Apple Music, or Audiomack...</span>
        </div>
      </div>
    );
  }

  const formatTime = (time: number) => {
    if (isNaN(time) || time < 0) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const platformConfig = PLATFORM_CONFIGS[currentTrack.primaryPlatform] || PLATFORM_CONFIGS.spotify;

  const getPlatformIcon = (platform: StreamingPlatform) => {
    return <OfficialPlatformIcon platform={platform} className="w-3 h-3" />;
  };

  return (
    <div className="relative bg-black/80 backdrop-blur-2xl border-t border-white/10 select-none z-30 shadow-2xl">
      {/* Top micro progress scrubbing bar */}
      <div 
        className="w-full h-1 bg-white/10 cursor-pointer group relative overflow-hidden"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const ratio = Math.max(0, Math.min(1, clickX / rect.width));
          onSeek(ratio * duration);
        }}
      >
        <div
          className="h-full bg-blue-500 shadow-[0_0_10px_#3b82f6] group-hover:bg-blue-400 transition-all duration-100"
          style={{ width: `${progressPercent}%` }}
        />
        <div 
          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity"
          style={{ left: `calc(${progressPercent}% - 4px)` }}
        />
      </div>

      <div className="flex items-center justify-between px-3 sm:px-4 md:px-6 py-2 gap-2 sm:gap-4">
        {/* Left: Track Information & Multi-Platform Source Tag */}
        <div className="flex items-center gap-2.5 min-w-0 max-w-[160px] sm:max-w-xs md:max-w-sm shrink-0">
          <div 
            onClick={onOpenNowPlaying}
            className="relative group shrink-0 cursor-pointer transition-transform hover:scale-105"
            title="Open Now Playing Page"
          >
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg object-cover ring-1 ring-white/10 shadow-md"
              referrerPolicy="no-referrer"
            />
            {currentTrack.isDownloaded && (
              <span className="absolute -top-1 -right-1 bg-blue-500 text-white p-0.5 rounded-full shadow-[0_0_6px_#3b82f6]" title="Offline Cached">
                <CheckCircle2 className="w-2.5 h-2.5" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div 
              onClick={onOpenNowPlaying}
              className="flex items-center gap-1.5 cursor-pointer group"
              title="Open Now Playing Page"
            >
              <span className="text-xs font-bold text-white truncate group-hover:text-blue-300 transition-colors">
                {currentTrack.title}
              </span>
              {currentTrack.isDownloaded && (
                <span className="hidden sm:inline-block text-[8px] font-mono px-1 py-0.2 bg-blue-500/20 text-blue-300 rounded border border-blue-500/30">
                  OFFLINE
                </span>
              )}
            </div>
            <div className="text-[11px] text-white/50 truncate">{currentTrack.artist}</div>

            {/* Platform Stream Selector */}
            <div className="relative inline-block mt-0.5">
              <button
                onClick={() => setShowPlatformSelect(!showPlatformSelect)}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-white/5 border border-white/10 transition-all hover:bg-white/10"
              >
                {getPlatformIcon(currentTrack.primaryPlatform)}
                <span className="text-white/80 hidden xs:inline">{platformConfig.name}</span>
                <span className="text-white/40 text-[8px]">▾</span>
              </button>

              {showPlatformSelect && (
                <div className="absolute bottom-full left-0 mb-2 w-48 bg-black/95 border border-white/10 rounded-xl shadow-2xl p-1 z-50 backdrop-blur-xl animate-fade-in">
                  <div className="text-[9px] font-bold text-white/40 px-2 py-0.5 uppercase tracking-wider">Switch Provider</div>
                  {currentTrack.availablePlatforms.map((p) => {
                    const isSelected = currentTrack.primaryPlatform === p.platform;
                    return (
                      <button
                        key={p.platform}
                        onClick={() => {
                          onSwitchPlatform(currentTrack, p.platform);
                          setShowPlatformSelect(false);
                        }}
                        className={`w-full flex items-center justify-between px-2 py-1 rounded-lg text-[11px] transition-colors ${
                          isSelected ? 'bg-blue-600/30 text-blue-200 font-semibold' : 'text-white/70 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {getPlatformIcon(p.platform)}
                          <span>{PLATFORM_CONFIGS[p.platform].name}</span>
                        </div>
                        <span className="text-[9px] font-mono text-white/40">{p.bitrate}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Center: Compact Playback Controls & Time Scrub */}
        <div className="flex flex-col items-center gap-0.5 max-w-sm flex-1 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Shuffle */}
            <button
              onClick={onToggleShuffle}
              className={`p-1 rounded-full transition-colors hidden sm:block ${
                isShuffle ? 'text-blue-400 bg-blue-500/20' : 'text-white/40 hover:text-white'
              }`}
              title="Shuffle"
            >
              <Shuffle className="w-3 h-3" />
            </button>

            {/* Prev */}
            <button
              onClick={onPrev}
              className="p-1 text-white/60 hover:text-white transition-colors"
              title="Previous"
            >
              <SkipBack className="w-3.5 h-3.5 fill-current" />
            </button>

            {/* Play/Pause Button */}
            <button
              id="main-player-play-pause-btn"
              onClick={onPlayPause}
              className="p-1.5 text-white hover:text-white/80 transition-all hover:scale-110 active:scale-95 flex items-center justify-center"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-white text-white" />
              ) : (
                <Play className="w-5 h-5 fill-white text-white ml-0.5" />
              )}
            </button>

            {/* Next */}
            <button
              onClick={onNext}
              className="p-1 text-white/60 hover:text-white transition-colors"
              title="Next"
            >
              <SkipForward className="w-3.5 h-3.5 fill-current" />
            </button>

            {/* Repeat */}
            <button
              onClick={onToggleRepeat}
              className={`p-1 rounded-full transition-colors hidden sm:block ${
                isRepeat ? 'text-blue-400 bg-blue-500/20' : 'text-white/40 hover:text-white'
              }`}
              title="Repeat"
            >
              <Repeat className="w-3 h-3" />
            </button>
          </div>

          {/* Time scrubber text & Mini Visualizer */}
          <div className="flex items-center gap-2 text-[10px] font-mono text-white/40 w-full justify-between max-w-xs">
            <span>{formatTime(currentTime)}</span>
            <div className="flex-1 mx-1.5 hidden xs:block">
              <AudioVisualizer isPlaying={isPlaying} color="#3b82f6" mode="wave" height={10} />
            </div>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right: Loosely DSP Badge, Volume, Lyrics, Fullscreen */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Loosely HD Status Pill */}
          <button
            onClick={onOpenLooselyStudio}
            className={`hidden md:flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold transition-all border ${
              looselySettings.enabled
                ? 'bg-blue-500/20 border-blue-500/40 text-blue-300 shadow-[0_0_8px_rgba(59,130,246,0.2)]'
                : 'bg-white/5 border-white/10 text-white/40 hover:text-white'
            }`}
            title="Loosely Acoustic Enhancement Active"
          >
            <Sparkles className={`w-3 h-3 ${looselySettings.enabled ? 'text-blue-300' : 'text-white/40'}`} />
            <span>DSP</span>
          </button>

          {/* Offline Download Action */}
          {!currentTrack.isDownloaded && (
            <button
              onClick={() => onDownloadTrack(currentTrack)}
              className="p-1 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors hidden sm:block"
              title="Cache track to device"
            >
              <DownloadCloud className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Lyrics Button */}
          <button
            onClick={onToggleLyrics}
            className="p-1 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            title="Lyrics"
          >
            <FileText className="w-3.5 h-3.5" />
          </button>

          {/* Queue Button */}
          <button
            onClick={onToggleQueue}
            className="p-1 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors hidden xs:block"
            title="Queue"
          >
            <ListMusic className="w-3.5 h-3.5" />
          </button>

          {/* Volume Slider */}
          <div className="hidden lg:flex items-center gap-1.5">
            <button
              onClick={onToggleMute}
              className="text-white/40 hover:text-white transition-colors"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-14 accent-blue-500 h-1 bg-white/20 rounded-lg cursor-pointer"
            />
          </div>

          {/* Full Screen Player */}
          <button
            onClick={onToggleFullScreen}
            className="p-1 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            title="Full Screen"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
