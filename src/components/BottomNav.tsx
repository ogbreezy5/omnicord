import React from 'react';
import { 
  Home, 
  Search, 
  Library, 
  Radio, 
  Sliders, 
  DownloadCloud, 
  Disc3, 
  PlusCircle,
  Sparkles
} from 'lucide-react';
import { ActiveTab, Track } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentTrack?: Track | null;
  isPlaying?: boolean;
  offlineTracksCount: number;
  onCreatePlaylist: () => void;
}

/**
 * Sleek bottom navigation bar displaying icons ONLY (no text)
 * Replaces the desktop left sidebar and consolidates all navigation into a single responsive rail.
 */
export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  currentTrack,
  isPlaying = false,
  offlineTracksCount,
  onCreatePlaylist,
}) => {
  const navItems = [
    {
      id: 'home' as ActiveTab,
      tooltip: 'Discovery & Spotlight',
      icon: <Home className="w-4 h-4" />,
    },
    {
      id: 'search' as ActiveTab,
      tooltip: 'Universal Search & Filter',
      icon: <Search className="w-4 h-4" />,
    },
    {
      id: 'library' as ActiveTab,
      tooltip: 'Multi-Platform Library',
      icon: <Library className="w-4 h-4" />,
    },
    {
      id: 'platforms' as ActiveTab,
      tooltip: 'Streaming Platform Hub',
      icon: <Radio className="w-4 h-4" />,
    },
    {
      id: 'loosely' as ActiveTab,
      tooltip: 'Loosely™ Acoustic Studio DSP',
      icon: <Sliders className="w-4 h-4" />,
      badge: 'DSP',
    },
    {
      id: 'offline' as ActiveTab,
      tooltip: `Offline Vault Storage (${offlineTracksCount} tracks)`,
      icon: <DownloadCloud className="w-4 h-4" />,
      count: offlineTracksCount > 0 ? offlineTracksCount : undefined,
    },
    {
      id: 'now-playing' as ActiveTab,
      tooltip: currentTrack ? `Now Playing: ${currentTrack.title}` : 'Now Playing Player',
      icon: <Disc3 className={`w-4 h-4 ${isPlaying ? 'animate-spin-slow text-blue-400' : ''}`} />,
      activePulse: isPlaying,
    },
  ];

  return (
    <nav 
      id="bottom-icon-navbar"
      className="z-30 bg-black/80 backdrop-blur-2xl border-t border-white/10 px-3 py-1.5 flex items-center justify-around sm:justify-center sm:gap-4 md:gap-6 select-none shrink-0"
    >
      {navItems.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            id={`bottom-nav-${item.id}`}
            onClick={() => onTabChange(item.id)}
            title={item.tooltip}
            aria-label={item.tooltip}
            className={`relative p-2 sm:p-2.5 rounded-xl transition-all flex items-center justify-center group ${
              isActive
                ? 'bg-blue-600/30 text-white ring-1 ring-blue-500/50 shadow-[0_0_12px_rgba(59,130,246,0.35)] scale-105'
                : 'text-white/40 hover:text-white hover:bg-white/10'
            }`}
          >
            {/* ICON ONLY - NO TEXT */}
            {item.icon}

            {/* Small count badge */}
            {item.count !== undefined && (
              <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-[9px] font-mono font-bold px-1 rounded-full ring-1 ring-black">
                {item.count}
              </span>
            )}

            {/* Active glow dot */}
            {isActive && (
              <span className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_6px_#3b82f6]" />
            )}
          </button>
        );
      })}

      {/* Divider */}
      <div className="h-4 w-px bg-white/10 hidden sm:block" />

      {/* Quick Add Playlist Button (Icon Only) */}
      <button
        id="bottom-nav-create-playlist-btn"
        onClick={onCreatePlaylist}
        title="Create New Multi-Platform Playlist"
        aria-label="Create New Multi-Platform Playlist"
        className="p-2 sm:p-2.5 rounded-xl text-white/40 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all group relative"
      >
        <PlusCircle className="w-4 h-4" />
      </button>
    </nav>
  );
};
