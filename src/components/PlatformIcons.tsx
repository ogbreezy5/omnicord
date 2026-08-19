import React from 'react';
import { StreamingPlatform } from '../types';

interface PlatformIconProps {
  platform: StreamingPlatform | 'all' | string;
  className?: string;
  size?: number;
}

/**
 * Official vector brand icons for Spotify, Deezer, Apple Music, Audiomack, Tidal
 */
export const SpotifyIcon: React.FC<{ className?: string; size?: number }> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    fill="currentColor"
    aria-label="Spotify"
  >
    <path
      fill="#1DB954"
      d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0z"
    />
    <path
      fill="#000000"
      d="M17.498 17.382c-.22.36-.688.472-1.047.253-2.868-1.752-6.48-2.15-10.734-1.177-.412.095-.82-.162-.914-.575-.094-.413.163-.82.576-.914 4.654-1.064 8.647-.611 11.866 1.365.36.22.472.688.253 1.048zm1.398-3.11c-.276.448-.86.59-1.308.314-3.284-2.018-8.29-2.604-12.176-1.424-.504.153-1.038-.135-1.192-.64-.153-.504.136-1.037.64-1.191 4.444-1.35 9.957-.698 13.722 1.633.448.276.59.86.314 1.308zm.12-3.243c-3.937-2.338-10.435-2.554-14.208-1.408-.604.183-1.246-.162-1.43-.765-.183-.603.163-1.245.766-1.428 4.333-1.316 11.51-1.064 16.036 1.621.543.322.72 1.026.398 1.569-.322.542-1.025.72-1.562.411z"
    />
  </svg>
);

export const DeezerIcon: React.FC<{ className?: string; size?: number }> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    aria-label="Deezer"
  >
    <rect width="24" height="24" rx="5" fill="#A238FF" />
    {/* Equalizer bars representing Deezer audio spectrum */}
    <rect x="3.5" y="14" width="2.5" height="5" rx="1.25" fill="#FFFFFF" />
    <rect x="7.5" y="10" width="2.5" height="9" rx="1.25" fill="#FFFFFF" />
    <rect x="11.5" y="5.5" width="2.5" height="13.5" rx="1.25" fill="#FFFFFF" />
    <rect x="15.5" y="8" width="2.5" height="11" rx="1.25" fill="#FFFFFF" />
    <rect x="19.5" y="12" width="2.5" height="7" rx="1.25" fill="#FFFFFF" />
  </svg>
);

export const AppleMusicIcon: React.FC<{ className?: string; size?: number }> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    aria-label="Apple Music"
  >
    <defs>
      <linearGradient id="appleMusicGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FA2D55" />
        <stop offset="100%" stopColor="#892FE8" />
      </linearGradient>
    </defs>
    <rect width="24" height="24" rx="5.5" fill="url(#appleMusicGrad)" />
    <path
      fill="#FFFFFF"
      d="M17.2 6.8c-.28-.2-.68-.26-1.02-.15l-6.8 2.05c-.46.14-.78.56-.78 1.04v6.86c-.52-.36-1.16-.56-1.85-.56-1.52 0-2.75 1.07-2.75 2.4s1.23 2.4 2.75 2.4 2.75-1.07 2.75-2.4v-6.32l6.2-1.87v4.63c-.52-.36-1.16-.56-1.85-.56-1.52 0-2.75 1.07-2.75 2.4s1.23 2.4 2.75 2.4 2.75-1.07 2.75-2.4V7.5c0-.32-.14-.54-.4-.7z"
    />
  </svg>
);

export const AudiomackIcon: React.FC<{ className?: string; size?: number }> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    aria-label="Audiomack"
  >
    <rect width="24" height="24" rx="5" fill="#FFA200" />
    {/* Audiomack signature chevron and waveform frequency logo */}
    <g fill="#000000">
      <path d="M4.5 13.8L8.2 12l-3.7-1.8v3.6zm4.8 1.3L13.8 12l-4.5-3.1v6.2zm5.7-8.1v10l4.5-5-4.5-5z" />
    </g>
  </svg>
);

export const TidalIcon: React.FC<{ className?: string; size?: number }> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    aria-label="Tidal"
  >
    <rect width="24" height="24" rx="5" fill="#000000" />
    <g fill="#00FFFF">
      {/* 4 Diamonds of Tidal Master Logo */}
      <polygon points="6,9 9,6 12,9 9,12" />
      <polygon points="12,9 15,6 18,9 15,12" />
      <polygon points="9,12 12,9 15,12 12,15" />
      <polygon points="9,18 12,15 15,18 12,21" />
    </g>
  </svg>
);

export const AllPlatformsIcon: React.FC<{ className?: string; size?: number }> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </svg>
);

export const OfficialPlatformIcon: React.FC<PlatformIconProps> = ({ platform, className = "w-4 h-4", size }) => {
  switch (platform) {
    case 'spotify':
      return <SpotifyIcon className={className} size={size} />;
    case 'deezer':
      return <DeezerIcon className={className} size={size} />;
    case 'itunes':
      return <AppleMusicIcon className={className} size={size} />;
    case 'audiomack':
      return <AudiomackIcon className={className} size={size} />;
    case 'tidal':
      return <TidalIcon className={className} size={size} />;
    case 'all':
    default:
      return <AllPlatformsIcon className={className} size={size} />;
  }
};
