export type StreamingPlatform = 'spotify' | 'deezer' | 'itunes' | 'audiomack' | 'tidal' | 'soundcloud';

export interface PlatformConfig {
  id: StreamingPlatform;
  name: string;
  badgeName: string;
  color: string;
  bgLight: string;
  borderColor: string;
  iconName: string;
  maxQuality: string;
  defaultBitrate: string;
  format: 'FLAC' | 'AAC' | 'MP3' | 'ALAC';
  description: string;
  connected: boolean;
  userHandle?: string;
  syncedSongsCount: number;
}

export interface PlatformAvailability {
  platform: StreamingPlatform;
  quality: string;
  bitrate: string;
  format: 'FLAC' | 'AAC' | 'MP3' | 'ALAC' | 'Loosely HD';
  isMasterQuality: boolean;
  streamUrl?: string;
}

export interface LyricLine {
  time: number;
  text: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  duration: number; // in seconds
  primaryPlatform: StreamingPlatform;
  availablePlatforms: PlatformAvailability[];
  genre: string;
  releaseYear: number;
  bpm: number;
  key: string;
  synthesizerStyle?: 'afrobeat' | 'lofi' | 'synthwave' | 'hiphop' | 'acoustic' | 'dance' | 'ambient' | 'jazz';
  lyrics?: LyricLine[];
  isDownloaded?: boolean;
  downloadSizeMb?: number;
  downloadDate?: string;
  playCount?: number;
  isFavorite?: boolean;
  audioBlobUrl?: string;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  tracks: Track[];
  sourcePlatforms: StreamingPlatform[];
  isOfflineAvailable?: boolean;
  createdBy: string;
  createdAt: string;
  totalDuration?: number;
}

export interface LooselyAudioSettings {
  enabled: boolean;
  preset: 'studio_master' | 'spatial_3d' | 'acoustic_warmth' | 'club_bass' | 'vocal_clarity' | 'custom';
  losslessHarmonicExciter: boolean;
  harmonicExciterLevel: number; // 0 to 100
  dynamicRangeExpansion: number; // 0 to 100
  spatialWidth: number; // 0 to 200 (100 is normal stereo)
  binauralVirtualizer: boolean;
  bassBoostDb: number; // 0 to 12 dB
  trebleAirDb: number; // 0 to 12 dB
  tubeWarmth: number; // 0 to 100
  crossfadeDuration: number; // 0 to 10s
  smartBestPlatformSelect: boolean;
  eqBands: {
    sub: number;    // 60Hz (-12 to +12dB)
    bass: number;   // 170Hz
    lowMid: number; // 450Hz
    mid: number;    // 1kHz
    highMid: number;// 3kHz
    treble: number; // 8kHz
    air: number;    // 16kHz
  };
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isGoogleLinked: boolean;
  googleAccessToken?: string;
  storageLimitMb: number;
  storageUsedMb: number;
  offlineOnlyMode: boolean;
  connectedPlatforms: Record<StreamingPlatform, {
    connected: boolean;
    username: string;
    tier: string;
    tracksCount: number;
    lastSynced: string;
  }>;
}

export type ActiveTab = 'home' | 'search' | 'library' | 'offline' | 'loosely' | 'platforms' | 'playlist' | 'artist' | 'now-playing';
