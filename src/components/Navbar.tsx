import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  WifiOff, 
  Wifi, 
  Sparkles, 
  UploadCloud, 
  X,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  CheckCircle2,
  HardDrive,
  LogOut,
  Sliders,
  ExternalLink,
  Menu as MenuIcon,
  Home,
  Library,
  Radio,
  Disc3,
  DownloadCloud,
  Mic
} from 'lucide-react';
import { StreamingPlatform, UserProfile, LooselyAudioSettings, ActiveTab } from '../types';
import { PLATFORM_CONFIGS } from '../data/mockCatalog';
import { OfficialPlatformIcon } from './PlatformIcons';
import { Brand3DIcon } from './Brand3DIcon';
import { VoiceSearchModal } from './VoiceSearchModal';
import { loadGsiScript, fetchGoogleUserProfile } from '../services/googleAuth';
import confetti from 'canvas-confetti';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedPlatform: StreamingPlatform | 'all';
  onSelectPlatform: (platform: StreamingPlatform | 'all') => void;
  offlineOnlyMode: boolean;
  onToggleOfflineMode: () => void;
  looselySettings: LooselyAudioSettings;
  onToggleLoosely: () => void;
  onOpenLooselyStudio: () => void;
  onOpenAccountModal: () => void;
  onOpenImportModal: () => void;
  userProfile: UserProfile;
  onUpdateProfile?: (updated: Partial<UserProfile>) => void;
  storageMbUsed?: number;
  isScrolledToTop?: boolean;
  activeTab?: ActiveTab;
  onTabChange?: (tab: ActiveTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  searchQuery,
  onSearchChange,
  selectedPlatform,
  onSelectPlatform,
  offlineOnlyMode,
  onToggleOfflineMode,
  looselySettings,
  onToggleLoosely,
  onOpenLooselyStudio,
  onOpenAccountModal,
  onOpenImportModal,
  userProfile,
  onUpdateProfile,
  storageMbUsed = 0,
  isScrolledToTop = true,
  activeTab,
  onTabChange,
}) => {
  // State for collapsible icon toolbar in menu bar
  const [showPlatformIcons, setShowPlatformIcons] = useState<boolean>(false);
  
  // State for single consolidated right button pop-up menu
  const [isRightMenuOpen, setIsRightMenuOpen] = useState<boolean>(false);

  // State for Voice Search Modal
  const [isVoiceSearchOpen, setIsVoiceSearchOpen] = useState<boolean>(false);

  // Authentication state for pop-up Google OAuth sign in
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const rightMenuRef = useRef<HTMLDivElement>(null);
  const platformMenuRef = useRef<HTMLDivElement>(null);

  const platforms: Array<{ id: StreamingPlatform | 'all'; name: string; color: string }> = [
    { id: 'all', name: 'All Sources', color: '#3b82f6' },
    { id: 'spotify', name: 'Spotify', color: PLATFORM_CONFIGS.spotify.color },
    { id: 'deezer', name: 'Deezer HiFi', color: PLATFORM_CONFIGS.deezer.color },
    { id: 'itunes', name: 'Apple Music', color: PLATFORM_CONFIGS.itunes.color },
    { id: 'audiomack', name: 'Audiomack', color: PLATFORM_CONFIGS.audiomack.color },
    { id: 'tidal', name: 'Tidal MAX', color: PLATFORM_CONFIGS.tidal.color },
  ];

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (rightMenuRef.current && !rightMenuRef.current.contains(event.target as Node)) {
        setIsRightMenuOpen(false);
      }
      if (platformMenuRef.current && !platformMenuRef.current.contains(event.target as Node)) {
        setShowPlatformIcons(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGoogleSignInFromPopup = async () => {
    if (!onUpdateProfile) {
      onOpenAccountModal();
      return;
    }

    setIsAuthenticating(true);
    setAuthError(null);

    try {
      await loadGsiScript();
      const clientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '159556975816-client.apps.googleusercontent.com';

      if (!window.google?.accounts?.oauth2) {
        throw new Error('Google Identity Services SDK initializing...');
      }

      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
        callback: async (tokenResponse) => {
          if (tokenResponse.error) {
            setIsAuthenticating(false);
            setAuthError(tokenResponse.error_description || tokenResponse.error || 'Authentication failed');
            return;
          }

          if (tokenResponse.access_token) {
            try {
              const userInfo = await fetchGoogleUserProfile(tokenResponse.access_token);
              onUpdateProfile({
                id: userInfo.id || userProfile.id,
                name: userInfo.name || userProfile.name,
                email: userInfo.email || userProfile.email,
                avatar: userInfo.picture || userProfile.avatar,
                isGoogleLinked: true,
                googleAccessToken: tokenResponse.access_token,
              });

              setIsAuthenticating(false);
              confetti({
                particleCount: 40,
                spread: 60,
                origin: { y: 0.5 },
              });
            } catch (err: any) {
              setIsAuthenticating(false);
              setAuthError(err.message || 'Failed to retrieve profile');
            }
          }
        },
        error_callback: (err: any) => {
          setIsAuthenticating(false);
          setAuthError(err?.message || 'OAuth error');
        },
      });

      client.requestAccessToken({ prompt: 'select_account' });
    } catch (err: any) {
      setIsAuthenticating(false);
      setAuthError(err?.message || 'OAuth initialization error');
    }
  };

  const handleGoogleSignOutFromPopup = () => {
    if (onUpdateProfile) {
      onUpdateProfile({
        isGoogleLinked: false,
        googleAccessToken: undefined,
      });
    }
  };

  const currentPlatformObj = platforms.find(p => p.id === selectedPlatform) || platforms[0];

  return (
    <header className="sticky top-0 z-40 bg-black/60 backdrop-blur-2xl border-b border-white/10 px-3 sm:px-4 md:px-6 py-2 select-none">
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        
        {/* Left Section: OmniCode 3D Logo (Only shows when scrolled to top, NO text beside it) */}
        <div className="flex items-center shrink-0">
          <div 
            id="omnicode-top-left-logo"
            onClick={() => onTabChange && onTabChange('home')}
            className={`cursor-pointer transition-all duration-300 ease-out flex items-center shrink-0 ${
              isScrolledToTop 
                ? 'opacity-100 scale-100 max-w-[40px] pointer-events-auto mr-1.5 sm:mr-2.5' 
                : 'opacity-0 scale-75 max-w-0 pointer-events-none -translate-x-3 mr-0 overflow-hidden'
            }`}
            title="OmniCode - Return to Top"
          >
            {/* OMNICODE 3D ICON ONLY - TEXT REMOVED */}
            <Brand3DIcon size={30} />
          </div>

          {/* Quick Top Function Tabs for Instant Screen Access (Icons + compact labels) */}
          {onTabChange && (
            <div className="hidden lg:flex items-center gap-1">
              {[
                { id: 'home' as ActiveTab, label: 'Discovery', icon: <Home className="w-3.5 h-3.5" /> },
                { id: 'library' as ActiveTab, label: 'Library', icon: <Library className="w-3.5 h-3.5" /> },
                { id: 'loosely' as ActiveTab, label: 'Loosely™ DSP', icon: <Sliders className="w-3.5 h-3.5" /> },
                { id: 'offline' as ActiveTab, label: 'Vault', icon: <DownloadCloud className="w-3.5 h-3.5" /> },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-600/30 text-white ring-1 ring-blue-500/40 shadow-sm'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Center Section: Universal Search Bar */}
        <div className="flex-1 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg relative min-w-0">
          <div className="relative flex items-center bg-white/5 border border-white/10 rounded-full px-3 py-1 focus-within:border-blue-500/50 focus-within:ring-1 focus-within:ring-blue-500/30 transition-all">
            <Search className="w-3.5 h-3.5 text-white/40 pointer-events-none mr-2 shrink-0" />
            <input
              id="universal-music-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tracks, artists, lyrics..."
              className="w-full bg-transparent text-white placeholder-white/40 text-xs focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="text-white/50 hover:text-white p-0.5 rounded-full hover:bg-white/10 transition-colors"
                title="Clear search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Center-Right Section: Button with icons that expands to show other streaming icons */}
        <div className="flex items-center gap-1.5" ref={platformMenuRef}>
          <div className="relative">
            <button
              id="menu-bar-icon-button"
              onClick={() => setShowPlatformIcons(!showPlatformIcons)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all ${
                showPlatformIcons || selectedPlatform !== 'all'
                  ? 'bg-blue-600/25 text-white border-blue-500/40 shadow-[0_0_10px_rgba(59,130,246,0.25)]'
                  : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:text-white'
              }`}
              title="Filter by streaming platform"
            >
              {/* Stacked Representative Icons */}
              <div className="flex items-center -space-x-1 overflow-hidden">
                <OfficialPlatformIcon platform={selectedPlatform === 'all' ? 'spotify' : selectedPlatform} className="w-3.5 h-3.5 rounded-full ring-1 ring-black" />
                {selectedPlatform === 'all' && (
                  <>
                    <OfficialPlatformIcon platform="itunes" className="w-3.5 h-3.5 rounded-full ring-1 ring-black hidden sm:inline-block" />
                    <OfficialPlatformIcon platform="deezer" className="w-3.5 h-3.5 rounded-full ring-1 ring-black hidden md:inline-block" />
                  </>
                )}
              </div>
              
              <span className="text-[11px] font-semibold hidden md:inline">
                {currentPlatformObj.name}
              </span>
              
              {showPlatformIcons ? (
                <ChevronUp className="w-3 h-3 text-white/60" />
              ) : (
                <ChevronDown className="w-3 h-3 text-white/60" />
              )}
            </button>

            {/* Platform filter drop-down popup */}
            {showPlatformIcons && (
              <div className="absolute top-full right-0 sm:left-0 mt-2 p-1.5 bg-black/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl z-50 flex items-center gap-1.5 animate-fade-in">
                {platforms.map((p) => {
                  const isSelected = selectedPlatform === p.id;
                  return (
                    <button
                      key={p.id}
                      id={`filter-platform-${p.id}`}
                      onClick={() => {
                        onSelectPlatform(p.id);
                        setShowPlatformIcons(false);
                      }}
                      title={p.name}
                      className={`p-1.5 sm:p-2 rounded-xl transition-all flex items-center justify-center relative ${
                        isSelected
                          ? 'bg-blue-600/30 text-white ring-1 ring-blue-500/50 scale-105 shadow-md'
                          : 'hover:bg-white/10 text-white/70 hover:text-white'
                      }`}
                    >
                      <OfficialPlatformIcon platform={p.id} className="w-4 h-4" />
                      {isSelected && (
                        <span 
                          className="absolute -bottom-0.5 w-1 h-1 rounded-full"
                          style={{ backgroundColor: p.color }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Section: ALL RIGHT ICONS MINIMIZED INTO ONE SINGLE BUTTON */}
        <div className="relative shrink-0" ref={rightMenuRef}>
          {/* Master Single Button on the Right */}
          <button
            id="minimized-right-hub-btn"
            onClick={() => setIsRightMenuOpen(!isRightMenuOpen)}
            className={`flex items-center gap-1.5 p-1 pl-2 rounded-full border transition-all ${
              isRightMenuOpen
                ? 'bg-blue-600/25 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.3)] ring-1 ring-blue-400/40'
                : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
            }`}
            title="Open Hub & Quick Controls"
          >
            {/* Status indicators inside single button */}
            <div className="flex items-center gap-1">
              {offlineOnlyMode ? (
                <WifiOff className="w-3 h-3 text-blue-400" title="Offline Mode Active" />
              ) : looselySettings.enabled ? (
                <Sparkles className="w-3 h-3 text-blue-300 animate-pulse" title="Loosely HD DSP Active" />
              ) : (
                <MenuIcon className="w-3 h-3 text-white/70" />
              )}
              <span className="text-[11px] font-semibold text-white/90 hidden sm:inline">Hub</span>
            </div>

            {/* User Avatar with Google status dot inside the single button */}
            <div className="relative">
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-5 h-5 rounded-full object-cover ring-1 ring-white/20"
                referrerPolicy="no-referrer"
              />
              <span 
                className={`absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full ring-1 ring-black ${
                  userProfile.isGoogleLinked ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
            </div>

            <ChevronDown className={`w-2.5 h-2.5 text-white/40 transition-transform ${isRightMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Unified Pop-up Menu when the single right button is pressed */}
          {isRightMenuOpen && (
            <div className="absolute top-full right-0 mt-2 w-72 sm:w-80 bg-black/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-3.5 shadow-2xl z-50 space-y-3 animate-fade-in">
              
              {/* UNDER ACCOUNT MANAGEMENT: POP-UP MENU SECTION */}
              <div className="p-3 bg-white/[0.04] border border-white/5 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono font-bold">
                    Account Management
                  </span>
                  {userProfile.isGoogleLinked ? (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      <CheckCircle2 className="w-3 h-3" /> Linked
                    </span>
                  ) : (
                    <span className="text-[10px] text-amber-300 font-mono font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      Guest Mode
                    </span>
                  )}
                </div>

                {/* User Profile Summary */}
                <div className="flex items-center gap-2.5">
                  <img
                    src={userProfile.avatar}
                    alt={userProfile.name}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500/40 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">{userProfile.name}</p>
                    <p className="text-[10px] text-white/50 font-mono truncate">{userProfile.email}</p>
                  </div>
                </div>

                {/* Google OAuth Quick Action inside Pop-up */}
                <div className="pt-1">
                  {userProfile.isGoogleLinked ? (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setIsRightMenuOpen(false);
                          onOpenAccountModal();
                        }}
                        className="text-[11px] text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3 h-3" /> Manage OAuth Hub
                      </button>
                      <button
                        onClick={handleGoogleSignOutFromPopup}
                        className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-[10px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <LogOut className="w-3 h-3" /> Disconnect
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleGoogleSignInFromPopup}
                      disabled={isAuthenticating}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white hover:bg-white/90 text-black text-xs font-bold transition-all shadow-md active:scale-95 disabled:opacity-60"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                      </svg>
                      <span>{isAuthenticating ? 'Signing in...' : 'Sign in with Google OAuth'}</span>
                    </button>
                  )}
                </div>

                {authError && (
                  <p className="text-[10px] text-rose-300">{authError}</p>
                )}
              </div>

              {/* Quick Actions (The minimized right icons) */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono font-bold px-1">
                  Audio & Streaming Controls
                </span>

                {/* Offline Mode Toggle */}
                <button
                  onClick={() => {
                    onToggleOfflineMode();
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-xl border text-xs transition-all ${
                    offlineOnlyMode
                      ? 'bg-blue-600/20 text-blue-300 border-blue-500/40 shadow-sm'
                      : 'bg-white/[0.02] text-white/70 hover:text-white hover:bg-white/5 border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {offlineOnlyMode ? (
                      <WifiOff className="w-3.5 h-3.5 text-blue-400" />
                    ) : (
                      <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span className="font-semibold">Offline Playback Mode</span>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    offlineOnlyMode ? 'bg-blue-500/20 text-blue-300' : 'bg-white/10 text-white/50'
                  }`}>
                    {offlineOnlyMode ? 'ON' : 'OFF'}
                  </span>
                </button>

                {/* Loosely HD DSP Toggle */}
                <button
                  onClick={() => {
                    onToggleLoosely();
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-xl border text-xs transition-all ${
                    looselySettings.enabled
                      ? 'bg-blue-600/20 text-blue-300 border-blue-500/40 shadow-sm'
                      : 'bg-white/[0.02] text-white/70 hover:text-white hover:bg-white/5 border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className={`w-3.5 h-3.5 ${looselySettings.enabled ? 'text-blue-300' : 'text-white/40'}`} />
                    <span className="font-semibold">Loosely™ HD Acoustic DSP</span>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    looselySettings.enabled ? 'bg-blue-500/20 text-blue-300' : 'bg-white/10 text-white/50'
                  }`}>
                    {looselySettings.enabled ? 'ACTIVE' : 'BYPASS'}
                  </span>
                </button>

                {/* Loosely DSP Studio Launcher */}
                <button
                  onClick={() => {
                    setIsRightMenuOpen(false);
                    onOpenLooselyStudio();
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-xl bg-white/[0.02] text-white/70 hover:text-white hover:bg-white/5 border border-white/5 text-xs transition-all"
                >
                  <div className="flex items-center gap-2">
                    <Sliders className="w-3.5 h-3.5 text-blue-400" />
                    <span className="font-semibold">Loosely™ Acoustic Studio</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-white/40" />
                </button>

                {/* Import Local Audio */}
                <button
                  onClick={() => {
                    setIsRightMenuOpen(false);
                    onOpenImportModal();
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-xl bg-white/[0.02] text-white/70 hover:text-white hover:bg-white/5 border border-white/5 text-xs transition-all"
                >
                  <div className="flex items-center gap-2">
                    <UploadCloud className="w-3.5 h-3.5 text-blue-400" />
                    <span className="font-semibold">Import Audio (FLAC/MP3)</span>
                  </div>
                  <span className="text-[10px] font-mono text-white/40">+ Add</span>
                </button>
              </div>

              {/* Offline Storage Meter */}
              <div className="pt-2 border-t border-white/5 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-white/50 font-mono">
                  <span className="flex items-center gap-1">
                    <HardDrive className="w-3 h-3 text-blue-400" /> Vault Storage
                  </span>
                  <span>{storageMbUsed.toFixed(1)} MB / {(userProfile.storageLimitMb / 1024).toFixed(0)} GB</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden">
                  <div
                    className="bg-blue-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, Math.max(5, (storageMbUsed / userProfile.storageLimitMb) * 100))}%` }}
                  />
                </div>
              </div>

              {/* Comprehensive Hub Modal Trigger */}
              <button
                onClick={() => {
                  setIsRightMenuOpen(false);
                  onOpenAccountModal();
                }}
                className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold text-center transition-all shadow-md"
              >
                Open Full Account & Vault Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
