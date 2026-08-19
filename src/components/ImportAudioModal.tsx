import React, { useState, useRef } from 'react';
import { 
  X, 
  UploadCloud, 
  Music, 
  Sparkles, 
  CheckCircle2, 
  Loader2,
  HardDrive
} from 'lucide-react';
import { Track } from '../types';
import { saveTrackToOffline } from '../services/offlineStorage';
import confetti from 'canvas-confetti';

interface ImportAudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTrackImported: (track: Track) => void;
}

export const ImportAudioModal: React.FC<ImportAudioModalProps> = ({
  isOpen,
  onClose,
  onTrackImported,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [genre, setGenre] = useState('Electronic / Master');
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    const fileNameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, '');
    setTitle(fileNameWithoutExt);
    setArtist('Local Master Artist');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleImport = async () => {
    if (!file) return;
    setIsProcessing(true);

    try {
      // Create Object URL for audio playback
      const audioBlobUrl = URL.createObjectURL(file);
      const sizeMb = parseFloat((file.size / (1024 * 1024)).toFixed(2));
      const format = file.name.endsWith('.flac') ? 'FLAC' : file.name.endsWith('.wav') ? 'WAV' : 'MP3';

      const newTrack: Track = {
        id: `local-${Date.now()}`,
        title: title || file.name,
        artist: artist || 'Local Master',
        album: 'Offline Device Imports',
        coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
        duration: 195, // default estimated
        primaryPlatform: 'spotify',
        genre: genre,
        releaseYear: 2026,
        bpm: 120,
        key: 'A Minor',
        isDownloaded: true,
        downloadSizeMb: sizeMb,
        downloadDate: new Date().toISOString(),
        audioBlobUrl: audioBlobUrl,
        availablePlatforms: [
          { platform: 'spotify', quality: `Local ${format} Master`, bitrate: 'Lossless HD', format: format as any, isMasterQuality: true },
          { platform: 'deezer', quality: 'Deezer HiFi Match', bitrate: '1411 kbps', format: 'FLAC', isMasterQuality: true },
        ],
      };

      // Save to IndexedDB
      await saveTrackToOffline(newTrack, file);

      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.7 },
      });

      onTrackImported(newTrack);
      onClose();
    } catch (err) {
      console.error('Error importing audio file:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none animate-fade-in">
      <div className="relative w-full max-w-md bg-black/90 border border-white/10 rounded-2xl p-6 shadow-2xl space-y-5 overflow-hidden backdrop-blur-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-white">Import Local Audio File</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drag & Drop Area */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
            dragOver
              ? 'border-blue-500 bg-blue-500/10'
              : file
              ? 'border-blue-500/50 bg-blue-500/10'
              : 'border-white/15 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.flac,.aac,.m4a,.ogg"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileSelect(e.target.files[0]);
              }
            }}
            className="hidden"
          />

          {file ? (
            <>
              <CheckCircle2 className="w-8 h-8 text-blue-400" />
              <div className="text-xs font-bold text-white truncate max-w-xs">{file.name}</div>
              <div className="text-[10px] font-mono text-blue-300">
                {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to Cache
              </div>
            </>
          ) : (
            <>
              <Music className="w-8 h-8 text-white/30" />
              <div className="text-xs font-semibold text-white/80">
                Drag and drop MP3, WAV, or FLAC here
              </div>
              <div className="text-[10px] text-white/40">or click to browse your device</div>
            </>
          )}
        </div>

        {/* Metadata Inputs */}
        <div className="space-y-3">
          <div>
            <label className="text-[11px] font-semibold text-white/70 block mb-1">Song Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Midnight Horizon Master"
              className="w-full px-3 py-2 bg-white/5 rounded-xl text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-white/70 block mb-1">Artist Name</label>
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="e.g. Studio Master"
              className="w-full px-3 py-2 bg-white/5 rounded-xl text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="p-3 bg-white/[0.03] rounded-xl border border-white/5 flex items-center justify-between text-xs">
            <span className="text-white/60 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Loosely™ DSP Enhancement</span>
            </span>
            <span className="text-blue-300 font-bold text-[10px]">Auto-Optimized</span>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white/40 hover:text-white"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={!file || isProcessing}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md disabled:opacity-50"
          >
            {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <HardDrive className="w-3.5 h-3.5" />}
            <span>{isProcessing ? 'Saving to Storage...' : 'Save & Cache Offline'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
