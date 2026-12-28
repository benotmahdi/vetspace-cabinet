import React from 'react';

export function BrandMark({ size = 36, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      aria-label="Vet Space"
    >
      <defs>
        <linearGradient id="vs-logo-bg" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="30" fill="url(#vs-logo-bg)" />
      <rect x="49" y="25" width="30" height="78" rx="11" fill="#ffffff" />
      <rect x="25" y="49" width="78" height="30" rx="11" fill="#ffffff" />
      <ellipse cx="64" cy="68.5" rx="9" ry="7" fill="#0f766e" />
      <circle cx="53.5" cy="57.5" r="3.4" fill="#0f766e" />
      <circle cx="60.5" cy="53" r="3.4" fill="#0f766e" />
      <circle cx="67.5" cy="53" r="3.4" fill="#0f766e" />
      <circle cx="74.5" cy="57.5" r="3.4" fill="#0f766e" />
    </svg>
  );
}
