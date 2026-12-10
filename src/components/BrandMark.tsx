import React from 'react';

export const BrandMark: React.FC<{className?: string}> = ({className = 'h-9 w-9'}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="bc-brand-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="60%" stopColor="#1E3A8A" />
        <stop offset="100%" stopColor="#2563EB" />
      </linearGradient>
      <linearGradient id="bc-brand-ring" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.12" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#bc-brand-bg)" />
    <rect x="6" y="6" width="52" height="52" rx="11" stroke="url(#bc-brand-ring)" strokeWidth="1.5" />
    <path
      d="M21 20H34C37.8 20 40.8 22.4 40.8 25.6C40.8 27.9 39.2 29.9 36.9 30.8C39.8 31.6 42 33.9 42 36.9C42 40.5 38.8 43.5 34.6 43.5H21V20Z"
      stroke="#FFFFFF"
      strokeWidth="3.4"
      strokeLinejoin="round"
    />
    <path d="M21 31.3H34.5" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
    <circle cx="46.5" cy="18.5" r="3.6" fill="#F59E0B" />
    <circle cx="46.5" cy="27" r="2.2" fill="#60A5FA" />
  </svg>
);
