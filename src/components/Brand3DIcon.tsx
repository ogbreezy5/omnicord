import React from 'react';

interface Brand3DIconProps {
  className?: string;
  size?: number;
}

/**
 * High-fidelity 3D Volumetric Audio Icon with specular highlight, 
 * glass bevels, metallic edge depth, and embossed floating music glyph.
 */
export const Brand3DIcon: React.FC<Brand3DIconProps> = ({ className = "w-10 h-10", size = 40 }) => {
  return (
    <div 
      className={`relative flex items-center justify-center shrink-0 group perspective-1000 ${className}`}
      style={{ width: size, height: size }}
    >
      {/* 3D Deep Ambient Shadow with colorful blue reflection */}
      <div 
        className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-blue-700/60 to-cyan-500/40 blur-md transform translate-y-1.5 scale-95 opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300" 
      />

      {/* SVG 3D Model with layered lighting & bevels */}
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="relative transform transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Base 3D Sphere/Squircle Gradient */}
          <radialGradient id="grad3dBase" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="35%" stopColor="#2563EB" />
            <stop offset="70%" stopColor="#1E40AF" />
            <stop offset="100%" stopColor="#0B1536" />
          </radialGradient>

          {/* 3D Outer Bevel Ring (Upper light reflection) */}
          <linearGradient id="bevel3dLight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
            <stop offset="30%" stopColor="#93C5FD" stopOpacity="0.4" />
            <stop offset="70%" stopColor="#1E3A8A" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.8" />
          </linearGradient>

          {/* Inner 3D Glass Dome Highlight */}
          <linearGradient id="glassGloss" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* 3D Floating Note Metallic Gradient */}
          <linearGradient id="noteGold" x1="20%" y1="10%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="30%" stopColor="#E0F2FE" />
            <stop offset="70%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>

          {/* 3D Extrusion Dark Tone */}
          <linearGradient id="noteExtrusion" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          {/* Soundwave Neon Glow */}
          <linearGradient id="neonWave" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>

          {/* Specular Point Light Filter */}
          <filter id="soft3dShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#000000" floodOpacity="0.6" />
          </filter>
          <filter id="note3dDepth" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="2" dy="4" stdDeviation="2.5" floodColor="#051026" floodOpacity="0.8" />
          </filter>
        </defs>

        {/* Outer 3D Cushion Base with 20px radius */}
        <rect
          x="6"
          y="6"
          width="88"
          height="88"
          rx="24"
          fill="url(#grad3dBase)"
        />

        {/* 3D Bevel Rim Highlight & Rim Shadow */}
        <rect
          x="6"
          y="6"
          width="88"
          height="88"
          rx="24"
          stroke="url(#bevel3dLight)"
          strokeWidth="2.5"
        />

        {/* 3D Convex Inner Sphere Shadow (Lower ambient occlusion) */}
        <path
          d="M6 50 C6 76 24 94 50 94 C76 94 94 76 94 50 C94 68 76 86 50 86 C24 86 6 68 6 50 Z"
          fill="#000000"
          fillOpacity="0.45"
        />

        {/* 3D Glass Specular Top Hemisphere Reflection */}
        <ellipse
          cx="50"
          cy="26"
          rx="32"
          ry="14"
          fill="url(#glassGloss)"
        />

        {/* Concentric 3D Acoustic Rings */}
        <circle
          cx="50"
          cy="50"
          r="34"
          stroke="url(#bevel3dLight)"
          strokeWidth="1.2"
          strokeOpacity="0.35"
          strokeDasharray="4 3"
        />

        {/* 3D Extruded Music Note & Wave (Under-layer shadow for 3D extrusion) */}
        <g filter="url(#note3dDepth)">
          {/* Extruded Depth Underlay (Offset in +X +Y) */}
          <path
            d="M39 67 C39 71.5 35 75 30 75 C25 75 21 71.5 21 67 C21 62.5 25 59 30 59 C32 59 34 59.5 35.5 60.5 L35.5 37 L69.5 30 L69.5 59 C69.5 63.5 65.5 67 60.5 67 C55.5 67 51.5 63.5 51.5 59 C51.5 54.5 55.5 51 60.5 51 C62.5 51 64.5 51.5 66 52.5 L66 40 L39 45.5 L39 67 Z"
            fill="url(#noteExtrusion)"
            transform="translate(1.5, 2.5)"
          />

          {/* Front Face 3D Glossy Music Note */}
          <path
            d="M39 67 C39 71.5 35 75 30 75 C25 75 21 71.5 21 67 C21 62.5 25 59 30 59 C32 59 34 59.5 35.5 60.5 L35.5 37 L69.5 30 L69.5 59 C69.5 63.5 65.5 67 60.5 67 C55.5 67 51.5 63.5 51.5 59 C51.5 54.5 55.5 51 60.5 51 C62.5 51 64.5 51.5 66 52.5 L66 40 L39 45.5 L39 67 Z"
            fill="url(#noteGold)"
          />

          {/* Upper Note Beam Top Highlight */}
          <polygon
            points="35.5,37 69.5,30 69.5,33.5 35.5,40.5"
            fill="#FFFFFF"
            fillOpacity="0.85"
          />

          {/* Note Head 3D Specular Dots */}
          <ellipse cx="28" cy="65" rx="3.5" ry="2" fill="#FFFFFF" fillOpacity="0.75" />
          <ellipse cx="58.5" cy="57" rx="3.5" ry="2" fill="#FFFFFF" fillOpacity="0.75" />
        </g>

        {/* 3D Floating Frequency Sparks */}
        <circle cx="78" cy="24" r="2.5" fill="#38BDF8" filter="url(#soft3dShadow)" />
        <circle cx="20" cy="30" r="1.8" fill="#818CF8" />
        <circle cx="82" cy="70" r="1.8" fill="#60A5FA" />
      </svg>
    </div>
  );
};
