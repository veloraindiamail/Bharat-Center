import React from 'react';
import type {CategorySlug} from '../data/mockCatalogue';

interface ServiceCategoryIconProps {
  slug: CategorySlug;
  size?: 'sm' | 'pill' | 'md' | 'lg';
}

/**
 * Custom rounded-square / circular vector icon badges for each of the 5 approved MVP services.
 * Clean private fintech graphics — no government seals or emblems.
 */
export const ServiceCategoryIcon: React.FC<ServiceCategoryIconProps> = ({slug, size = 'lg'}) => {
  const boxSize =
    size === 'lg'
      ? 'h-12 w-12 rounded-2xl'
      : size === 'md'
        ? 'h-10 w-10 rounded-xl'
        : size === 'pill'
          ? 'h-9 w-9 rounded-full'
          : 'h-8 w-8 rounded-lg';
  const svgSize =
    size === 'lg'
      ? 'h-6 w-6'
      : size === 'md'
        ? 'h-5 w-5'
        : size === 'pill'
          ? 'h-[18px] w-[18px]'
          : 'h-4 w-4';

  switch (slug) {
    case 'pan-card':
      // Miniature ID / credit-card style vector graphic with royal blue gradient badge
      return (
        <div
          aria-hidden="true"
          className={`${boxSize} flex shrink-0 items-center justify-center bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#1E3A8A] text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/25`}
        >
          <svg viewBox="0 0 24 24" fill="none" className={svgSize}>
            <rect x="2.5" y="4.5" width="19" height="15" rx="2.75" stroke="currentColor" strokeWidth="1.8" />
            <rect x="5.2" y="8" width="4.4" height="5.2" rx="1" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.3" />
            <path d="M12.2 9H18.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M12.2 12.2H17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeOpacity="0.85" />
            <path d="M5.5 16.2H11.5" stroke="#FCD34D" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'voter-id':
      // Ballot / verified identity card vector with emerald/teal gradient badge
      return (
        <div
          aria-hidden="true"
          className={`${boxSize} flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-500 via-teal-600 to-teal-700 text-white shadow-md shadow-teal-600/25 ring-1 ring-inset ring-white/25`}
        >
          <svg viewBox="0 0 24 24" fill="none" className={svgSize}>
            <path
              d="M4 11.5H20V18.5C20 19.6 19.1 20.5 18 20.5H6C4.9 20.5 4 19.6 4 18.5V11.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M7.5 11.5V5.2C7.5 4.4 8.2 3.8 9 3.8H15C15.8 3.8 16.5 4.4 16.5 5.2V11.5" stroke="currentColor" strokeWidth="1.7" />
            <path d="M9.8 7.8L11.4 9.3L14.5 6.3" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8.5 15.5H15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.85" />
          </svg>
        </div>
      );

    case 'passport':
      // Globe / passport booklet vector with deep indigo gradient badge
      return (
        <div
          aria-hidden="true"
          className={`${boxSize} flex shrink-0 items-center justify-center bg-gradient-to-br from-[#4F46E5] via-[#3730A3] to-[#0F172A] text-white shadow-md shadow-indigo-700/30 ring-1 ring-inset ring-white/25`}
        >
          <svg viewBox="0 0 24 24" fill="none" className={svgSize}>
            <rect x="5" y="3" width="14" height="18" rx="2.4" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="12" cy="10.8" r="3.8" stroke="currentColor" strokeWidth="1.5" />
            <ellipse cx="12" cy="10.8" rx="1.8" ry="3.8" stroke="currentColor" strokeWidth="1.3" />
            <path d="M8.3 10.8H15.7" stroke="currentColor" strokeWidth="1.3" />
            <path d="M8.8 17.5H15.2" stroke="#93C5FD" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'pf-epfo':
      // Shield / savings vault icon with amber/gold gradient badge
      return (
        <div
          aria-hidden="true"
          className={`${boxSize} flex shrink-0 items-center justify-center bg-gradient-to-br from-[#F59E0B] via-[#D97706] to-[#B45309] text-white shadow-md shadow-amber-600/25 ring-1 ring-inset ring-white/30`}
        >
          <svg viewBox="0 0 24 24" fill="none" className={svgSize}>
            <path
              d="M12 3L19 5.8V11.8C19 16.2 16 19.8 12 21C8 19.8 5 16.2 5 11.8V5.8L12 3Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="11.5" r="3.1" stroke="currentColor" strokeWidth="1.5" />
            <path d="M12 10.2V12.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M10.7 11.5H13.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'gst':
      // Tax receipt / percentage vector with purple/violet gradient badge
      return (
        <div
          aria-hidden="true"
          className={`${boxSize} flex shrink-0 items-center justify-center bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 text-white shadow-md shadow-purple-600/25 ring-1 ring-inset ring-white/25`}
        >
          <svg viewBox="0 0 24 24" fill="none" className={svgSize}>
            <path
              d="M5.5 4.2C5.5 3.5 6 3 6.7 3H17.3C18 3 18.5 3.5 18.5 4.2V20.5L15.8 18.8L13.3 20.5L10.7 18.8L8.2 20.5L5.5 18.8V4.2Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M9.2 14.3L14.8 8.7" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="9.6" cy="9.1" r="1.2" fill="currentColor" />
            <circle cx="14.4" cy="13.9" r="1.2" fill="currentColor" />
          </svg>
        </div>
      );
  }
};
