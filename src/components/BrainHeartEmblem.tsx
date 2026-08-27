import React from 'react';

export const BrainHeartEmblem: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} flex-shrink-0 drop-shadow-md`}
    >
      <defs>
        {/* Golden metallic gradient */}
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="35%" stopColor="#fbbf24" />
          <stop offset="70%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>

        {/* Deep teal inner glow */}
        <linearGradient id="tealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0d9488" />
          <stop offset="50%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#115e59" />
        </linearGradient>

        {/* Heart golden radiant */}
        <linearGradient id="heartGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="40%" stopColor="#fde047" />
          <stop offset="80%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>

      {/* Floating ambient decorative sparks & little hearts */}
      <path
        d="M20 18 C19 16 16 16 16 18 C16 20 20 23 20 23 C20 23 24 20 24 18 C24 16 21 16 20 18 Z"
        fill="url(#goldGrad)"
        opacity="0.85"
      />
      <path
        d="M80 20 C79 18 76 18 76 20 C76 22 80 25 80 25 C80 25 84 22 84 20 C84 18 81 18 80 20 Z"
        fill="url(#goldGrad)"
        opacity="0.85"
      />
      <circle cx="15" cy="50" r="1.5" fill="#fde047" opacity="0.7" />
      <circle cx="85" cy="48" r="1.5" fill="#fde047" opacity="0.7" />

      {/* Left Brain Hemisphere Silhouette */}
      <path
        d="M48 24 C40 22 30 25 26 33 C22 41 24 50 25 56 C26 62 30 72 38 76 C42 78 46 76 48 74"
        stroke="url(#goldGrad)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#064e3b"
        fillOpacity="0.6"
      />
      {/* Left hemisphere inner gyri details */}
      <path
        d="M33 34 C30 38 32 44 38 46 C42 47 43 53 38 56 C33 59 34 66 40 68"
        stroke="url(#goldGrad)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />

      {/* Right Brain Hemisphere Silhouette */}
      <path
        d="M52 24 C60 22 70 25 74 33 C78 41 76 50 75 56 C74 62 70 72 62 76 C58 78 54 76 52 74"
        stroke="url(#goldGrad)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#064e3b"
        fillOpacity="0.6"
      />
      {/* Right hemisphere inner gyri details */}
      <path
        d="M67 34 C70 38 68 44 62 46 C58 47 57 53 62 56 C67 59 66 66 60 68"
        stroke="url(#goldGrad)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />

      {/* Stem / Base connection */}
      <path
        d="M44 76 C44 82 48 86 50 86 C52 86 56 82 56 76"
        stroke="url(#goldGrad)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {/* Radiant ECG / Vital Pulse wave line spanning across */}
      <path
        d="M8 50 L26 50 L30 45 L35 56 L40 43 L45 53 L50 50 L55 50 L60 42 L65 57 L70 46 L74 50 L92 50"
        stroke="url(#goldGrad)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.95"
      />

      {/* Central Golden Heart Emblem */}
      <path
        d="M50 42 C48 37 41 37 39 42 C36 48 44 56 50 62 C56 56 64 48 61 42 C59 37 52 37 50 42 Z"
        fill="url(#heartGold)"
        stroke="#78350f"
        strokeWidth="1.2"
        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))"
      />
    </svg>
  );
};
