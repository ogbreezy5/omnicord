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
  Heart, 
  DownloadCloud, 
  CheckCircle2, 
  ListPlus, 
  BookmarkPlus, 
  Sliders, 
  FileText, 
  ListMusic, 
  ArrowLeft, 
  Disc3, 
  Sparkles, 
  Activity, 
  ExternalLink,
  Plus, 
  X,
  Zap,
  Waves,
  RefreshCw,
  Maximize2,
  Share2,
  Check,
  Radio,
  Music2,
  Flame,
  Layers
} from 'lucide-react';
import { LooselyAudioSettings, Playlist, StreamingPlatform, Track } from '../types';
import { PLATFORM_CONFIGS } from '../data/mockCatalog';
import { OfficialPlatformIcon } from './PlatformIcons';
import { AudioVisualizer } from './AudioVisualizer';
import confetti from 'canvas-confetti';

interface NowPlayingViewProps {
  track: Track;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  isRepeat: boolean;
  currentPlaylistName?: string;
  currentPlaylist?: Playlist | null;
  looselySettings: LooselyAudioSettings;
  playlists: Playlist[];
  queue: Track[];
  queueIndex: number;
  onPlayPause: () => void;
  onSeek: (seconds: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onUpdateLooselySettings: (newSettings: Partial<LooselyAudioSettings>) => void;
  onToggleFavorite: (trackId: string) => void;
  onDownloadTrack: (track: Track) => void;
  onRemoveDownload: (trackId: string) => void;
  onSwitchPlatform: (track: Track, platform: StreamingPlatform) => void;
  onAddToQueue: (track: Track) => void;
  onSaveToPlaylist: (track: Track, playlistId: string) => void;
  onCreatePlaylistAndAdd: (track: Track, playlistName: string) => void;
  onPlayQueueTrack: (track: Track) => void;
  onBack?: () => void;
  onOpenPlaylist?: (playlist: Playlist) => void;
  onOpenLooselyStudio?: () => void;
  onOpenLyrics?: () => void;
  onOpenQueue?: () => void;
  onOpenLibrary?: () => void;
}

const getOfficialPlatformSearchUrl = (platform: StreamingPlatform, query: string): string => {
  const enc = encodeURIComponent(query);
  switch (platform) {
    case 'spotify':
      return `https://open.spotify.com/search/${enc}`;
    case 'deezer':
      return `https://www.deezer.com/search/${enc}`;
    case 'itunes':
      return `https://music.apple.com/search?term=${enc}`;
    case 'audiomack':
      return `https://audiomack.com/search?q=${enc}`;
    case 'tidal':
      return `https://listen.tidal.com/search?q=${enc}`;
    case 'soundcloud':
      return `https://soundcloud.com/search?q=${enc}`;
    default:
      return `https://open.spotify.com/search/${enc}`;
  }
};

export const NowPlayingView: React.FC<NowPlayingViewProps> = ({
  track,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  isShuffle,
  isRepeat,
  currentPlaylistName = 'Universal Master Library',
  currentPlaylist,
  looselySettings,
  playlists,
  queue,
  queueIndex,
  onPlayPause,
  onSeek,
  onNext,
  onPrev,
  onToggleShuffle,
  onToggleRepeat,
  onVolumeChange,
  onToggleMute,
  onUpdateLooselySettings,
  onToggleFavorite,
  onDownloadTrack,
  onRemoveDownload,
  onSwitchPlatform,
  onAddToQueue,
  onSaveToPlaylist,
  onCreatePlaylistAndAdd,
  onPlayQueueTrack,
  onBack,
  onOpenPlaylist,
  onOpenLooselyStudio,
  onOpenLyrics,
  onOpenQueue,
  onOpenLibrary,
}) => {
  const [activeSideTab, setActiveSideTab] = useState<'artist' | 'loosely' | 'lyrics' | 'queue'>('artist');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [newPlaylistTitle, setNewPlaylistTitle] = useState('');
  const [showPlatformDropdown, setShowPlatformDropdown] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isHoveringSeek, setIsHoveringSeek] = useState(false);
  const [hoverSeekTime, setHoverSeekTime] = useState<number | null>(null);

  const showNotification = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => {
      setNotificationMsg(null);
    }, 3000);
  };

  const formatTime = (time: number) => {
    if (isNaN(time) || time < 0) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const platformConfig = PLATFORM_CONFIGS[track.primaryPlatform] || PLATFORM_CONFIGS.spotify;

  const handleQueueClick = () => {
    onAddToQueue(track);
    showNotification(`"${track.title}" added to Play Queue`);
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.8 },
    });
  };

  const handleLikeClick = () => {
    onToggleFavorite(track.id);
    const willBeFavorite = !track.isFavorite;
    if (willBeFavorite) {
      showNotification(`Added "${track.title}" to Liked Songs`);
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
      });
    } else {
      showNotification(`Removed "${track.title}" from Liked Songs`);
    }
  };

  const handleDownloadClick = () => {
    if (track.isDownloaded) {
      onRemoveDownload(track.id);
      showNotification(`Removed offline download for "${track.title}"`);
    } else {
      setIsSyncing(true);
      showNotification(`Syncing & caching "${track.title}" into local offline IndexedDB storage...`);
      onDownloadTrack(track);
      setTimeout(() => {
        setIsSyncing(false);
        showNotification(`✓ "${track.title}" is now fully cached for offline use`);
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.2 },
        });
      }, 700);
    }
  };

  const openOfficialWebsite = (platform: StreamingPlatform) => {
    const url = getOfficialPlatformSearchUrl(platform, `${track.title} ${track.artist}`);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="relative w-full h-full max-h-[calc(100vh-56px)] flex flex-col justify-between overflow-hidden bg-[#121212] text-white select-none">
      
      {/* Dynamic Spotify Blurred Ambient Glow Canvas */}
      <div 
        className="absolute inset-0 opacity-25 filter blur-3xl pointer-events-none transition-all duration-1000 scale-125"
        style={{
          backgroundImage: `radial-gradient(circle at 30% 30%, ${platformConfig.color}88 0%, transparent 60%), radial-gradient(circle at 70% 70%, #1DB95455 0%, transparent 60%), url(${track.coverUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#121212]/80 via-[#121212]/95 to-[#121212] pointer-events-none" />

      {/* Floating Notification Toast */}
      {notificationMsg && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-zinc-900/95 border border-[#1DB954]/40 text-[#1DB954] text-xs font-semibold shadow-[0_0_20px_rgba(29,185,84,0.3)] backdrop-blur-xl animate-fade-in flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{notificationMsg}</span>
        </div>
      )}

      {/* 1. TOP HEADER BAR: Back, Playing Context, Visual Sync Status, Official Platform Data Buttons */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-2.5 border-b border-white/5 backdrop-blur-md gap-2 shrink-0">
        
        {/* Left: Back & Playing From Context */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {onBack && (
            <button
              id="now-playing-back-btn"
              onClick={onBack}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all group border border-white/10 shrink-0"
              title="Return to previous view"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span className="hidden sm:inline">Back</span>
            </button>
          )}

          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[10px] text-white/40 uppercase tracking-widest font-mono hidden md:inline">Playing From</span>
            <div 
              onClick={() => currentPlaylist && onOpenPlaylist && onOpenPlaylist(currentPlaylist)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-white transition-colors truncate ${currentPlaylist && onOpenPlaylist ? 'cursor-pointer hover:bg-white/15' : ''}`}
              title={currentPlaylist?.title || currentPlaylistName}
            >
              <Disc3 className={`w-3.5 h-3.5 text-[#1DB954] shrink-0 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
              <span className="truncate max-w-[130px] sm:max-w-[220px]">{currentPlaylist?.title || currentPlaylistName}</span>
            </div>
          </div>
        </div>

        {/* Center: Visual Sync Status Indicator */}
        <div className="flex items-center justify-center shrink-0">
          {isSyncing ? (
            <div 
              id="now-playing-sync-status"
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[11px] font-mono font-bold shadow-[0_0_12px_rgba(6,182,212,0.3)] backdrop-blur-xl animate-pulse"
              title="Caching lossless audio blocks into IndexedDB storage"
            >
              <RefreshCw className="w-3 h-3 text-cyan-300 animate-spin" />
              <span>CACHING AUDIO...</span>
            </div>
          ) : track.isDownloaded ? (
            <div
              id="now-playing-sync-status"
              onClick={handleDownloadClick}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold transition-all shadow-[0_0_12px_rgba(16,185,129,0.25)] backdrop-blur-xl cursor-pointer group"
              title="Song is fully cached in IndexedDB for 100% offline playback. Click to manage."
            >
              <div className="relative flex items-center justify-center">
                <span className="absolute w-2 h-2 rounded-full bg-emerald-400 animate-ping opacity-75" />
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 relative z-10" />
              </div>
              <span className="tracking-tight">OFFLINE SYNCED</span>
              <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 hidden md:inline">
                100% CACHED
              </span>
            </div>
          ) : (
            <button
              id="now-playing-sync-status"
              onClick={handleDownloadClick}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-white/70 hover:text-white text-[11px] font-medium transition-all shadow-md backdrop-blur-xl group"
              title="Cache song locally into IndexedDB for offline use"
            >
              <DownloadCloud className="w-3.5 h-3.5 text-blue-400 group-hover:text-cyan-300 transition-colors group-hover:scale-110" />
              <span className="font-semibold text-white/80 group-hover:text-white">NOT CACHED</span>
              <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 group-hover:bg-blue-500/40">
                SYNC NOW
              </span>
            </button>
          )}
        </div>

        {/* Right: Official Website Data Icon Buttons + Provider Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          
          {/* Official Website Data Direct Link Icons */}
          <div className="flex items-center bg-white/5 border border-white/10 rounded-full p-0.5 px-1 gap-1">
            <span className="text-[9px] text-white/40 font-mono px-1 hidden lg:inline">OFFICIAL WEB:</span>
            
            {/* Spotify */}
            <button
              onClick={() => openOfficialWebsite('spotify')}
              className="p-1 rounded-full hover:bg-white/15 text-[#1DB954] transition-all hover:scale-110"
              title="Open track on official Spotify website data"
            >
              <OfficialPlatformIcon platform="spotify" className="w-4 h-4" />
            </button>

            {/* Deezer */}
            <button
              onClick={() => openOfficialWebsite('deezer')}
              className="p-1 rounded-full hover:bg-white/15 text-[#A238FF] transition-all hover:scale-110"
              title="Open track on official Deezer website data"
            >
              <OfficialPlatformIcon platform="deezer" className="w-4 h-4" />
            </button>

            {/* Apple Music */}
            <button
              onClick={() => openOfficialWebsite('itunes')}
              className="p-1 rounded-full hover:bg-white/15 text-[#FC3C44] transition-all hover:scale-110"
              title="Open track on official Apple Music website data"
            >
              <OfficialPlatformIcon platform="itunes" className="w-4 h-4" />
            </button>

            {/* Audiomack */}
            <button
              onClick={() => openOfficialWebsite('audiomack')}
              className="p-1 rounded-full hover:bg-white/15 text-[#FFA200] transition-all hover:scale-110"
              title="Open track on official Audiomack website data"
            >
              <OfficialPlatformIcon platform="audiomack" className="w-4 h-4" />
            </button>

            {/* Tidal */}
            <button
              onClick={() => openOfficialWebsite('tidal')}
              className="p-1 rounded-full hover:bg-white/15 text-[#00E5FF] transition-all hover:scale-110"
              title="Open track on official Tidal website data"
            >
              <OfficialPlatformIcon platform="tidal" className="w-4 h-4" />
            </button>
          </div>

          {/* Active Audio Stream Provider Selector */}
          <div className="relative">
            <button
              onClick={() => setShowPlatformDropdown(!showPlatformDropdown)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 hover:bg-black/60 border border-white/15 text-xs font-bold text-white transition-all shadow-md backdrop-blur-xl"
              title="Switch audio stream source platform"
            >
              <OfficialPlatformIcon platform={track.primaryPlatform} className="w-3.5 h-3.5" />
              <span className="font-semibold hidden xl:inline">{platformConfig.name}</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#1DB954]/20 text-[#1DB954] font-mono font-normal border border-[#1DB954]/30">
                {track.availablePlatforms.find(p => p.platform === track.primaryPlatform)?.quality || 'HiFi'}
              </span>
            </button>

            {/* Platform Switcher Dropdown */}
            {showPlatformDropdown && (
              <div className="absolute right-0 mt-2 w-60 p-2 rounded-2xl bg-zinc-950/95 border border-white/10 shadow-2xl backdrop-blur-2xl z-50 space-y-1">
                <div className="px-3 py-1 text-[10px] uppercase font-bold text-white/40 tracking-wider">
                  Audio Stream Provider
                </div>
                {(['spotify', 'deezer', 'itunes', 'audiomack', 'tidal'] as StreamingPlatform[]).map((pId) => {
                  const conf = PLATFORM_CONFIGS[pId];
                  const isSelected = track.primaryPlatform === pId;
                  return (
                    <button
                      key={pId}
                      onClick={() => {
                        onSwitchPlatform(track, pId);
                        setShowPlatformDropdown(false);
                        showNotification(`Switched stream provider to ${conf.name}`);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-xs transition-all ${
                        isSelected ? 'bg-[#1DB954]/20 border border-[#1DB954]/40 text-white' : 'hover:bg-white/5 text-white/70 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <OfficialPlatformIcon platform={pId} className="w-4 h-4" />
                        <span className="font-medium">{conf.name}</span>
                      </div>
                      <span className="text-[9px] font-mono text-white/40">{conf.maxQuality}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </header>

      {/* 2. SPOTIFY-INSPIRED MAIN STAGE: Single-Screen Grid Layout (Fits without page scroll) */}
      <main className="relative z-10 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 p-3 sm:p-5 lg:p-6 items-stretch overflow-hidden max-w-7xl mx-auto w-full">
        
        {/* LEFT / CENTER STAGE (7 cols on Desktop): Spotify Big Cover, Track Info, Actions, Spotify Scrubber, Controls */}
        <section className="lg:col-span-7 flex flex-col justify-between h-full min-h-0 bg-[#181818]/70 border border-white/5 rounded-2xl p-4 sm:p-5 backdrop-blur-xl shadow-2xl overflow-hidden">
          
          {/* Top Section: Spotify Artwork & Floating Details */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 min-h-0">
            
            {/* Spotify Album Artwork (Square with soft shadow & rounded corners) */}
            <div className="relative group w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 lg:w-56 lg:h-56 shrink-0 rounded-xl overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.8)] border border-white/10">
              <img
                src={track.coverUrl}
                alt={track.title}
                className="w-full h-full object-cover select-none transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />

              {/* Specular Sheen */}
              <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-white/10 pointer-events-none" />

              {/* Offline Status Badge */}
              {track.isDownloaded && (
                <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600/90 text-white text-[9px] font-mono font-bold shadow-md border border-emerald-400/40">
                  <CheckCircle2 className="w-2.5 h-2.5 text-emerald-200" />
                  <span>OFFLINE</span>
                </div>
              )}

              {/* DSP Active Badge */}
              {looselySettings.enabled && (
                <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-600/90 text-white text-[9px] font-mono font-bold shadow-md border border-purple-400/40 animate-pulse">
                  <Sparkles className="w-2.5 h-2.5 text-yellow-300" />
                  <span>LOOSELY™</span>
                </div>
              )}

              {/* Live Waveform Audio Bars */}
              <div className="absolute bottom-0 inset-x-0 p-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                <AudioVisualizer isPlaying={isPlaying} color="#1DB954" mode="wave" height={20} />
              </div>
            </div>

            {/* Track Metadata & Quick Details */}
            <div className="flex-1 flex flex-col justify-between text-center sm:text-left min-w-0 py-1 space-y-2">
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2 pb-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-white/50 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                    {track.genre}
                  </span>
                  <span className="text-[10px] font-mono text-white/40">{track.releaseYear}</span>
                </div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-tight truncate" title={track.title}>
                  {track.title}
                </h1>
                <p className="text-sm sm:text-base font-semibold text-white/80 truncate pt-0.5" title={track.artist}>
                  {track.artist}
                </p>
                <p className="text-xs text-white/40 truncate pt-0.5">
                  {track.album}
                </p>
              </div>

              {/* Action Buttons: Like Heart (Spotify green / rose), Queue, Save to Playlist, Cache Sync, Official Web */}
              <div className="flex items-center justify-center sm:justify-start gap-2 pt-1 flex-wrap">
                
                {/* 1. Like Heart Button */}
                <button
                  id="now-playing-like-btn"
                  onClick={handleLikeClick}
                  className={`p-2 rounded-full border transition-all active:scale-95 ${
                    track.isFavorite
                      ? 'bg-[#1DB954]/20 border-[#1DB954]/40 text-[#1DB954]'
                      : 'bg-white/5 hover:bg-white/15 border-white/10 text-white/60 hover:text-white'
                  }`}
                  title={track.isFavorite ? 'Liked (In Your Library)' : 'Save to Your Liked Songs'}
                >
                  <Heart className={`w-4 h-4 ${track.isFavorite ? 'fill-[#1DB954] text-[#1DB954]' : ''}`} />
                </button>

                {/* 2. Add to Queue */}
                <button
                  id="now-playing-add-queue-btn"
                  onClick={handleQueueClick}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white/80 hover:text-white transition-all active:scale-95"
                  title="Add to Play Queue"
                >
                  <ListPlus className="w-3.5 h-3.5 text-blue-400" />
                  <span>Queue</span>
                </button>

                {/* 3. Save to Playlist */}
                <button
                  id="now-playing-save-playlist-btn"
                  onClick={() => setShowSaveModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white/80 hover:text-white transition-all active:scale-95"
                  title="Save to Playlist"
                >
                  <BookmarkPlus className="w-3.5 h-3.5 text-purple-400" />
                  <span>Save</span>
                </button>

                {/* 4. Download / Cache */}
                <button
                  id="now-playing-download-btn"
                  onClick={handleDownloadClick}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all active:scale-95 ${
                    track.isDownloaded
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-white/5 hover:bg-white/15 border-white/10 text-white/80 hover:text-white'
                  }`}
                  title={track.isDownloaded ? 'Downloaded to IndexedDB' : 'Download for Offline Playback'}
                >
                  {track.isDownloaded ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <DownloadCloud className="w-3.5 h-3.5 text-cyan-400" />
                  )}
                  <span>{track.isDownloaded ? 'Cached' : 'Offline'}</span>
                </button>

                {/* 5. Official Web Link Button */}
                <button
                  onClick={() => openOfficialWebsite(track.primaryPlatform)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white/70 hover:text-white transition-all"
                  title={`Open official web data for this song on ${platformConfig.name}`}
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Web Data</span>
                </button>

              </div>
            </div>

          </div>

          {/* Center/Bottom Playback Area: Spotify Scrubber, Transport Controls, Volume Strip */}
          <div className="space-y-3 pt-3 border-t border-white/5">
            
            {/* Spotify Scrubber Bar */}
            <div className="space-y-1">
              <div 
                className="w-full h-2 bg-white/15 hover:bg-white/25 rounded-full cursor-pointer relative overflow-hidden group transition-all"
                onMouseEnter={() => setIsHoveringSeek(true)}
                onMouseLeave={() => {
                  setIsHoveringSeek(false);
                  setHoverSeekTime(null);
                }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const ratio = Math.max(0, Math.min(1, clickX / rect.width));
                  setHoverSeekTime(ratio * duration);
                }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const ratio = Math.max(0, Math.min(1, clickX / rect.width));
                  onSeek(ratio * duration);
                }}
              >
                <div
                  className="h-full bg-white group-hover:bg-[#1DB954] rounded-full transition-colors relative"
                  style={{ width: `${progressPercent}%` }}
                >
                  {/* Spotify scrub handle dot */}
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white opacity-0 group-hover:opacity-100 shadow-md transition-opacity" />
                </div>
              </div>

              {/* Time Indicators */}
              <div className="flex justify-between text-[10px] font-mono text-white/50">
                <span>{formatTime(currentTime)}</span>
                {isHoveringSeek && hoverSeekTime !== null && (
                  <span className="text-[#1DB954] font-bold">Seek: {formatTime(hoverSeekTime)}</span>
                )}
                <span>-{formatTime(Math.max(0, duration - currentTime))}</span>
              </div>
            </div>

            {/* Spotify Primary Transport Controls */}
            <div className="flex items-center justify-center gap-6 sm:gap-8">
              
              {/* Shuffle with Spotify active dot */}
              <button
                onClick={onToggleShuffle}
                className={`relative p-2 transition-colors ${
                  isShuffle ? 'text-[#1DB954]' : 'text-white/50 hover:text-white'
                }`}
                title="Shuffle"
              >
                <Shuffle className="w-4 h-4 sm:w-5 sm:h-5" />
                {isShuffle && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#1DB954]" />}
              </button>

              {/* Previous */}
              <button
                onClick={onPrev}
                className="p-2 text-white/70 hover:text-white transition-all hover:scale-110 active:scale-95"
                title="Previous (Cmd/Ctrl + Left)"
              >
                <SkipBack className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
              </button>

              {/* Spotify Iconic Circular Play/Pause Button */}
              <button
                id="now-playing-master-play-pause-btn"
                onClick={onPlayPause}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white hover:bg-white/90 text-black flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_25px_rgba(29,185,84,0.5)]"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                ) : (
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" />
                )}
              </button>

              {/* Next */}
              <button
                onClick={onNext}
                className="p-2 text-white/70 hover:text-white transition-all hover:scale-110 active:scale-95"
                title="Next (Cmd/Ctrl + Right)"
              >
                <SkipForward className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
              </button>

              {/* Repeat with Spotify active dot */}
              <button
                onClick={onToggleRepeat}
                className={`relative p-2 transition-colors ${
                  isRepeat ? 'text-[#1DB954]' : 'text-white/50 hover:text-white'
                }`}
                title="Repeat"
              >
                <Repeat className="w-4 h-4 sm:w-5 sm:h-5" />
                {isRepeat && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#1DB954]" />}
              </button>

            </div>

            {/* Bottom Utility Strip: Volume Slider & DSP Engine Pill */}
            <div className="flex items-center justify-between gap-4 pt-1">
              
              {/* Volume Slider */}
              <div className="flex items-center gap-2 min-w-[130px] max-w-[180px]">
                <button onClick={onToggleMute} className="text-white/50 hover:text-white transition-colors">
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-[#1DB954] h-1.5 bg-white/10 rounded-lg cursor-pointer"
                />
                <span className="text-[9px] font-mono text-white/40 w-6 text-right">
                  {isMuted ? '0%' : `${Math.round(volume * 100)}%`}
                </span>
              </div>

              {/* DSP & Quality Status Chips */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onUpdateLooselySettings({ enabled: !looselySettings.enabled })}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all flex items-center gap-1 border ${
                    looselySettings.enabled
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.3)]'
                      : 'bg-white/5 text-white/40 border-white/10'
                  }`}
                  title="Toggle Loosely 32-bit Float DSP Engine"
                >
                  <Zap className="w-3 h-3" />
                  <span>DSP: {looselySettings.enabled ? 'ON' : 'BYPASS'}</span>
                </button>
              </div>

            </div>

          </div>

        </section>

        {/* RIGHT STAGE (5 cols on Desktop): Spotify Desktop Style Side Panel with Separate Page Launch Buttons */}
        <section className="lg:col-span-5 flex flex-col h-full min-h-0 bg-[#181818]/90 border border-white/10 rounded-2xl p-4 backdrop-blur-2xl shadow-2xl overflow-hidden space-y-3">
          
          {/* Spotify Panel Header Tabs */}
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5 shrink-0">
            
            {/* Segmented Nav Tabs */}
            <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white/5 border border-white/5 overflow-x-auto max-w-full">
              
              <button
                onClick={() => setActiveSideTab('artist')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  activeSideTab === 'artist'
                    ? 'bg-white text-black shadow-md'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                About Artist
              </button>

              <button
                onClick={() => setActiveSideTab('loosely')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  activeSideTab === 'loosely'
                    ? 'bg-[#1DB954] text-black shadow-md'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <Sliders className="w-3 h-3" />
                <span>Loosely™</span>
              </button>

              <button
                onClick={() => setActiveSideTab('lyrics')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  activeSideTab === 'lyrics'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <FileText className="w-3 h-3" />
                <span>Lyrics</span>
              </button>

              <button
                onClick={() => setActiveSideTab('queue')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  activeSideTab === 'queue'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <ListMusic className="w-3 h-3" />
                <span>Queue</span>
              </button>

            </div>

            {/* Direct Separate Page Launch Buttons for Active Feature */}
            <div className="flex items-center gap-1">
              {activeSideTab === 'loosely' && onOpenLooselyStudio && (
                <button
                  onClick={onOpenLooselyStudio}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold transition-all border border-white/10"
                  title="Open Loosely Acoustic Studio on a separate dedicated page"
                >
                  <Maximize2 className="w-3 h-3 text-[#1DB954]" />
                  <span className="hidden sm:inline">Studio Page</span>
                </button>
              )}

              {activeSideTab === 'lyrics' && onOpenLyrics && (
                <button
                  onClick={onOpenLyrics}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold transition-all border border-white/10"
                  title="Open Karaoke Lyrics in full drawer/sheet"
                >
                  <Maximize2 className="w-3 h-3 text-cyan-400" />
                  <span className="hidden sm:inline">Full Sheet</span>
                </button>
              )}

              {activeSideTab === 'queue' && onOpenQueue && (
                <button
                  onClick={onOpenQueue}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold transition-all border border-white/10"
                  title="Open Play Queue on dedicated drawer"
                >
                  <Maximize2 className="w-3 h-3 text-purple-400" />
                  <span className="hidden sm:inline">Full Queue</span>
                </button>
              )}
            </div>

          </div>

          {/* TAB 1: SPOTIFY ABOUT THE ARTIST & TECH CREDITS */}
          {activeSideTab === 'artist' && (
            <div className="flex-1 flex flex-col justify-between overflow-y-auto space-y-3 pr-1 scrollbar-thin text-xs">
              
              {/* Artist Card with Cover Image */}
              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/40 p-4 space-y-2">
                <div className="flex items-center gap-3">
                  <img
                    src={track.coverUrl}
                    alt={track.artist}
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-[#1DB954]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-white text-sm truncate">{track.artist}</h3>
                      <span className="px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 text-[9px] font-mono border border-blue-500/30">
                        VERIFIED
                      </span>
                    </div>
                    <p className="text-[11px] text-white/50">2,841,209 monthly listeners</p>
                    <button
                      onClick={() => openOfficialWebsite('spotify')}
                      className="text-[10px] text-[#1DB954] hover:underline font-semibold flex items-center gap-1 pt-0.5"
                    >
                      <span>View Artist on Spotify</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>

                <p className="text-white/70 text-[11px] leading-relaxed line-clamp-3">
                  {track.artist} blends {track.genre.toLowerCase()} harmonies with modern universal master acoustics. Streamed worldwide across all interconnected audio hubs.
                </p>
              </div>

              {/* Master Audio Technical Specifications */}
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/50 flex justify-between items-center">
                  <span>Audio Stream Architecture</span>
                  <span className="text-[#1DB954] font-mono">UNIVERSAL HIFI</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded-lg bg-black/30 border border-white/5">
                    <div className="text-white/40 text-[9px]">SOURCE CODEC</div>
                    <div className="text-white font-bold">{track.availablePlatforms[0]?.format || 'FLAC 24-bit'}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/30 border border-white/5">
                    <div className="text-white/40 text-[9px]">TEMPO & KEY</div>
                    <div className="text-white font-bold">{track.bpm} BPM • {track.key}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/30 border border-white/5">
                    <div className="text-white/40 text-[9px]">DSP RECONSTITUTION</div>
                    <div className="text-purple-300 font-bold">{looselySettings.enabled ? 'Loosely 32-bit' : 'Direct Pass'}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/30 border border-white/5">
                    <div className="text-white/40 text-[9px]">OFFLINE CACHE</div>
                    <div className="text-emerald-300 font-bold">{track.isDownloaded ? `${track.downloadSizeMb} MB Sync` : 'Cloud Only'}</div>
                  </div>
                </div>
              </div>

              {/* Separate Page Fast Navigation Hub */}
              <div className="p-2.5 rounded-xl bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-white/10 space-y-1.5">
                <div className="text-[10px] font-bold text-white/60 uppercase tracking-wider">Separate Feature Pages</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {onOpenLooselyStudio && (
                    <button
                      onClick={onOpenLooselyStudio}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[10px] font-bold text-center text-purple-300 border border-purple-500/20 transition-all truncate"
                    >
                      🎛️ DSP Studio
                    </button>
                  )}
                  {onOpenLibrary && (
                    <button
                      onClick={onOpenLibrary}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[10px] font-bold text-center text-blue-300 border border-blue-500/20 transition-all truncate"
                    >
                      📚 Library
                    </button>
                  )}
                  {onOpenLyrics && (
                    <button
                      onClick={onOpenLyrics}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[10px] font-bold text-center text-cyan-300 border border-cyan-500/20 transition-all truncate"
                    >
                      🎤 Karaoke
                    </button>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: LOOSELY™ HD DSP QUICK CONTROLS */}
          {activeSideTab === 'loosely' && (
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
              
              {/* Presets */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-white/50 uppercase tracking-wider flex justify-between">
                  <span>Acoustic Profile</span>
                  <span className="text-purple-400 font-mono">Neural 96kHz</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'studio_master', label: 'Studio Master' },
                    { id: 'spatial_3d', label: 'Spatial 3D' },
                    { id: 'acoustic_warmth', label: 'Tube Warmth' },
                    { id: 'club_bass', label: 'Club Bass' },
                    { id: 'vocal_clarity', label: 'Vocal Clarity' },
                    { id: 'custom', label: 'Custom EQ' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => onUpdateLooselySettings({ preset: p.id as any })}
                      className={`p-1.5 rounded-lg border text-center text-[10px] font-bold transition-all truncate ${
                        looselySettings.preset === p.id
                          ? 'bg-[#1DB954]/20 border-[#1DB954]/60 text-white shadow-md'
                          : 'bg-white/5 border-white/5 text-white/60 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Spectrum Visualizer */}
              <div className="p-2.5 rounded-xl bg-black/50 border border-white/5 space-y-1">
                <div className="flex justify-between text-[9px] font-mono text-white/40">
                  <span className="flex items-center gap-1">
                    <Activity className="w-3 h-3 text-cyan-400" />
                    <span>Real-time Harmonic Spectrum</span>
                  </span>
                  <span className="text-cyan-300">32-bit Float</span>
                </div>
                <AudioVisualizer isPlaying={isPlaying} color="#1DB954" mode="bars" height={32} />
              </div>

              {/* Sliders: Spatial 3D & Harmonic Exciter */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-xl bg-white/5 border border-white/5 space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-white/70">
                    <span>Spatial Width</span>
                    <span className="font-mono text-blue-300">{looselySettings.spatialWidth}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="200"
                    value={looselySettings.spatialWidth}
                    onChange={(e) => onUpdateLooselySettings({ spatialWidth: parseInt(e.target.value) })}
                    className="w-full accent-blue-500 h-1 bg-white/10 rounded-lg cursor-pointer"
                  />
                </div>

                <div className="p-2 rounded-xl bg-white/5 border border-white/5 space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-white/70">
                    <span>Harmonic Exciter</span>
                    <span className="font-mono text-cyan-300">{looselySettings.harmonicExciterLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={looselySettings.harmonicExciterLevel}
                    onChange={(e) => onUpdateLooselySettings({ harmonicExciterLevel: parseInt(e.target.value) })}
                    className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Open Studio Page Dedicated Launcher Button */}
              {onOpenLooselyStudio && (
                <button
                  onClick={onOpenLooselyStudio}
                  className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg transition-all"
                >
                  <Sliders className="w-4 h-4" />
                  <span>Open Full Loosely™ Acoustic Studio</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </button>
              )}

            </div>
          )}

          {/* TAB 3: KARAOKE LYRICS PREVIEW */}
          {activeSideTab === 'lyrics' && (
            <div className="flex-1 flex flex-col justify-between overflow-y-auto pr-1 scrollbar-thin">
              <div className="space-y-3 py-1">
                {track.lyrics && track.lyrics.length > 0 ? (
                  track.lyrics.map((line, idx) => {
                    const isCurrent = currentTime >= line.time && (!track.lyrics![idx + 1] || currentTime < track.lyrics![idx + 1].time);
                    return (
                      <p
                        key={idx}
                        onClick={() => onSeek(line.time)}
                        className={`text-sm cursor-pointer transition-all leading-snug ${
                          isCurrent
                            ? 'text-[#1DB954] font-extrabold text-base scale-[1.02] pl-2.5 border-l-2 border-[#1DB954] drop-shadow-[0_0_10px_rgba(29,185,84,0.5)]'
                            : 'text-white/40 hover:text-white/80'
                        }`}
                      >
                        {line.text}
                      </p>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center h-32 text-white/40 text-xs space-y-1">
                    <FileText className="w-6 h-6 opacity-30" />
                    <span>No synchronized lyrics available for this track.</span>
                  </div>
                )}
              </div>

              {onOpenLyrics && (
                <button
                  onClick={onOpenLyrics}
                  className="mt-2 w-full flex items-center justify-center gap-2 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/10 transition-all shrink-0"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                  <span>Open Full Lyrics Drawer</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </button>
              )}
            </div>
          )}

          {/* TAB 4: UPCOMING PLAY QUEUE */}
          {activeSideTab === 'queue' && (
            <div className="flex-1 flex flex-col justify-between overflow-y-auto pr-1 scrollbar-thin">
              <div className="space-y-1.5 py-1">
                {queue.slice(0, 8).map((qTrack, idx) => {
                  const isCurrent = track.id === qTrack.id;
                  return (
                    <div
                      key={`${qTrack.id}-${idx}`}
                      onClick={() => onPlayQueueTrack(qTrack)}
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-all ${
                        isCurrent
                          ? 'bg-[#1DB954]/20 border border-[#1DB954]/40 text-white shadow-sm'
                          : 'hover:bg-white/5 text-white/80'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[9px] font-mono text-white/40 w-3">{idx + 1}</span>
                        <img src={qTrack.coverUrl} alt={qTrack.title} className="w-7 h-7 rounded-lg object-cover" referrerPolicy="no-referrer" />
                        <div className="min-w-0">
                          <div className={`text-xs truncate ${isCurrent ? 'font-bold text-[#1DB954]' : 'text-white'}`}>{qTrack.title}</div>
                          <div className="text-[9px] text-white/40 truncate">{qTrack.artist}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <OfficialPlatformIcon platform={qTrack.primaryPlatform} className="w-3 h-3 opacity-70" />
                        <span className="text-[9px] font-mono text-white/40">{formatTime(qTrack.duration)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {onOpenQueue && (
                <button
                  onClick={onOpenQueue}
                  className="mt-2 w-full flex items-center justify-center gap-2 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/10 transition-all shrink-0"
                >
                  <ListMusic className="w-3.5 h-3.5 text-purple-400" />
                  <span>Open Full Queue Manager ({queue.length})</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </button>
              )}
            </div>
          )}

        </section>

      </main>

      {/* MODAL: Save to Play Music / Add to Playlist */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none animate-fade-in">
          <div className="relative w-full max-w-md bg-zinc-950/95 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4 backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <BookmarkPlus className="w-4 h-4 text-purple-400" />
                <h3 className="font-bold text-white text-sm">Save to Play Music Library</h3>
              </div>
              <button
                onClick={() => setShowSaveModal(false)}
                className="p-1 rounded-full text-white/40 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-white/60">
              Save <strong className="text-white">"{track.title}"</strong> to your multi-platform playlists:
            </p>

            {/* Existing Playlists list */}
            <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
              {playlists.map((pl) => (
                <button
                  key={pl.id}
                  onClick={() => {
                    onSaveToPlaylist(track, pl.id);
                    setShowSaveModal(false);
                    showNotification(`Saved "${track.title}" to "${pl.title}"`);
                    confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 text-xs text-left transition-all group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img src={pl.coverUrl} alt={pl.title} className="w-7 h-7 rounded-lg object-cover" referrerPolicy="no-referrer" />
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{pl.title}</div>
                      <div className="text-[9px] text-white/40">{pl.tracks.length} tracks</div>
                    </div>
                  </div>
                  <Plus className="w-3.5 h-3.5 text-white/40 group-hover:text-blue-400 transition-colors" />
                </button>
              ))}
            </div>

            {/* Create New Playlist Option */}
            <div className="pt-2 border-t border-white/10 space-y-2">
              <label className="text-[10px] font-bold text-white/60 uppercase tracking-wider">Create New Playlist</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. My HiFi Favorites..."
                  value={newPlaylistTitle}
                  onChange={(e) => setNewPlaylistTitle(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#1DB954]"
                />
                <button
                  onClick={() => {
                    if (!newPlaylistTitle.trim()) return;
                    onCreatePlaylistAndAdd(track, newPlaylistTitle.trim());
                    setNewPlaylistTitle('');
                    setShowSaveModal(false);
                    showNotification(`Created playlist "${newPlaylistTitle}" and added song!`);
                    confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
                  }}
                  disabled={!newPlaylistTitle.trim()}
                  className="px-3.5 py-1.5 rounded-xl bg-[#1DB954] hover:bg-[#1ed760] disabled:opacity-40 text-black text-xs font-bold transition-all shadow-md"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
