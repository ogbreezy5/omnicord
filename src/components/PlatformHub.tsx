import React, { useState } from 'react';
import { 
  Share2, 
  CheckCircle2, 
  RefreshCw, 
  Sparkles, 
  ArrowLeft,
  Sliders,
  ExternalLink
} from 'lucide-react';
import { StreamingPlatform, UserProfile } from '../types';
import { PLATFORM_CONFIGS } from '../data/mockCatalog';
import { OfficialPlatformIcon } from './PlatformIcons';
import confetti from 'canvas-confetti';

interface PlatformHubProps {
  userProfile: UserProfile;
  onUpdatePlatformStatus: (platform: StreamingPlatform, connected: boolean) => void;
  onSyncAllPlatforms: () => Promise<void>;
  isSyncing?: boolean;
  onBack?: () => void;
}

export const PlatformHub: React.FC<PlatformHubProps> = ({
  userProfile,
  onUpdatePlatformStatus,
  onSyncAllPlatforms,
  isSyncing = false,
  onBack,
}) => {
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);

  const handleSync = async () => {
    await onSyncAllPlatforms();
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
    setSyncSuccessMsg('All 5 streaming libraries synchronized into your Google Account!');
    setTimeout(() => setSyncSuccessMsg(null), 4000);
  };

  const platformsList: Array<{ id: StreamingPlatform; name: string; conf: typeof PLATFORM_CONFIGS.spotify }> = [
    { id: 'spotify', name: 'Spotify', conf: PLATFORM_CONFIGS.spotify },
    { id: 'deezer', name: 'Deezer HiFi', conf: PLATFORM_CONFIGS.deezer },
    { id: 'itunes', name: 'Apple Music / iTunes', conf: PLATFORM_CONFIGS.itunes },
    { id: 'audiomack', name: 'Audiomack', conf: PLATFORM_CONFIGS.audiomack },
    { id: 'tidal', name: 'Tidal MAX', conf: PLATFORM_CONFIGS.tidal },
  ];

  const totalSynced = Object.values(userProfile.connectedPlatforms).reduce((acc: number, p) => acc + ((p as { tracksCount?: number })?.tracksCount || 0), 0);

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6 select-none">
      {/* Top Left Back Navigation Button */}
      {onBack && (
        <div className="flex items-center">
          <button
            id="platform-hub-back-btn"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/80 hover:text-white text-xs font-semibold border border-white/10 transition-colors group"
            title="Back to Previous Page"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back</span>
          </button>
        </div>
      )}

      {/* Top Banner: Single Google Account Hub */}
      <div className="relative overflow-hidden rounded-2xl bg-black/40 border border-white/5 p-6 lg:p-8 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-mono font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> GOOGLE SSO CONNECTED
              </span>
              <span className="text-xs font-mono text-white/40">UUID: {userProfile.id}</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              Single Account Platform Aggregator
            </h1>
            <p className="text-sm text-white/60 max-w-2xl leading-relaxed">
              You are signed in with <strong className="text-white">{userProfile.email}</strong>. This single Google Account unifies your playlists, favorites, and high-resolution playback across Spotify, Deezer, Apple Music, Audiomack, and Tidal without switching apps.
            </p>
          </div>

          {/* Sync Trigger */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold transition-all shadow-lg shadow-blue-600/30 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Synchronizing Streams...' : 'Sync All Platforms Now'}</span>
            </button>
            <span className="text-[11px] font-mono text-white/40">Total {totalSynced} tracks aggregated</span>
          </div>
        </div>

        {syncSuccessMsg && (
          <div className="mt-4 p-3 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>{syncSuccessMsg}</span>
          </div>
        )}
      </div>

      {/* Connected Streaming Services Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Share2 className="w-4 h-4 text-blue-400" />
            Connected Streaming Platforms ({platformsList.filter(p => userProfile.connectedPlatforms[p.id]?.connected).length}/5)
          </h2>
          <span className="text-xs text-white/40">Authenticated via Unified Token Federation</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {platformsList.map((item) => {
            const platformState = userProfile.connectedPlatforms[item.id] || {
              connected: false,
              username: '',
              tier: 'Free',
              tracksCount: 0,
              lastSynced: 'Never',
            };
            const isConnected = platformState.connected;

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between backdrop-blur-xl ${
                  isConnected
                    ? 'bg-white/[0.03] border-white/10 shadow-xl'
                    : 'bg-black/20 border-white/5 opacity-70'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center">
                        <OfficialPlatformIcon platform={item.id} className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-white">{item.conf.name}</div>
                        <div className="text-[10px] text-white/40">{item.conf.badgeName}</div>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isConnected
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        : 'bg-white/5 text-white/40 border border-white/5'
                    }`}>
                      {isConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>

                  {/* Description & Bitrates */}
                  <p className="text-xs text-white/50 line-clamp-2 leading-relaxed mb-3">
                    {item.conf.description}
                  </p>

                  <div className="bg-black/40 p-2.5 rounded-xl border border-white/5 space-y-1.5 mb-4 text-xs font-mono">
                    <div className="flex justify-between text-white/40">
                      <span>Max Audio Stream:</span>
                      <span className="text-white/80">{item.conf.maxQuality}</span>
                    </div>
                    {isConnected && (
                      <>
                        <div className="flex justify-between text-white/40">
                          <span>Synced Library:</span>
                          <span className="text-blue-300 font-bold">{platformState.tracksCount} tracks</span>
                        </div>
                        <div className="flex justify-between text-white/40">
                          <span>Account Handle:</span>
                          <span className="text-white/80 truncate max-w-[130px]">{platformState.username || userProfile.email}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Card Footer Action */}
                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                  <div className="text-[11px] text-white/40">
                    Quality: <span className="text-white/80">{item.conf.defaultBitrate}</span>
                  </div>
                  <button
                    onClick={() => onUpdatePlatformStatus(item.id, !isConnected)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      isConnected
                        ? 'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 border border-rose-500/20'
                        : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md'
                    }`}
                  >
                    {isConnected ? 'Disconnect' : 'Connect Account'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
