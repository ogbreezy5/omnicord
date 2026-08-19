import React, { useState } from 'react';
import { 
  Sparkles, 
  Sliders, 
  Headphones, 
  Zap, 
  Layers, 
  ShieldCheck, 
  Volume2, 
  RotateCcw, 
  Activity, 
  Compass, 
  Cpu,
  Radio,
  Disc,
  Music2,
  Flame
} from 'lucide-react';
import { LooselyAudioSettings, Track } from '../types';
import { AudioVisualizer } from './AudioVisualizer';
import { audioEngine } from '../services/audioEngine';

interface LooselyStudioProps {
  settings: LooselyAudioSettings;
  onUpdateSettings: (settings: Partial<LooselyAudioSettings>) => void;
  onResetSettings: () => void;
  currentTrack: Track | null;
  isPlaying: boolean;
}

export const LooselyStudio: React.FC<LooselyStudioProps> = ({
  settings,
  onUpdateSettings,
  onResetSettings,
  currentTrack,
  isPlaying,
}) => {
  const [abMode, setAbMode] = useState<'loosely' | 'bypass'>('loosely');

  const handleToggleAB = (mode: 'loosely' | 'bypass') => {
    setAbMode(mode);
    if (mode === 'bypass') {
      audioEngine.applyLooselySettings({ ...settings, enabled: false });
    } else {
      audioEngine.applyLooselySettings({ ...settings, enabled: true });
    }
  };

  const handleEQChange = (band: keyof LooselyAudioSettings['eqBands'], value: number) => {
    const newBands = { ...settings.eqBands, [band]: value };
    onUpdateSettings({ eqBands: newBands, preset: 'custom' });
  };

  const presets: Array<{ id: LooselyAudioSettings['preset']; name: string; desc: string; icon: React.ReactNode }> = [
    { 
      id: 'studio_master', 
      name: 'Reference Studio Master', 
      desc: 'Transparent linear phase response with subtle upper-harmonic excitation for studio monitoring accuracy.',
      icon: <ShieldCheck className="w-4 h-4 text-cyan-400" />
    },
    { 
      id: 'spatial_3d', 
      name: '3D Spatial Soundstage', 
      desc: 'Binaural psychoacoustic stereo widening with simulated multi-speaker concert acoustic reflections.',
      icon: <Headphones className="w-4 h-4 text-indigo-400" />
    },
    { 
      id: 'acoustic_warmth', 
      name: 'Vacuum Tube Warmth', 
      desc: 'Injects 2nd-order analog tape harmonics and gentle analog saturation to soften digital harshness.',
      icon: <Zap className="w-4 h-4 text-amber-400" />
    },
    { 
      id: 'club_bass', 
      name: 'Club Subwoofer Dynamic', 
      desc: 'Sub-harmonic frequency synthesizer pushing 40-80Hz sub-bass with dynamic transient punch.',
      icon: <Activity className="w-4 h-4 text-rose-400" />
    },
    { 
      id: 'vocal_clarity', 
      name: 'Crystal Vocal & Air', 
      desc: 'Expands 3kHz presence and 16kHz air frequencies to lift lead vocals above the mix.',
      icon: <Sparkles className="w-4 h-4 text-emerald-400" />
    },
  ];

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-8 select-none">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-black/40 border border-white/5 p-6 lg:p-8 backdrop-blur-xl shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-mono font-bold">
                PATENT-PENDING DSP
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-white/70 border border-white/10 text-xs font-mono font-bold">
                MULTI-PLATFORM ACCELERATOR
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              Loosely™ Acoustic Studio
              <Sparkles className="w-6 h-6 text-blue-300 animate-spin-slow" />
            </h1>
            <p className="text-sm text-white/60 leading-relaxed">
              Loosely technology performs real-time psychoacoustic harmonic reconstruction, dynamic range expansion, and 3D binaural spatialization. It takes compressed audio from Spotify, Audiomack, or Apple Music and elevates it to studio master fidelity.
            </p>
          </div>

          {/* Master Enable + A/B Switcher */}
          <div className="bg-white/[0.03] p-4 rounded-xl border border-white/5 flex flex-col gap-3 shrink-0">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-bold text-white/80">Engine Master:</span>
              <button
                onClick={() => onUpdateSettings({ enabled: !settings.enabled })}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow-md ${
                  settings.enabled
                    ? 'bg-blue-600 hover:bg-blue-500 text-white'
                    : 'bg-white/5 text-white/40'
                }`}
              >
                {settings.enabled ? 'ACTIVE (HD)' : 'BYPASSED'}
              </button>
            </div>

            {/* Live A/B Comparison Buttons */}
            <div className="pt-2 border-t border-white/5 flex items-center gap-1 bg-black/40 p-1 rounded-xl">
              <button
                onClick={() => handleToggleAB('loosely')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                  abMode === 'loosely'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-sm'
                    : 'text-white/40 hover:text-white'
                }`}
              >
                Loosely HD
              </button>
              <button
                onClick={() => handleToggleAB('bypass')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                  abMode === 'bypass'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
                    : 'text-white/40 hover:text-white'
                }`}
              >
                Standard MP3
              </button>
            </div>
          </div>
        </div>

        {/* Live Audio Visualizer Spectrum Bar */}
        <div className="mt-6 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between text-xs text-white/40 font-mono mb-2">
            <span>Real-Time Output Frequency Analysis</span>
            <span>{currentTrack ? `Analyzing: ${currentTrack.title} (${currentTrack.bpm} BPM)` : 'Ready'}</span>
          </div>
          <AudioVisualizer isPlaying={isPlaying} color="#3b82f6" mode="bars" height={50} />
        </div>
      </div>

      {/* Preset Selector Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-400" />
            Loosely™ Acoustic Presets
          </h2>
          <button
            onClick={onResetSettings}
            className="flex items-center gap-1 text-xs text-white/40 hover:text-white hover:underline transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Reference Default</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {presets.map((p) => {
            const isSelected = settings.preset === p.id;
            return (
              <button
                key={p.id}
                onClick={() => {
                  if (p.id === 'studio_master') {
                    onUpdateSettings({
                      preset: 'studio_master',
                      spatialWidth: 120,
                      tubeWarmth: 25,
                      bassBoostDb: 2.0,
                      trebleAirDb: 3.0,
                      losslessHarmonicExciter: true,
                      eqBands: { sub: 1.5, bass: 1.0, lowMid: 0, mid: 0.5, highMid: 1.5, treble: 2.5, air: 3.5 }
                    });
                  } else if (p.id === 'spatial_3d') {
                    onUpdateSettings({
                      preset: 'spatial_3d',
                      spatialWidth: 175,
                      binauralVirtualizer: true,
                      dynamicRangeExpansion: 70,
                      eqBands: { sub: 2.0, bass: 1.5, lowMid: -1.0, mid: 1.0, highMid: 3.0, treble: 4.0, air: 5.0 }
                    });
                  } else if (p.id === 'acoustic_warmth') {
                    onUpdateSettings({
                      preset: 'acoustic_warmth',
                      tubeWarmth: 65,
                      bassBoostDb: 3.5,
                      spatialWidth: 130,
                      eqBands: { sub: 3.5, bass: 4.0, lowMid: 2.0, mid: 1.0, highMid: -0.5, treble: 1.0, air: 2.0 }
                    });
                  } else if (p.id === 'club_bass') {
                    onUpdateSettings({
                      preset: 'club_bass',
                      bassBoostDb: 6.0,
                      dynamicRangeExpansion: 85,
                      eqBands: { sub: 6.0, bass: 5.0, lowMid: 1.0, mid: -1.0, highMid: 2.0, treble: 3.0, air: 4.0 }
                    });
                  } else if (p.id === 'vocal_clarity') {
                    onUpdateSettings({
                      preset: 'vocal_clarity',
                      trebleAirDb: 5.5,
                      spatialWidth: 140,
                      eqBands: { sub: 0, bass: -1.0, lowMid: 0.5, mid: 3.0, highMid: 5.0, treble: 4.5, air: 6.0 }
                    });
                  }
                }}
                className={`p-4 rounded-xl text-left transition-all border flex flex-col justify-between h-36 ${
                  isSelected
                    ? 'bg-blue-950/40 border-blue-500 text-white shadow-xl ring-1 ring-blue-500/30'
                    : 'bg-white/[0.03] border-white/5 text-white/80 hover:bg-white/[0.07] hover:border-white/10'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="p-1.5 rounded-lg bg-white/5 border border-white/5">{p.icon}</span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                    )}
                  </div>
                  <div className="font-bold text-xs leading-snug">{p.name}</div>
                </div>
                <div className="text-[10px] text-white/40 line-clamp-2 mt-2 leading-relaxed">{p.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main DSP Controls & 7-Band Parametric EQ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 7-Band Parametric Equalizer (7 Cols) */}
        <div className="lg:col-span-7 bg-black/40 border border-white/5 rounded-2xl p-6 backdrop-blur-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-400" />
                7-Band Precision Studio Equalizer
              </h3>
              <p className="text-[11px] text-white/40">Zero-latency minimum phase biquad filters</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-white/70 border border-white/5">
              -12dB to +12dB
            </span>
          </div>

          {/* Equalizer Sliders Strip */}
          <div className="grid grid-cols-7 gap-2 pt-4 pb-2 items-end justify-items-center h-52">
            {[
              { key: 'sub', label: '60 Hz', bandName: 'Sub' },
              { key: 'bass', label: '170 Hz', bandName: 'Bass' },
              { key: 'lowMid', label: '450 Hz', bandName: 'Low-Mid' },
              { key: 'mid', label: '1.0 kHz', bandName: 'Mid' },
              { key: 'highMid', label: '3.0 kHz', bandName: 'High-Mid' },
              { key: 'treble', label: '8.0 kHz', bandName: 'Treble' },
              { key: 'air', label: '16 kHz', bandName: 'Air' },
            ].map((band) => {
              const val = settings.eqBands[band.key as keyof LooselyAudioSettings['eqBands']];
              return (
                <div key={band.key} className="flex flex-col items-center gap-2 h-full justify-between">
                  <span className="text-[10px] font-mono text-blue-300 font-bold">
                    {val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1)}
                  </span>
                  
                  {/* Vertical Range input */}
                  <div className="relative h-32 flex items-center justify-center">
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      step="0.5"
                      value={val}
                      onChange={(e) => handleEQChange(band.key as any, parseFloat(e.target.value))}
                      className="w-28 -rotate-90 origin-center accent-blue-500 bg-white/10 h-1.5 rounded cursor-pointer"
                    />
                  </div>

                  <div className="text-center">
                    <div className="text-[10px] font-bold text-white/80">{band.bandName}</div>
                    <div className="text-[9px] font-mono text-white/40">{band.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Psychoacoustic & Loosely Hardware Sliders (5 Cols) */}
        <div className="lg:col-span-5 bg-black/40 border border-white/5 rounded-2xl p-6 backdrop-blur-xl space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-400" />
              Psychoacoustic Modules
            </h3>
            <span className="text-[10px] text-blue-400 font-mono">Loosely v4.8</span>
          </div>

          <div className="space-y-4">
            {/* 3D Spatial Width */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/80 font-semibold flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-blue-400" />
                  <span>3D Binaural Soundstage Width</span>
                </span>
                <span className="font-mono text-blue-300 font-bold">{settings.spatialWidth}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="200"
                value={settings.spatialWidth}
                onChange={(e) => onUpdateSettings({ spatialWidth: parseInt(e.target.value), preset: 'custom' })}
                className="w-full accent-blue-500 h-1.5 bg-white/10 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-white/40 font-mono">
                <span>Mono Focus (50%)</span>
                <span>Normal (100%)</span>
                <span>Surround (200%)</span>
              </div>
            </div>

            {/* Lossless Harmonic Reconstruction Exciter */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/80 font-semibold flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Analog Tube Warmth & Harmonics</span>
                </span>
                <span className="font-mono text-amber-300 font-bold">{settings.tubeWarmth}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.tubeWarmth}
                onChange={(e) => onUpdateSettings({ tubeWarmth: parseInt(e.target.value), preset: 'custom' })}
                className="w-full accent-amber-400 h-1.5 bg-white/10 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-white/40 font-mono">
                <span>Pure Digital (0%)</span>
                <span>Warm Tape (50%)</span>
                <span>Tube Saturated (100%)</span>
              </div>
            </div>

            {/* Dynamic Range Expander */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/80 font-semibold flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-blue-400" />
                  <span>Dynamic Range Transient Punch</span>
                </span>
                <span className="font-mono text-blue-300 font-bold">{settings.dynamicRangeExpansion}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.dynamicRangeExpansion}
                onChange={(e) => onUpdateSettings({ dynamicRangeExpansion: parseInt(e.target.value), preset: 'custom' })}
                className="w-full accent-blue-500 h-1.5 bg-white/10 rounded-lg cursor-pointer"
              />
            </div>

            {/* Smart Best Quality Resolver */}
            <div className="pt-3 border-t border-white/5 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white">Auto-Select Best Quality Stream</div>
                <div className="text-[10px] text-white/40">Picks Deezer FLAC or Apple ALAC over 320kbps MP3 automatically</div>
              </div>
              <input
                type="checkbox"
                checked={settings.smartBestPlatformSelect}
                onChange={(e) => onUpdateSettings({ smartBestPlatformSelect: e.target.checked })}
                className="w-4 h-4 accent-blue-500 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
