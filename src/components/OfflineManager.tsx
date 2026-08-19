import React from 'react';
import { 
  DownloadCloud, 
  WifiOff, 
  Wifi, 
  HardDrive, 
  Trash2, 
  CheckCircle2, 
  Sparkles, 
  FolderDown, 
  Layers, 
  UploadCloud, 
  Play, 
  Disc, 
  Radio, 
  Music2, 
  Flame 
} from 'lucide-react';
import { StreamingPlatform, Track, UserProfile } from '../types';
import { PLATFORM_CONFIGS } from '../data/mockCatalog';
import { OfficialPlatformIcon } from './PlatformIcons';

interface OfflineManagerProps {
  offlineTracks: Track[];
  storageStats: { totalMb: number; count: number; totalBytes: number };
  userProfile: UserProfile;
  offlineOnlyMode: boolean;
  onToggleOfflineMode: () => void;
  onPlayTrack: (track: Track) => void;
  onRemoveTrack: (trackId: string) => Promise<void>;
  onClearAll: () => Promise<void>;
  onDownloadAll: () => Promise<void>;
  onOpenImportModal: () => void;
  isDownloadingAll?: boolean;
}

export const OfflineManager: React.FC<OfflineManagerProps> = ({
  offlineTracks,
  storageStats,
  userProfile,
  offlineOnlyMode,
  onToggleOfflineMode,
  onPlayTrack,
  onRemoveTrack,
  onClearAll,
  onDownloadAll,
  onOpenImportModal,
  isDownloadingAll = false,
}) => {
  const usedPercent = Math.min(100, (storageStats.totalMb / userProfile.storageLimitMb) * 100);

  // Group by platform for breakdown
  const platformCounts: Record<StreamingPlatform, number> = {
    spotify: 0,
    deezer: 0,
    itunes: 0,
    audiomack: 0,
    tidal: 0,
    soundcloud: 0,
  };

  offlineTracks.forEach((t) => {
    if (platformCounts[t.primaryPlatform] !== undefined) {
      platformCounts[t.primaryPlatform]++;
    }
  });

  const getPlatformIcon = (platform: StreamingPlatform) => {
    return <OfficialPlatformIcon platform={platform} className="w-3.5 h-3.5" />;
  };

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-8 select-none">
      {/* Offline Mode Status Banner */}
      <div className={`p-6 rounded-2xl border transition-all backdrop-blur-xl ${
        offlineOnlyMode
          ? 'bg-amber-950/20 border-amber-500/40 shadow-xl shadow-amber-900/10'
          : 'bg-black/40 border-white/5'
      }`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              offlineOnlyMode ? 'bg-amber-400 text-black' : 'bg-white/5 text-white/70 border border-white/10'
            }`}>
              {offlineOnlyMode ? <WifiOff className="w-6 h-6" /> : <Wifi className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">
                  {offlineOnlyMode ? 'Offline-Only Playback Active' : 'Offline Storage Vault'}
                </h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  offlineOnlyMode ? 'bg-amber-400 text-black' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                }`}>
                  {offlineOnlyMode ? 'Airplane Mode' : 'Online Sync'}
                </span>
              </div>
              <p className="text-xs text-white/50 mt-0.5">
                {offlineOnlyMode
                  ? 'All playback is served strictly from your device’s IndexedDB storage without using cellular or Wi-Fi data.'
                  : 'Download any track or whole playlist from Spotify, Deezer, Apple Music, or Audiomack to play with zero internet.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onToggleOfflineMode}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                offlineOnlyMode
                  ? 'bg-amber-400 hover:bg-amber-300 text-black'
                  : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
              }`}
            >
              {offlineOnlyMode ? 'Disable Offline Mode' : 'Enable Offline-Only'}
            </button>
          </div>
        </div>
      </div>

      {/* Storage Gauge & Statistics Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Storage */}
        <div className="bg-black/40 border border-white/5 rounded-2xl p-5 backdrop-blur-xl space-y-3">
          <div className="flex items-center justify-between text-xs text-white/40">
            <span className="flex items-center gap-1.5 text-white/80 font-semibold">
              <HardDrive className="w-4 h-4 text-blue-400" />
              IndexedDB Capacity
            </span>
            <span className="font-mono text-blue-300 font-bold">{storageStats.totalMb.toFixed(1)} MB</span>
          </div>

          <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-indigo-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.max(3, usedPercent)}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-white/40 font-mono">
            <span>Used: {storageStats.totalMb.toFixed(1)} MB</span>
            <span>Limit: {(userProfile.storageLimitMb / 1024).toFixed(0)} GB</span>
          </div>
        </div>

        {/* Cached Tracks Count */}
        <div className="bg-black/40 border border-white/5 rounded-2xl p-5 backdrop-blur-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-white/40">
            <span className="flex items-center gap-1.5 text-white/80 font-semibold">
              <DownloadCloud className="w-4 h-4 text-blue-400" />
              Cached Audio Tracks
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono border border-blue-500/30">
              Ready
            </span>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">{offlineTracks.length} Songs</div>
          <div className="text-[11px] text-white/40">Stored in browser offline storage</div>
        </div>

        {/* Batch Operations */}
        <div className="bg-black/40 border border-white/5 rounded-2xl p-5 backdrop-blur-xl flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white/80">Vault Operations</span>
            <button
              onClick={onOpenImportModal}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Import MP3</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onDownloadAll}
              disabled={isDownloadingAll}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md disabled:opacity-50"
            >
              <FolderDown className="w-3.5 h-3.5" />
              <span>{isDownloadingAll ? 'Caching...' : 'Cache All'}</span>
            </button>

            {offlineTracks.length > 0 && (
              <button
                onClick={onClearAll}
                className="p-2 rounded-xl bg-white/5 hover:bg-rose-950/60 text-white/40 hover:text-rose-300 border border-white/10 transition-colors"
                title="Wipe all offline stored tracks"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Platform Cache Breakdown */}
      <div className="bg-black/40 border border-white/5 rounded-2xl p-5 backdrop-blur-xl space-y-3">
        <h3 className="text-xs font-bold text-white/70 uppercase tracking-wider">Storage Breakdown By Platform</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: 'spotify' as StreamingPlatform, name: 'Spotify', count: platformCounts.spotify, color: PLATFORM_CONFIGS.spotify.color },
            { id: 'deezer' as StreamingPlatform, name: 'Deezer HiFi', count: platformCounts.deezer, color: PLATFORM_CONFIGS.deezer.color },
            { id: 'itunes' as StreamingPlatform, name: 'Apple Music', count: platformCounts.itunes, color: PLATFORM_CONFIGS.itunes.color },
            { id: 'audiomack' as StreamingPlatform, name: 'Audiomack', count: platformCounts.audiomack, color: PLATFORM_CONFIGS.audiomack.color },
          ].map((p) => (
            <div key={p.id} className="bg-white/[0.03] p-3 rounded-xl border border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getPlatformIcon(p.id)}
                <span className="text-xs font-medium text-white/80">{p.name}</span>
              </div>
              <span className="text-xs font-mono font-bold text-white">{p.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Offline Downloaded Tracks List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-400" />
            Downloaded Tracks in Device Storage ({offlineTracks.length})
          </h3>
        </div>

        {offlineTracks.length === 0 ? (
          <div className="bg-white/[0.02] border border-dashed border-white/10 rounded-2xl p-12 text-center space-y-3">
            <DownloadCloud className="w-10 h-10 text-white/20 mx-auto" />
            <h4 className="text-sm font-bold text-white/80">No tracks stored offline yet</h4>
            <p className="text-xs text-white/40 max-w-sm mx-auto">
              Click the download cloud icon on any track to store it locally in IndexedDB for 100% zero-internet listening.
            </p>
            <button
              onClick={onDownloadAll}
              className="mt-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 transition-colors inline-flex items-center gap-2 shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Download Recommended Starter Pack</span>
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            {offlineTracks.map((track, idx) => (
              <div
                key={track.id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="text-xs font-mono text-white/40 w-5 text-center">{idx + 1}</span>
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    className="w-10 h-10 rounded-lg object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">{track.title}</div>
                    <div className="text-[11px] text-white/40 truncate">{track.artist}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-white/40">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5">
                      {track.downloadSizeMb ? `${track.downloadSizeMb} MB` : '18.2 MB'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">
                      IndexedDB
                    </span>
                  </div>

                  <button
                    onClick={() => onPlayTrack(track)}
                    className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                    title="Play track offline"
                  >
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </button>

                  <button
                    onClick={() => onRemoveTrack(track.id)}
                    className="p-2 rounded-lg text-white/30 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                    title="Remove from device storage"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
