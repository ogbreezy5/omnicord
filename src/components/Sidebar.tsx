import React, { useState } from 'react';
import { 
  Home, 
  Search, 
  Library, 
  DownloadCloud, 
  Sliders, 
  Share2, 
  PlusCircle, 
  Radio, 
  Disc, 
  Music2, 
  Flame, 
  Layers, 
  Disc3,
  Menu,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { ActiveTab, Playlist, StreamingPlatform, Track, UserProfile } from '../types';
import { PLATFORM_CONFIGS } from '../data/mockCatalog';
import { OfficialPlatformIcon } from './PlatformIcons';
import { Brand3DIcon } from './Brand3DIcon';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  selectedPlatform: StreamingPlatform | 'all';
  onSelectPlatform: (platform: StreamingPlatform | 'all') => void;
  playlists: Playlist[];
  selectedPlaylistId: string | null;
  onSelectPlaylist: (playlist: Playlist) => void;
  onCreatePlaylist: () => void;
  offlineTracksCount: number;
  storageStats: { totalMb: number };
  userProfile: UserProfile;
  currentTrack?: Track | null;
  isPlaying?: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  selectedPlatform,
  onSelectPlatform,
  playlists,
  selectedPlaylistId,
  onSelectPlaylist,
  onCreatePlaylist,
  offlineTracksCount,
  storageStats,
  userProfile,
  currentTrack,
  isPlaying = false,
  isCollapsed: controlledIsCollapsed,
  onToggleCollapse,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState<boolean>(false);
  const isCollapsed = controlledIsCollapsed !== undefined ? controlledIsCollapsed : internalCollapsed;

  // When a menu is clicked, it can only open
  const handleOpenMenu = () => {
    if (isCollapsed) {
      if (onToggleCollapse) {
        onToggleCollapse();
      } else {
        setInternalCollapsed(false);
      }
    }
  };

  const handleMinimize = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setInternalCollapsed(true);
    }
  };
  const mainNav = [
    { id: 'home' as ActiveTab, label: 'Discovery', icon: <Home className="w-4 h-4" /> },
    { 
      id: 'now-playing' as ActiveTab, 
      label: 'Now Playing', 
      icon: <Disc3 className={`w-4 h-4 ${isPlaying ? 'text-cyan-400 animate-spin' : 'text-blue-400'}`} style={{ animationDuration: '6s' }} />,
      badge: isPlaying ? 'LIVE' : (currentTrack ? 'ACTIVE' : undefined),
      badgeColor: isPlaying ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 animate-pulse' : 'bg-white/10 text-white/60 border-white/10'
    },
    { id: 'search' as ActiveTab, label: 'Universal Search', icon: <Search className="w-4 h-4" /> },
    { id: 'library' as ActiveTab, label: 'Master Library', icon: <Library className="w-4 h-4" /> },
    { 
      id: 'offline' as ActiveTab, 
      label: 'Offline Collection', 
      icon: <DownloadCloud className="w-4 h-4" />,
      badge: offlineTracksCount > 0 ? `${offlineTracksCount}` : undefined,
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
    },
    { 
      id: 'loosely' as ActiveTab, 
      label: 'Loosely™ DSP Studio', 
      icon: <Sliders className="w-4 h-4 text-blue-400" />,
      badge: 'HI-RES',
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
    },
    { id: 'platforms' as ActiveTab, label: 'Connected Accounts', icon: <Share2 className="w-4 h-4" /> },
  ];

  const streamingServices: Array<{ id: StreamingPlatform; name: string; color: string; initial: string; icon: React.ReactNode; tracks: number }> = [
    { id: 'spotify', name: 'Spotify', color: '#1DB954', initial: 'S', icon: <Radio className="w-3.5 h-3.5" />, tracks: userProfile.connectedPlatforms.spotify.tracksCount },
    { id: 'deezer', name: 'Deezer HiFi', color: '#FFB300', initial: 'D', icon: <Disc className="w-3.5 h-3.5" />, tracks: userProfile.connectedPlatforms.deezer.tracksCount },
    { id: 'itunes', name: 'Apple Music', color: '#E11A38', initial: 'A', icon: <Music2 className="w-3.5 h-3.5" />, tracks: userProfile.connectedPlatforms.itunes.tracksCount },
    { id: 'audiomack', name: 'Audiomack', color: '#FFA200', initial: 'M', icon: <Flame className="w-3.5 h-3.5" />, tracks: userProfile.connectedPlatforms.audiomack.tracksCount },
    { id: 'tidal', name: 'Tidal MAX', color: '#00FFFF', initial: 'T', icon: <Layers className="w-3.5 h-3.5" />, tracks: userProfile.connectedPlatforms.tidal.tracksCount },
  ];

  const usedPercentage = Math.min(100, Math.round((storageStats.totalMb / userProfile.storageLimitMb) * 100));

  if (isCollapsed) {
    return (
      <aside 
        id="sidebar-collapsed-single-btn"
        onClick={handleOpenMenu}
        className="w-16 border-r border-white/10 flex flex-col items-center py-4 bg-black/50 backdrop-blur-xl z-20 shrink-0 h-full select-none cursor-pointer group hover:bg-black/70 transition-all"
        title="Click to open menu"
      >
        {/* Single master button that opens the menu */}
        <button
          id="sidebar-open-menu-master-btn"
          onClick={handleOpenMenu}
          className="p-3 rounded-2xl bg-white/5 group-hover:bg-blue-600/30 text-white/80 group-hover:text-white border border-white/10 group-hover:border-blue-500/40 shadow-lg transition-all transform group-hover:scale-105 flex flex-col items-center gap-1.5"
          title="Open Menu"
        >
          <Menu className="w-5 h-5 text-blue-400" />
          <span className="text-[9px] font-mono font-bold tracking-wider text-white/70 uppercase">Menu</span>
        </button>

        {/* Vertical Icon Rail in collapsed mode (clicking any icon opens the menu and navigates) */}
        <div className="mt-6 flex flex-col items-center gap-3 w-full px-2">
          {mainNav.slice(0, 5).map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onTabChange(item.id);
                  handleOpenMenu(); // Clicking a menu entry ensures it can only open
                }}
                className={`p-2.5 rounded-xl transition-all relative ${
                  isActive
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 shadow-[0_0_12px_rgba(59,130,246,0.3)]'
                    : 'text-white/40 hover:text-white hover:bg-white/10'
                }`}
                title={item.label}
              >
                {item.icon}
                {item.badge && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-blue-500 ring-2 ring-black" />
                )}
              </button>
            );
          })}
        </div>

        {/* Collapsed Bottom Avatar (clicking opens menu) */}
        <div className="mt-auto">
          <div 
            onClick={(e) => {
              e.stopPropagation();
              handleOpenMenu();
            }}
            className="p-1 rounded-full bg-white/5 border border-white/10 hover:border-blue-500/40 transition-all cursor-pointer"
            title="Open user profile menu"
          >
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-8 h-8 rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-64 border-r border-white/10 flex flex-col bg-black/40 backdrop-blur-xl z-10 shrink-0 h-full overflow-y-auto select-none transition-all duration-300">
      {/* Top Section */}
      <div className="p-5 space-y-6">
        {/* Brand Header with 3D Volumetric Icon & Minimize Button */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onTabChange('home')}>
            <Brand3DIcon size={38} />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                <span>OMNICORD</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono font-bold">3D</span>
              </h1>
              <p className="text-[9px] text-white/40 tracking-wider font-mono">UNIFIED STREAMING</p>
            </div>
          </div>

          {/* Minimize Menu Button (Collapses to one button) */}
          <button
            id="sidebar-minimize-btn"
            onClick={handleMinimize}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white border border-white/5 transition-all"
            title="Minimize Menu to 1 button"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Main Nav under Library Section */}
        <nav className="space-y-6">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/40 mb-3 px-2">Library</p>
            <ul className="space-y-1.5">
              {mainNav.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      id={`nav-${item.id}`}
                      onClick={() => onTabChange(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-600/30 to-blue-500/10 text-white border border-blue-500/40 shadow-[0_4px_12px_rgba(59,130,246,0.25)] translate-x-0.5'
                          : 'text-white/60 hover:text-white hover:bg-white/[0.06] hover:translate-x-0.5'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded-lg transition-all ${
                          isActive 
                            ? 'bg-blue-500/30 text-blue-300 shadow-[0_2px_8px_rgba(59,130,246,0.4)] border border-blue-400/40 scale-105' 
                            : 'bg-white/5 text-white/60 group-hover:text-white group-hover:bg-white/10'
                        }`}>
                          {item.icon}
                        </div>
                        <span className="font-semibold text-xs tracking-wide">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tight border shadow-sm ${item.badgeColor}`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Connected Sources Pills */}
          <div>
            <div className="flex items-center justify-between px-2 mb-3">
              <p className="text-[10px] uppercase tracking-widest text-white/40">Connected Sources</p>
              <span className="text-[10px] text-emerald-400 font-mono">5 Active</span>
            </div>

            <div className="flex items-center gap-2 px-2 opacity-90 mb-3">
              {streamingServices.map((service) => (
                <button
                  key={service.id}
                  onClick={() => {
                    onSelectPlatform(service.id);
                    if (activeTab === 'loosely' || activeTab === 'offline') {
                      onTabChange('home');
                    }
                  }}
                  title={`${service.name} (${service.tracks} tracks)`}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 p-1 ${
                    selectedPlatform === service.id ? 'ring-2 ring-white scale-110 shadow-lg' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <OfficialPlatformIcon platform={service.id} className="w-5 h-5" />
                </button>
              ))}
            </div>

            <div className="space-y-1">
              {streamingServices.map((service) => {
                const isSelected = selectedPlatform === service.id && activeTab !== 'loosely';
                return (
                  <button
                    key={service.id}
                    id={`side-service-${service.id}`}
                    onClick={() => {
                      onSelectPlatform(service.id);
                      if (activeTab === 'loosely' || activeTab === 'offline') {
                        onTabChange('home');
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs transition-all ${
                      isSelected
                        ? 'bg-white/10 text-white font-medium'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <OfficialPlatformIcon platform={service.id} className="w-4 h-4" />
                      <span>{service.name}</span>
                    </div>
                    <span className="text-[10px] text-white/40 font-mono">{service.tracks}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Universal Playlists Section */}
          <div>
            <div className="flex items-center justify-between px-2 mb-3">
              <p className="text-[10px] uppercase tracking-widest text-white/40">Playlists</p>
              <button
                id="sidebar-create-playlist-btn"
                onClick={onCreatePlaylist}
                className="text-white/40 hover:text-blue-400 transition-colors p-0.5"
                title="Create new multi-platform playlist"
              >
                <PlusCircle className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1 max-h-40 overflow-y-auto scrollbar-thin">
              {playlists.map((playlist) => {
                const isSelected = activeTab === 'playlist' && selectedPlaylistId === playlist.id;
                return (
                  <button
                    key={playlist.id}
                    id={`playlist-item-${playlist.id}`}
                    onClick={() => onSelectPlaylist(playlist)}
                    className={`w-full text-left flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                      isSelected
                        ? 'bg-white/10 text-white font-medium'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <img
                      src={playlist.coverUrl}
                      alt={playlist.title}
                      className="w-5 h-5 rounded object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 truncate">
                      <div className="truncate text-xs">{playlist.title}</div>
                    </div>
                    {playlist.isOfflineAvailable && (
                      <DownloadCloud className="w-3 h-3 text-blue-400 shrink-0" title="Offline ready" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* Bottom User Profile Section matching Immersive UI */}
      <div className="mt-auto p-4 border-t border-white/10 bg-black/30">
        <div className="flex items-center gap-3 p-2 bg-white/5 rounded-xl border border-white/5 mb-3">
          <img
            src={userProfile.avatar}
            alt={userProfile.name}
            className="w-8 h-8 rounded-full object-cover shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 overflow-hidden min-w-0">
            <p className="text-xs font-semibold text-white truncate">{userProfile.name}</p>
            <p className="text-[10px] text-white/40 truncate">{userProfile.email}</p>
          </div>
        </div>

        {/* Offline Storage Status */}
        <div className="px-2 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-white/40 font-mono">
            <span>Offline Vault</span>
            <span>{storageStats.totalMb.toFixed(1)} MB / {(userProfile.storageLimitMb / 1024).toFixed(0)} GB</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden">
            <div
              className="bg-blue-500 h-full rounded-full transition-all shadow-[0_0_8px_#3b82f6]"
              style={{ width: `${Math.max(4, usedPercentage)}%` }}
            />
          </div>
        </div>
      </div>
    </aside>
  );
};

