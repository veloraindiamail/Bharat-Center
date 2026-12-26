import React from 'react';

export const BrandMark: React.FC<{className?: string}> = ({
  className = 'h-10 w-auto object-contain',
}) => (
  <img
    src="/logo.png"
    alt="Bharat Center"
    className={className}
  />
);
