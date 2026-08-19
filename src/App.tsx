import React, { useState, useEffect, useRef } from 'react';
import { 
  ActiveTab, 
  LooselyAudioSettings, 
  Playlist, 
  StreamingPlatform, 
  Track, 
  UserProfile 
} from './types';
import { 
  DEFAULT_LOOSELY_SETTINGS, 
  INITIAL_PLAYLISTS, 
  INITIAL_TRACKS, 
  INITIAL_USER_PROFILE, 
  PLATFORM_CONFIGS 
} from './data/mockCatalog';
import { audioEngine } from './services/audioEngine';
import { 
  clearAllOfflineTracks, 
  getOfflineStorageStats, 
  getOfflineTracks, 
  getOfflineTrackBlob,
  removeTrackFromOffline, 
  saveTrackToOffline 
} from './services/offlineStorage';

// Components
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { PlayerBar } from './components/PlayerBar';
import { FullScreenPlayer } from './components/FullScreenPlayer';
import { LooselyStudio } from './components/LooselyStudio';
import { OfflineManager } from './components/OfflineManager';
import { PlatformHub } from './components/PlatformHub';
import { PlaylistView } from './components/PlaylistView';
import { TrackRow } from './components/TrackRow';
import { NowPlayingView } from './components/NowPlayingView';
import { AccountModal } from './components/AccountModal';
import { ImportAudioModal } from './components/ImportAudioModal';
import { AudioVisualizer } from './components/AudioVisualizer';

// Icons
import { 
  Play, 
  Pause, 
  Sparkles, 
  DownloadCloud, 
  CheckCircle2, 
  Radio, 
  Disc, 
  Music2, 
  Flame, 
  Layers, 
  Compass, 
  Search, 
  Library, 
  Sliders, 
  TrendingUp, 
  WifiOff, 
  Share2, 
  PlusCircle, 
  FileText, 
  X, 
  Volume2, 
  ListMusic 
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  // Navigation & Filtering State
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [previousTab, setPreviousTab] = useState<ActiveTab>('home');
  const [selectedPlatform, setSelectedPlatform] = useState<StreamingPlatform | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [isScrolledToTop, setIsScrolledToTop] = useState<boolean>(true);

  const handleMainScroll = (e: React.UIEvent<HTMLElement>) => {
    setIsScrolledToTop(e.currentTarget.scrollTop <= 15);
  };

  const navigateToTab = (tab: ActiveTab) => {
    if (activeTab !== 'now-playing' && tab === 'now-playing') {
      setPreviousTab(activeTab);
    }
    setActiveTab(tab);
  };

  // Catalog & Offline State
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [playlists, setPlaylists] = useState<Playlist[]>(INITIAL_PLAYLISTS);
  const [offlineTracks, setOfflineTracks] = useState<Track[]>([]);
  const [offlineStorageStats, setOfflineStorageStats] = useState({ totalMb: 0, count: 0, totalBytes: 0 });
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [offlineOnlyMode, setOfflineOnlyMode] = useState(false);

  // Audio Playback State
  const [currentTrack, setCurrentTrack] = useState<Track | null>(INITIAL_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(INITIAL_TRACKS[0].duration);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [queue, setQueue] = useState<Track[]>(INITIAL_TRACKS);
  const [queueIndex, setQueueIndex] = useState(0);
  const [activePlaylistContext, setActivePlaylistContext] = useState<Playlist | null>(null);

  // Loosely™ DSP Audio Settings
  const [looselySettings, setLooselySettings] = useState<LooselyAudioSettings>(DEFAULT_LOOSELY_SETTINGS);

  // Modals & Panels
  const [isFullScreenPlayer, setIsFullScreenPlayer] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [showLyricsDrawer, setShowLyricsDrawer] = useState(false);
  const [showQueueDrawer, setShowQueueDrawer] = useState(false);
  const [isSyncingPlatforms, setIsSyncingPlatforms] = useState(false);
  const [isDownloadingAllOffline, setIsDownloadingAllOffline] = useState(false);

  // Initial Boot: Load IndexedDB offline tracks & connect audio callbacks
  useEffect(() => {
    async function loadOfflineStorage() {
      try {
        const storedTracks = await getOfflineTracks();
        const stats = await getOfflineStorageStats();
        setOfflineTracks(storedTracks);
        setOfflineStorageStats(stats);

        // Update main catalog tracks with offline status
        if (storedTracks.length > 0) {
          const storedIds = new Set(storedTracks.map(t => t.id));
          setTracks(prev => prev.map(t => storedIds.has(t.id) ? { ...t, isDownloaded: true } : t));
        }
      } catch (err) {
        console.warn('IndexedDB initial load note:', err);
      }
    }

    loadOfflineStorage();

    // Audio Engine callbacks
    audioEngine.setCallbacks(
      (time, dur) => {
        setCurrentTime(time);
        setDuration(dur || 200);
      },
      () => {
        // Track ended
        handleNextTrack();
      }
    );

    audioEngine.applyLooselySettings(DEFAULT_LOOSELY_SETTINGS);
  }, []);

  // Update Loosely DSP on setting changes
  useEffect(() => {
    audioEngine.applyLooselySettings(looselySettings);
  }, [looselySettings]);

  // Handle Play/Pause
  const handlePlayPause = async () => {
    if (!currentTrack) {
      if (tracks.length > 0) {
        handlePlayTrack(tracks[0]);
      }
      return;
    }

    if (isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      audioEngine.resume();
      setIsPlaying(true);
    }
  };

  // Play a specific track
  const handlePlayTrack = async (track: Track) => {
    // Check if Loosely Smart Best Quality Resolver should pick FLAC
    let trackToPlay = { ...track };
    if (looselySettings.smartBestPlatformSelect && !track.audioBlobUrl) {
      const flacSource = track.availablePlatforms.find(p => p.format === 'FLAC' || p.isMasterQuality);
      if (flacSource) {
        trackToPlay.primaryPlatform = flacSource.platform;
      }
    }

    // Check if offline audio exists in IndexedDB
    try {
      const offlineBlob = await getOfflineTrackBlob(track.id);
      if (offlineBlob) {
        const blobUrl = URL.createObjectURL(offlineBlob);
        trackToPlay.audioBlobUrl = blobUrl;
      }
    } catch {
      // Procedural fallback
    }

    setCurrentTrack(trackToPlay);
    setIsPlaying(true);
    setCurrentTime(0);
    setDuration(trackToPlay.duration);

    // Update queue index if present
    const idx = queue.findIndex(t => t.id === trackToPlay.id);
    if (idx !== -1) {
      setQueueIndex(idx);
    }

    await audioEngine.playTrack(trackToPlay, 0);
  };

  const handleNextTrack = () => {
    if (queue.length === 0) return;
    let nextIdx: number;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else {
      nextIdx = (queueIndex + 1) % queue.length;
    }
    setQueueIndex(nextIdx);
    handlePlayTrack(queue[nextIdx]);
  };

  const handlePrevTrack = () => {
    if (queue.length === 0) return;
    const prevIdx = (queueIndex - 1 + queue.length) % queue.length;
    setQueueIndex(prevIdx);
    handlePlayTrack(queue[prevIdx]);
  };

  const handleSeek = (seconds: number) => {
    setCurrentTime(seconds);
    audioEngine.seek(seconds);
  };

  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    setIsMuted(false);
    audioEngine.setVolume(vol);
  };

  const handleToggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      audioEngine.setVolume(volume);
    } else {
      setIsMuted(true);
      audioEngine.setVolume(0);
    }
  };

  // Switch source streaming provider for track (e.g. Spotify -> Deezer FLAC)
  const handleSwitchPlatform = (track: Track, platform: StreamingPlatform) => {
    const updated = { ...track, primaryPlatform: platform };
    setTracks(prev => prev.map(t => t.id === track.id ? updated : t));
    if (currentTrack?.id === track.id) {
      setCurrentTrack(updated);
      if (isPlaying) {
        audioEngine.playTrack(updated, currentTime);
      }
    }
  };

  // Download track for offline playback (Generates true playable audio blob and stores to IndexedDB)
  const handleDownloadTrack = async (track: Track) => {
    try {
      const audioBlob = await audioEngine.generateOfflineAudioBlob(track);
      await saveTrackToOffline(track, audioBlob);

      const storedTracks = await getOfflineTracks();
      const stats = await getOfflineStorageStats();
      setOfflineTracks(storedTracks);
      setOfflineStorageStats(stats);

      setTracks(prev => prev.map(t => t.id === track.id ? { ...t, isDownloaded: true } : t));
      if (currentTrack?.id === track.id) {
        setCurrentTrack(prev => prev ? { ...prev, isDownloaded: true } : null);
      }

      confetti({
        particleCount: 50,
        spread: 50,
        origin: { y: 0.8 },
      });
    } catch (err) {
      console.error('Error downloading track offline:', err);
    }
  };

  const handleRemoveDownload = async (trackId: string) => {
    try {
      await removeTrackFromOffline(trackId);
      const storedTracks = await getOfflineTracks();
      const stats = await getOfflineStorageStats();
      setOfflineTracks(storedTracks);
      setOfflineStorageStats(stats);

      setTracks(prev => prev.map(t => t.id === trackId ? { ...t, isDownloaded: false } : t));
      if (currentTrack?.id === trackId) {
        setCurrentTrack(prev => prev ? { ...prev, isDownloaded: false } : null);
      }
    } catch (err) {
      console.error('Error removing download:', err);
    }
  };

  const handleDownloadAllOffline = async () => {
    setIsDownloadingAllOffline(true);
    for (const track of tracks) {
      if (!track.isDownloaded) {
        try {
          const blob = await audioEngine.generateOfflineAudioBlob(track);
          await saveTrackToOffline(track, blob);
        } catch (e) {
          console.warn('Batch download item error:', e);
        }
      }
    }

    const storedTracks = await getOfflineTracks();
    const stats = await getOfflineStorageStats();
    setOfflineTracks(storedTracks);
    setOfflineStorageStats(stats);
    setTracks(prev => prev.map(t => ({ ...t, isDownloaded: true })));
    setIsDownloadingAllOffline(false);

    confetti({
      particleCount: 100,
      spread: 90,
      origin: { y: 0.5 },
    });
  };

  const handleClearAllOffline = async () => {
    await clearAllOfflineTracks();
    setOfflineTracks([]);
    setOfflineStorageStats({ totalMb: 0, count: 0, totalBytes: 0 });
    setTracks(prev => prev.map(t => ({ ...t, isDownloaded: false })));
    if (currentTrack) {
      setCurrentTrack(prev => prev ? { ...prev, isDownloaded: false } : null);
    }
  };

  const handleToggleFavorite = (trackId: string) => {
    setTracks(prev => prev.map(t => t.id === trackId ? { ...t, isFavorite: !t.isFavorite } : t));
  };

  // Sync all streaming services via Google Account
  const handleSyncAllPlatforms = async () => {
    setIsSyncingPlatforms(true);
    await new Promise(resolve => setTimeout(resolve, 1200));
    setUserProfile(prev => ({
      ...prev,
      connectedPlatforms: {
        ...prev.connectedPlatforms,
        spotify: { ...prev.connectedPlatforms.spotify, lastSynced: 'Just now' },
        deezer: { ...prev.connectedPlatforms.deezer, lastSynced: 'Just now' },
        itunes: { ...prev.connectedPlatforms.itunes, lastSynced: 'Just now' },
        audiomack: { ...prev.connectedPlatforms.audiomack, lastSynced: 'Just now' },
        tidal: { ...prev.connectedPlatforms.tidal, lastSynced: 'Just now' },
      }
    }));
    setIsSyncingPlatforms(false);
  };

  // Play an entire playlist
  const handlePlayPlaylist = (playlist: Playlist, shuffle = false) => {
    if (playlist.tracks.length === 0) return;
    setActivePlaylistContext(playlist);
    setQueue(playlist.tracks);
    setIsShuffle(shuffle);
    const startIdx = shuffle ? Math.floor(Math.random() * playlist.tracks.length) : 0;
    setQueueIndex(startIdx);
    handlePlayTrack(playlist.tracks[startIdx]);
  };

  // Add track to queue
  const handleAddToQueue = (track: Track) => {
    setQueue(prev => [...prev, track]);
  };

  // Save track to playlist
  const handleSaveToPlaylist = (track: Track, playlistId: string) => {
    setPlaylists(prev => prev.map(pl => {
      if (pl.id === playlistId) {
        if (pl.tracks.some(t => t.id === track.id)) return pl;
        return {
          ...pl,
          tracks: [...pl.tracks, track],
          sourcePlatforms: Array.from(new Set([...pl.sourcePlatforms, track.primaryPlatform]))
        };
      }
      return pl;
    }));
  };

  // Create playlist and add track
  const handleCreatePlaylistAndAdd = (track: Track, playlistName: string) => {
    const newPl: Playlist = {
      id: `pl-${Date.now()}`,
      title: playlistName,
      description: 'Curated universal multi-platform playlist.',
      coverUrl: track.coverUrl,
      tracks: [track],
      sourcePlatforms: [track.primaryPlatform],
      createdBy: userProfile.name,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setPlaylists(prev => [newPl, ...prev]);
  };

  // Filtering catalogue tracks
  const displayedTracks = tracks.filter((t) => {
    if (offlineOnlyMode && !t.isDownloaded) return false;
    if (selectedPlatform !== 'all' && t.primaryPlatform !== selectedPlatform) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchArtist = t.artist.toLowerCase().includes(q);
      const matchAlbum = t.album.toLowerCase().includes(q);
      const matchGenre = t.genre.toLowerCase().includes(q);
      const matchLyrics = t.lyrics?.some(l => l.text.toLowerCase().includes(q));
      return matchTitle || matchArtist || matchAlbum || matchGenre || matchLyrics;
    }
    return true;
  });

  return (
    <div className="flex flex-col h-screen w-screen bg-[#07080c] text-zinc-100 font-sans overflow-hidden select-none">
      {/* Top Navbar with Scroll-aware OmniCode Logo & All Top Functions */}
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (q && activeTab !== 'search' && activeTab !== 'home') {
            navigateToTab('search');
          }
        }}
        selectedPlatform={selectedPlatform}
        onSelectPlatform={(p) => setSelectedPlatform(p)}
        offlineOnlyMode={offlineOnlyMode}
        onToggleOfflineMode={() => setOfflineOnlyMode(!offlineOnlyMode)}
        looselySettings={looselySettings}
        onToggleLoosely={() => setLooselySettings(prev => ({ ...prev, enabled: !prev.enabled }))}
        onOpenLooselyStudio={() => navigateToTab('loosely')}
        onOpenAccountModal={() => setIsAccountModalOpen(true)}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        userProfile={userProfile}
        onUpdateProfile={(updated) => setUserProfile(prev => ({ ...prev, ...updated }))}
        storageMbUsed={offlineStorageStats.totalMb}
        isScrolledToTop={isScrolledToTop}
        activeTab={activeTab}
        onTabChange={(tab) => {
          navigateToTab(tab);
          setSelectedPlaylist(null);
        }}
      />

      {/* Main Body with Full-Width Downward Scrollable Container */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Dynamic Center Stage Views: Scrollable Downwards Only */}
        <main 
          onScroll={handleMainScroll}
          className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 bg-gradient-to-b from-[#0c0d14] to-[#07080c] scrollbar-thin"
        >
          {/* OFFLINE ONLY BANNER WARNING */}
          {offlineOnlyMode && (
            <div className="bg-amber-500/10 border-b border-amber-500/30 px-6 py-2 flex items-center justify-between text-xs text-amber-300">
              <div className="flex items-center gap-2">
                <WifiOff className="w-4 h-4 text-amber-400" />
                <span>Offline-Only Mode Active: Serving {offlineTracks.length} tracks cached in IndexedDB.</span>
              </div>
              <button
                onClick={() => setOfflineOnlyMode(false)}
                className="underline hover:text-white"
              >
                Disable
              </button>
            </div>
          )}

          {/* VIEW 1: HOME / DISCOVER RADAR */}
          {activeTab === 'home' && (
            <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-8">
              {/* Universal Spotlight Hero Banner */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900/80 via-indigo-900/60 to-cyan-900/80 border border-white/15 p-6 lg:p-10 shadow-2xl backdrop-blur-xl">
                <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 space-y-4 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold">
                      ONE GOOGLE ACCOUNT
                    </span>
                    <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-mono font-bold">
                      LOOSELY™ DSP POWERED
                    </span>
                  </div>

                  <h1 className="text-3xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
                    All Music Streaming in One Centralized Interface
                  </h1>

                  <p className="text-sm lg:text-base text-zinc-300 leading-relaxed">
                    Stream seamlessly from <strong>Spotify, Deezer HiFi, Apple Music, Audiomack, and Tidal</strong> without switching accounts. Download tracks into offline storage and enjoy patent-pending Loosely™ lossless harmonic restoration.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={() => handlePlayPlaylist(playlists[0], false)}
                      className="flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-zinc-100 text-black font-extrabold text-xs shadow-xl hover:scale-105 active:scale-95 transition-all"
                    >
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                      <span>Play Universal Multi-Platform Mix</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('loosely')}
                      className="flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-white font-bold text-xs border border-white/15 transition-all"
                    >
                      <Sparkles className="w-4 h-4 text-cyan-400" />
                      <span>Open Loosely™ Studio</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Multi-Platform Unified Playlists */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Disc className="w-4 h-4 text-purple-400" />
                    Cross-Platform Master Playlists
                  </h2>
                  <span className="text-xs text-zinc-400">Aggregated from all linked services</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {playlists.map((pl) => (
                    <div
                      key={pl.id}
                      onClick={() => {
                        setSelectedPlaylist(pl);
                        setActiveTab('playlist');
                      }}
                      className="group bg-zinc-900/60 hover:bg-zinc-800/80 p-4 rounded-2xl border border-white/10 transition-all cursor-pointer flex flex-col justify-between shadow-lg hover:shadow-2xl"
                    >
                      <div className="relative overflow-hidden rounded-xl aspect-square mb-3 bg-zinc-800">
                        <img
                          src={pl.coverUrl}
                          alt={pl.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlayPlaylist(pl, false);
                          }}
                          className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all"
                        >
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </button>
                      </div>

                      <div>
                        <h3 className="font-bold text-xs text-white truncate">{pl.title}</h3>
                        <p className="text-[11px] text-zinc-400 line-clamp-2 mt-1">{pl.description}</p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-3 text-[10px] text-zinc-500 font-mono">
                        <span>{pl.tracks.length} Tracks</span>
                        <div className="flex items-center gap-1">
                          {pl.sourcePlatforms.map(sp => (
                            <span key={sp} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: PLATFORM_CONFIGS[sp]?.color || '#8B5CF6' }} />
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Universal Trending Catalog Tracks */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    Trending Across Spotify, Deezer, Apple & Audiomack
                  </h2>
                  <span className="text-xs text-zinc-400">{displayedTracks.length} songs available</span>
                </div>

                <div className="space-y-1">
                  {displayedTracks.map((track, idx) => (
                    <TrackRow
                      key={track.id}
                      track={track}
                      index={idx}
                      isPlaying={isPlaying}
                      isCurrentTrack={currentTrack?.id === track.id}
                      onPlay={() => handlePlayTrack(track)}
                      onPause={handlePlayPause}
                      onDownload={handleDownloadTrack}
                      onRemoveDownload={handleRemoveDownload}
                      onToggleFavorite={handleToggleFavorite}
                      onSwitchPlatform={handleSwitchPlatform}
                      onOpenLooselyStudio={() => setActiveTab('loosely')}
                      onViewLyrics={() => {
                        setCurrentTrack(track);
                        setShowLyricsDrawer(true);
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: UNIVERSAL SEARCH */}
          {activeTab === 'search' && (
            <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-extrabold text-white">Universal Cross-Platform Search</h1>
                  <p className="text-xs text-zinc-400">
                    Search across Spotify (320k), Deezer (FLAC), Apple Music (ALAC), Audiomack (Drops), and Tidal (MAX).
                  </p>
                </div>
                <span className="text-xs font-mono text-purple-400">{displayedTracks.length} matches found</span>
              </div>

              <div className="space-y-1">
                {displayedTracks.length === 0 ? (
                  <div className="text-center py-20 text-zinc-500 text-xs">
                    No matching tracks found across connected streaming platforms for &quot;{searchQuery}&quot;.
                  </div>
                ) : (
                  displayedTracks.map((track, idx) => (
                    <TrackRow
                      key={track.id}
                      track={track}
                      index={idx}
                      isPlaying={isPlaying}
                      isCurrentTrack={currentTrack?.id === track.id}
                      onPlay={() => handlePlayTrack(track)}
                      onPause={handlePlayPause}
                      onDownload={handleDownloadTrack}
                      onRemoveDownload={handleRemoveDownload}
                      onToggleFavorite={handleToggleFavorite}
                      onSwitchPlatform={handleSwitchPlatform}
                      onOpenLooselyStudio={() => setActiveTab('loosely')}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {/* VIEW 3: ALL PLATFORMS LIBRARY */}
          {activeTab === 'library' && (
            <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-extrabold text-white">Master Combined Library</h1>
                  <p className="text-xs text-zinc-400">
                    All your tracks from 5 streaming providers united under your Google Account.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsImportModalOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all"
                  >
                    Import Local File
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                {displayedTracks.map((track, idx) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    index={idx}
                    isPlaying={isPlaying}
                    isCurrentTrack={currentTrack?.id === track.id}
                    onPlay={() => handlePlayTrack(track)}
                    onPause={handlePlayPause}
                    onDownload={handleDownloadTrack}
                    onRemoveDownload={handleRemoveDownload}
                    onToggleFavorite={handleToggleFavorite}
                    onSwitchPlatform={handleSwitchPlatform}
                    onOpenLooselyStudio={() => setActiveTab('loosely')}
                  />
                ))}
              </div>
            </div>
          )}

          {/* VIEW 4: OFFLINE VAULT MANAGER */}
          {activeTab === 'offline' && (
            <OfflineManager
              offlineTracks={offlineTracks}
              storageStats={offlineStorageStats}
              userProfile={userProfile}
              offlineOnlyMode={offlineOnlyMode}
              onToggleOfflineMode={() => setOfflineOnlyMode(!offlineOnlyMode)}
              onPlayTrack={handlePlayTrack}
              onRemoveTrack={handleRemoveDownload}
              onClearAll={handleClearAllOffline}
              onDownloadAll={handleDownloadAllOffline}
              onOpenImportModal={() => setIsImportModalOpen(true)}
              isDownloadingAll={isDownloadingAllOffline}
            />
          )}

          {/* VIEW 5: LOOSELY DSP ACOUSTIC STUDIO */}
          {activeTab === 'loosely' && (
            <LooselyStudio
              settings={looselySettings}
              onUpdateSettings={(newSettings) => setLooselySettings(prev => ({ ...prev, ...newSettings }))}
              onResetSettings={() => setLooselySettings(DEFAULT_LOOSELY_SETTINGS)}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
            />
          )}

          {/* VIEW 6: CONNECTED PLATFORMS HUB */}
          {activeTab === 'platforms' && (
            <PlatformHub
              userProfile={userProfile}
              onBack={() => setActiveTab('home')}
              onUpdatePlatformStatus={(platform, connected) => {
                setUserProfile(prev => ({
                  ...prev,
                  connectedPlatforms: {
                    ...prev.connectedPlatforms,
                    [platform]: {
                      ...prev.connectedPlatforms[platform],
                      connected,
                    }
                  }
                }));
              }}
              onSyncAllPlatforms={handleSyncAllPlatforms}
              isSyncing={isSyncingPlatforms}
            />
          )}

          {/* VIEW 7: PLAYLIST DETAIL VIEW */}
          {activeTab === 'playlist' && selectedPlaylist && (
            <PlaylistView
              playlist={selectedPlaylist}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              onPlayTrack={handlePlayTrack}
              onPauseTrack={handlePlayPause}
              onPlayAll={(pl, shuffle) => handlePlayPlaylist(pl, shuffle)}
              onDownloadTrack={handleDownloadTrack}
              onRemoveDownload={handleRemoveDownload}
              onDownloadAllInPlaylist={async (pl) => {
                for (const t of pl.tracks) {
                  await handleDownloadTrack(t);
                }
              }}
              onToggleFavorite={handleToggleFavorite}
              onSwitchPlatform={handleSwitchPlatform}
              onOpenLooselyStudio={() => setActiveTab('loosely')}
            />
          )}

          {/* VIEW 8: NOW PLAYING DEDICATED VIEW */}
          {activeTab === 'now-playing' && (
            <NowPlayingView
              track={currentTrack || tracks[0]}
              isPlaying={isPlaying}
              currentTime={currentTime}
              duration={duration}
              volume={volume}
              isMuted={isMuted}
              isShuffle={isShuffle}
              isRepeat={isRepeat}
              currentPlaylistName={activePlaylistContext?.title || selectedPlaylist?.title || 'Universal Master Library'}
              currentPlaylist={activePlaylistContext || selectedPlaylist}
              looselySettings={looselySettings}
              playlists={playlists}
              queue={queue}
              queueIndex={queueIndex}
              onPlayPause={handlePlayPause}
              onSeek={handleSeek}
              onNext={handleNextTrack}
              onPrev={handlePrevTrack}
              onToggleShuffle={() => setIsShuffle(!isShuffle)}
              onToggleRepeat={() => setIsRepeat(!isRepeat)}
              onVolumeChange={handleVolumeChange}
              onToggleMute={handleToggleMute}
              onUpdateLooselySettings={(settings) => setLooselySettings(prev => ({ ...prev, ...settings }))}
              onToggleFavorite={handleToggleFavorite}
              onDownloadTrack={handleDownloadTrack}
              onRemoveDownload={handleRemoveDownload}
              onSwitchPlatform={handleSwitchPlatform}
              onAddToQueue={handleAddToQueue}
              onSaveToPlaylist={handleSaveToPlaylist}
              onCreatePlaylistAndAdd={handleCreatePlaylistAndAdd}
              onPlayQueueTrack={handlePlayTrack}
              onBack={() => setActiveTab(previousTab || 'home')}
              onOpenPlaylist={(p) => {
                setSelectedPlaylist(p);
                navigateToTab('playlist');
              }}
              onOpenLooselyStudio={() => navigateToTab('loosely')}
              onOpenLyrics={() => setShowLyricsDrawer(true)}
              onOpenQueue={() => setShowQueueDrawer(true)}
              onOpenLibrary={() => navigateToTab('library')}
            />
          )}
        </main>

        {/* Right Drawer: Live Lyrics Sheet */}
        {showLyricsDrawer && currentTrack && (
          <aside className="w-80 bg-zinc-950/95 border-l border-white/10 p-6 flex flex-col justify-between overflow-hidden shrink-0 z-20 backdrop-blur-xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Live Karaoke Lyrics</span>
              </div>
              <button onClick={() => setShowLyricsDrawer(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 py-4 pr-2 scrollbar-thin">
              {currentTrack.lyrics?.map((line, idx) => {
                const isCurrent = currentTime >= line.time && (!currentTrack.lyrics![idx + 1] || currentTime < currentTrack.lyrics![idx + 1].time);
                return (
                  <p
                    key={idx}
                    onClick={() => handleSeek(line.time)}
                    className={`text-sm cursor-pointer transition-all ${
                      isCurrent
                        ? 'text-cyan-300 font-extrabold scale-[1.03] pl-2 border-l-2 border-cyan-400'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {line.text}
                  </p>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/10">
              <AudioVisualizer isPlaying={isPlaying} color="#A238FF" mode="wave" height={24} />
            </div>
          </aside>
        )}

        {/* Right Drawer: Play Queue */}
        {showQueueDrawer && (
          <aside className="w-80 bg-zinc-950/95 border-l border-white/10 p-6 flex flex-col justify-between overflow-hidden shrink-0 z-20 backdrop-blur-xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <ListMusic className="w-4 h-4 text-purple-400" />
                <span>Play Queue ({queue.length})</span>
              </div>
              <button onClick={() => setShowQueueDrawer(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 py-4 pr-1 scrollbar-thin">
              {queue.map((track, idx) => {
                const isCurrent = currentTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    onClick={() => handlePlayTrack(track)}
                    className={`flex items-center gap-2.5 p-2 rounded-xl cursor-pointer transition-all ${
                      isCurrent ? 'bg-purple-900/40 border border-purple-500/40' : 'hover:bg-zinc-900/60'
                    }`}
                  >
                    <span className="text-[10px] font-mono text-zinc-500 w-4">{idx + 1}</span>
                    <img src={track.coverUrl} alt={track.title} className="w-8 h-8 rounded-lg object-cover" referrerPolicy="no-referrer" />
                    <div className="min-w-0 flex-1">
                      <div className={`text-xs truncate ${isCurrent ? 'font-bold text-purple-300' : 'text-zinc-200'}`}>{track.title}</div>
                      <div className="text-[10px] text-zinc-400 truncate">{track.artist}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Icons-Only Navigation Bar (All navigation icons at bottom, NO text, icons only) */}
      {activeTab !== 'now-playing' && (
        <BottomNav
          activeTab={activeTab}
          onTabChange={(tab) => {
            navigateToTab(tab);
            setSelectedPlaylist(null);
          }}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          offlineTracksCount={offlineTracks.length}
          onCreatePlaylist={() => {
            const newPl: Playlist = {
              id: `pl-${Date.now()}`,
              title: `Universal Mix #${playlists.length + 1}`,
              description: 'Custom curated universal playlist mixing Spotify, Deezer, Apple, and Audiomack.',
              coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
              tracks: [tracks[0], tracks[1]],
              sourcePlatforms: ['spotify', 'deezer', 'audiomack'],
              createdBy: userProfile.name,
              createdAt: '2026-08-19',
            };
            setPlaylists(prev => [newPl, ...prev]);
            setSelectedPlaylist(newPl);
            navigateToTab('playlist');
          }}
        />
      )}

      {/* Bottom Fixed Universal Audio Player (Minimized/Hidden on Now Playing dedicated page to provide full-screen immersion) */}
      {activeTab !== 'now-playing' && (
        <PlayerBar
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          isMuted={isMuted}
          isShuffle={isShuffle}
          isRepeat={isRepeat}
          looselySettings={looselySettings}
          onPlayPause={handlePlayPause}
          onSeek={handleSeek}
          onNext={handleNextTrack}
          onPrev={handlePrevTrack}
          onToggleShuffle={() => setIsShuffle(!isShuffle)}
          onToggleRepeat={() => setIsRepeat(!isRepeat)}
          onVolumeChange={handleVolumeChange}
          onToggleMute={handleToggleMute}
          onToggleLoosely={() => setLooselySettings(prev => ({ ...prev, enabled: !prev.enabled }))}
          onOpenLooselyStudio={() => navigateToTab('loosely')}
          onToggleFullScreen={() => setIsFullScreenPlayer(true)}
          onOpenNowPlaying={() => navigateToTab('now-playing')}
          onToggleLyrics={() => setShowLyricsDrawer(!showLyricsDrawer)}
          onToggleQueue={() => setShowQueueDrawer(!showQueueDrawer)}
          onDownloadTrack={handleDownloadTrack}
          onSwitchPlatform={handleSwitchPlatform}
        />
      )}

      {/* Full-Screen Immersive Player */}
      {isFullScreenPlayer && currentTrack && (
        <FullScreenPlayer
          track={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          isMuted={isMuted}
          isShuffle={isShuffle}
          isRepeat={isRepeat}
          looselySettings={looselySettings}
          onClose={() => setIsFullScreenPlayer(false)}
          onPlayPause={handlePlayPause}
          onSeek={handleSeek}
          onNext={handleNextTrack}
          onPrev={handlePrevTrack}
          onToggleShuffle={() => setIsShuffle(!isShuffle)}
          onToggleRepeat={() => setIsRepeat(!isRepeat)}
          onVolumeChange={handleVolumeChange}
          onToggleMute={handleToggleMute}
          onUpdateLooselySettings={(settings) => setLooselySettings(prev => ({ ...prev, ...settings }))}
          onDownloadTrack={handleDownloadTrack}
          onSwitchPlatform={handleSwitchPlatform}
        />
      )}

      {/* Google Account Profile Modal */}
      <AccountModal
        userProfile={userProfile}
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        onUpdateProfile={(updated) => setUserProfile(prev => ({ ...prev, ...updated }))}
        storageMbUsed={offlineStorageStats.totalMb}
      />

      {/* Import Local Audio Modal */}
      <ImportAudioModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onTrackImported={(newTrack) => {
          setTracks(prev => [newTrack, ...prev]);
          setOfflineTracks(prev => [newTrack, ...prev]);
          getOfflineStorageStats().then(stats => setOfflineStorageStats(stats));
          handlePlayTrack(newTrack);
        }}
      />
    </div>
  );
}
