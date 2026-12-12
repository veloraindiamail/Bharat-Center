import React from 'react';

export const BrandMark: React.FC<{className?: string}> = ({className = 'h-9 w-9'}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="bc-brand-bg" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1D4ED8" />
        <stop offset="55%" stopColor="#0F3585" />
        <stop offset="100%" stopColor="#0A2259" />
      </linearGradient>
      <clipPath id="bc-brand-clip">
        <rect width="64" height="64" rx="16" />
      </clipPath>
    </defs>

    <g clipPath="url(#bc-brand-clip)">
      {/* Deep royal blue rounded square background */}
      <rect width="64" height="64" rx="16" fill="url(#bc-brand-bg)" />

      {/* Subtle Indian Tricolour sweeping ribbon across the mark */}
      <path
        d="M-6 41C11 33 34 22 70 11L70 21C36 32 13 42 -6 49Z"
        fill="#F5931E"
      />
      <path
        d="M-6 49C13 42 36 32 70 21L70 29C36 40 13 49 -6 56Z"
        fill="#FFFFFF"
      />
      <path
        d="M-6 56C13 49 36 40 70 29L70 39C36 49 14 57 -6 64Z"
        fill="#16A34A"
      />

      {/* Bold white geometric B emblem */}
      <text
        x="32"
        y="46.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        fontWeight="800"
        fontSize="41"
        style={{paintOrder: 'stroke', stroke: '#0D2554', strokeWidth: '4px', strokeLinejoin: 'round'}}
      >
        B
      </text>
    </g>

    <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.25" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.5" />
  </svg>
);
