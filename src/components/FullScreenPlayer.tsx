import React, { useState } from 'react';
import { 
  Minimize2, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Shuffle, 
  Repeat, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  DownloadCloud, 
  CheckCircle2, 
  Radio, 
  Disc, 
  Music2, 
  Flame, 
  Layers, 
  Sliders, 
  Headphones, 
  Activity, 
  Zap 
} from 'lucide-react';
import { LooselyAudioSettings, StreamingPlatform, Track } from '../types';
import { PLATFORM_CONFIGS } from '../data/mockCatalog';
import { AudioVisualizer } from './AudioVisualizer';
import { OfficialPlatformIcon } from './PlatformIcons';

interface FullScreenPlayerProps {
  track: Track;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  isRepeat: boolean;
  looselySettings: LooselyAudioSettings;
  onClose: () => void;
  onPlayPause: () => void;
  onSeek: (seconds: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onUpdateLooselySettings: (settings: Partial<LooselyAudioSettings>) => void;
  onDownloadTrack: (track: Track) => void;
  onSwitchPlatform: (track: Track, platform: StreamingPlatform) => void;
}

export const FullScreenPlayer: React.FC<FullScreenPlayerProps> = ({
  track,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  isShuffle,
  isRepeat,
  looselySettings,
  onClose,
  onPlayPause,
  onSeek,
  onNext,
  onPrev,
  onToggleShuffle,
  onToggleRepeat,
  onVolumeChange,
  onToggleMute,
  onUpdateLooselySettings,
  onDownloadTrack,
  onSwitchPlatform,
}) => {
  const [activeTab, setActiveTab] = useState<'lyrics' | 'dsp' | 'visualizer'>('lyrics');
  const [isComparingOriginal, setIsComparingOriginal] = useState(false);

  const formatTime = (time: number) => {
    if (isNaN(time) || time < 0) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const platformConfig = PLATFORM_CONFIGS[track.primaryPlatform] || PLATFORM_CONFIGS.spotify;

  const currentLyricIndex = track.lyrics
    ? track.lyrics.findIndex((l, i) => {
        const next = track.lyrics![i + 1];
        return currentTime >= l.time && (!next || currentTime < next.time);
      })
    : -1;

  const getPlatformIcon = (platform: StreamingPlatform) => {
    return <OfficialPlatformIcon platform={platform} className="w-4 h-4" />;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050508] flex flex-col justify-between overflow-hidden select-none">
      {/* Dynamic Ambient Background Glow */}
      <div
        className="absolute inset-0 opacity-20 blur-3xl pointer-events-none transition-all duration-1000"
        style={{
          background: `radial-gradient(circle at 30% 30%, ${platformConfig.color} 0%, transparent 60%), radial-gradient(circle at 70% 70%, #3b82f6 0%, transparent 60%)`,
        }}
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-white/5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/10 text-xs font-semibold">
            {getPlatformIcon(track.primaryPlatform)}
            <span className="text-white/90">{platformConfig.name}</span>
            <span className="text-white/40 font-mono text-[11px]">
              ({track.availablePlatforms.find(p => p.platform === track.primaryPlatform)?.bitrate || platformConfig.defaultBitrate})
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-white/40">
            <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5">{track.bpm} BPM</span>
            <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5">{track.key}</span>
            <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5">{track.genre}</span>
          </div>
        </div>

        {/* Tab Controls (Lyrics / Loosely DSP / Visualizer) */}
        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
          <button
            onClick={() => setActiveTab('lyrics')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'lyrics' ? 'bg-white text-black shadow-md' : 'text-white/40 hover:text-white'
            }`}
          >
            Lyrics
          </button>
          <button
            onClick={() => setActiveTab('dsp')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'dsp' ? 'bg-blue-600 text-white shadow-md' : 'text-white/40 hover:text-white'
            }`}
          >
            <Sparkles className="w-3 h-3 text-blue-200" />
            <span>Loosely™ DSP</span>
          </button>
          <button
            onClick={() => setActiveTab('visualizer')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'visualizer' ? 'bg-white text-black shadow-md' : 'text-white/40 hover:text-white'
            }`}
          >
            Spectrum
          </button>
        </div>

        {/* Close / Minimize */}
        <button
          id="close-fullscreen-player-btn"
          onClick={onClose}
          className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-all shadow-lg"
          title="Minimize to Bottom Bar"
        >
          <Minimize2 className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content Area: Left Artwork + Right Panel */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 px-6 lg:px-16 py-6 items-center max-w-7xl mx-auto w-full overflow-hidden">
        {/* Left Column: Vinyl / Album Artwork with Rotating Spin Effect */}
        <div className="flex flex-col items-center justify-center space-y-6">
          <div className="relative group">
            {/* Spinning Vinyl Background behind Cover */}
            <div
              className={`w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 rounded-full bg-gradient-to-tr from-black via-zinc-900 to-black p-2 shadow-2xl ring-1 ring-white/10 flex items-center justify-center ${
                isPlaying ? 'animate-spin-very-slow' : ''
              }`}
              style={{
                boxShadow: `0 25px 50px -12px ${platformConfig.color}30`,
              }}
            >
              {/* Vinyl grooves */}
              <div className="w-full h-full rounded-full border-4 border-dashed border-white/5 flex items-center justify-center">
                <div className="w-48 h-48 sm:w-60 sm:h-60 lg:w-72 lg:h-72 rounded-full overflow-hidden shadow-inner ring-1 ring-white/20">
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>

            {/* Center Spindle Hole */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#050508] ring-2 ring-white/20 shadow-lg pointer-events-none" />

            {/* Offline Badge */}
            {track.isDownloaded && (
              <div className="absolute bottom-4 right-4 bg-white text-black px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Downloaded ({track.downloadSizeMb || 18.2} MB)</span>
              </div>
            )}
          </div>

          {/* Title & Artist & Switchers */}
          <div className="text-center space-y-2 max-w-md">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{track.title}</h2>
            <p className="text-sm sm:text-base text-white/50 font-medium">{track.artist} • {track.album}</p>

            {/* Platform Stream Selector Pills */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
              <span className="text-[11px] text-white/40 font-semibold uppercase mr-1">Stream Source:</span>
              {track.availablePlatforms.map((p) => {
                const isSelected = track.primaryPlatform === p.platform;
                const conf = PLATFORM_CONFIGS[p.platform];
                return (
                  <button
                    key={p.platform}
                    onClick={() => onSwitchPlatform(track, p.platform)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                      isSelected
                        ? 'bg-white/10 text-white shadow-md'
                        : 'bg-black/40 text-white/40 hover:text-white/80 border-white/5'
                    }`}
                    style={{
                      borderColor: isSelected ? conf.color : undefined,
                    }}
                  >
                    {getPlatformIcon(p.platform)}
                    <span>{conf.name}</span>
                    <span className="text-[10px] text-white/40 font-mono">({p.bitrate})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Lyrics OR Loosely DSP Engine OR Visualizer */}
        <div className="h-full max-h-[460px] bg-black/40 border border-white/5 rounded-2xl p-6 backdrop-blur-xl flex flex-col justify-between overflow-hidden shadow-2xl">
          {activeTab === 'lyrics' && (
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" /> Synchronized Live Karaoke
                </span>
                <span className="text-xs text-white/40 font-mono">Real-time sync</span>
              </div>

              {track.lyrics && track.lyrics.length > 0 ? (
                track.lyrics.map((line, idx) => {
                  const isCurrent = idx === currentLyricIndex;
                  return (
                    <p
                      key={idx}
                      onClick={() => onSeek(line.time)}
                      className={`text-base sm:text-lg transition-all duration-300 cursor-pointer font-medium leading-relaxed ${
                        isCurrent
                          ? 'text-white font-extrabold scale-[1.02] pl-2 border-l-2 border-blue-400 drop-shadow-md'
                          : 'text-white/30 hover:text-white/60'
                      }`}
                    >
                      {line.text}
                    </p>
                  );
                })
              ) : (
                <div className="text-center py-20 text-white/30 text-sm">
                  Instrumental Master • No lyrical track available
                </div>
              )}
            </div>
          )}

          {activeTab === 'dsp' && (
            <div className="flex-1 overflow-y-auto space-y-5 pr-2 scrollbar-thin">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-400 animate-spin-slow" />
                  <span className="text-xs font-bold uppercase tracking-wider text-white">Loosely™ Acoustic Engine</span>
                </div>
                {/* A/B Test Button */}
                <button
                  onClick={() => setIsComparingOriginal(!isComparingOriginal)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all border ${
                    isComparingOriginal
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-blue-600 text-white border-blue-500'
                  }`}
                >
                  {isComparingOriginal ? 'Original 320k Bypass' : 'Loosely HD Active'}
                </button>
              </div>

              {/* Presets */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-white/70">Acoustic Presets</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'studio_master', label: 'Studio Master' },
                    { id: 'spatial_3d', label: 'Spatial 3D' },
                    { id: 'acoustic_warmth', label: 'Tape Warmth' },
                    { id: 'club_bass', label: 'Club Subwoofer' },
                    { id: 'vocal_clarity', label: 'Vocal Clarity' },
                    { id: 'custom', label: 'Custom' },
                  ].map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => onUpdateLooselySettings({ preset: preset.id as any })}
                      className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                        looselySettings.preset === preset.id
                          ? 'bg-blue-600 text-white border-blue-400 shadow-md'
                          : 'bg-white/5 text-white/40 hover:text-white border-white/5'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sliders for quick enhancement */}
              <div className="space-y-4 pt-2">
                {/* 3D Spatial Width */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/70 flex items-center gap-1.5">
                      <Headphones className="w-3.5 h-3.5 text-blue-400" />
                      <span>3D Spatial Soundstage</span>
                    </span>
                    <span className="font-mono text-blue-300">{looselySettings.spatialWidth}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="200"
                    value={looselySettings.spatialWidth}
                    onChange={(e) => onUpdateLooselySettings({ spatialWidth: parseInt(e.target.value) })}
                    className="w-full accent-blue-500 h-1.5 bg-white/10 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Tube Warmth / Harmonic Exciter */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/70 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>Harmonic Lossless Reconstruction</span>
                    </span>
                    <span className="font-mono text-amber-300">{looselySettings.tubeWarmth}% Warmth</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={looselySettings.tubeWarmth}
                    onChange={(e) => onUpdateLooselySettings({ tubeWarmth: parseInt(e.target.value) })}
                    className="w-full accent-amber-400 h-1.5 bg-white/10 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Bass Boost */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/70">Sub-Bass Punch</span>
                    <span className="font-mono text-blue-300">+{looselySettings.bassBoostDb} dB</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={looselySettings.bassBoostDb}
                    onChange={(e) => onUpdateLooselySettings({ bassBoostDb: parseFloat(e.target.value) })}
                    className="w-full accent-blue-500 h-1.5 bg-white/10 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'visualizer' && (
            <div className="flex-1 flex flex-col justify-center items-center space-y-6">
              <span className="text-xs font-mono text-white/40 uppercase tracking-widest">
                64-Band Real-Time Fast Fourier Transform
              </span>
              <AudioVisualizer isPlaying={isPlaying} color={platformConfig.color} mode="bars" height={160} className="w-full" />
              <AudioVisualizer isPlaying={isPlaying} color="#3b82f6" mode="wave" height={60} className="w-full" />
            </div>
          )}

          {/* Bottom Live Visualizer in right container */}
          <div className="pt-4 border-t border-white/5">
            <AudioVisualizer isPlaying={isPlaying} color={platformConfig.color} mode="bars" height={36} />
          </div>
        </div>
      </div>

      {/* Bottom Main Playback Scrubbing & Controls */}
      <div className="relative z-10 px-6 lg:px-16 py-6 border-t border-white/5 backdrop-blur-xl bg-black/50 space-y-4 max-w-7xl mx-auto w-full">
        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div 
            className="w-full h-2 bg-white/10 rounded-full cursor-pointer group relative overflow-hidden"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const ratio = Math.max(0, Math.min(1, clickX / rect.width));
              onSeek(ratio * duration);
            }}
          >
            <div
              className="h-full bg-white rounded-full transition-all duration-100"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs font-mono text-white/40">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Buttons Row */}
        <div className="flex items-center justify-between">
          {/* Left Download & Loosely Status */}
          <div className="flex items-center gap-3">
            {!track.isDownloaded ? (
              <button
                onClick={() => onDownloadTrack(track)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/5 hover:bg-white/10 text-white/80 transition-colors border border-white/5"
                title="Download for zero-internet offline mode"
              >
                <DownloadCloud className="w-4 h-4 text-blue-400" />
                <span>Save Offline</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-white border border-white/10">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                <span>Cached Locally</span>
              </div>
            )}
          </div>

          {/* Center Main Transport */}
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              onClick={onToggleShuffle}
              className={`p-2 rounded-full transition-colors ${
                isShuffle ? 'text-white bg-white/10' : 'text-white/40 hover:text-white'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button onClick={onPrev} className="p-2 text-white/70 hover:text-white transition-colors">
              <SkipBack className="w-6 h-6 fill-current" />
            </button>

            <button
              onClick={onPlayPause}
              className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-1" />
              )}
            </button>

            <button onClick={onNext} className="p-2 text-white/70 hover:text-white transition-colors">
              <SkipForward className="w-6 h-6 fill-current" />
            </button>

            <button
              onClick={onToggleRepeat}
              className={`p-2 rounded-full transition-colors ${
                isRepeat ? 'text-white bg-white/10' : 'text-white/40 hover:text-white'
              }`}
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>

          {/* Right Volume */}
          <div className="flex items-center gap-3">
            <button onClick={onToggleMute} className="text-white/40 hover:text-white transition-colors">
              {isMuted || volume === 0 ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-24 accent-white h-1.5 bg-white/10 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
