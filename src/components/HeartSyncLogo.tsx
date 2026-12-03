import React from 'react';

interface HeartSyncLogoProps {
  size?: number;
  className?: string;
}

export const HeartSyncLogo: React.FC<HeartSyncLogoProps> = ({ size = 64, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="HeartSync AI logo: a heart gently supported by two abstract hands"
    >
      {/* Lavender Mist ambient halo */}
      <circle cx="40" cy="40" r="37" fill="#EAE8F7" />

      {/* Stylised heart in Lavender Accent & Deep Slate-Indigo */}
      <path
        d="M40 47.5C40 47.5 24.5 37.9 24.5 26.8C24.5 21.9 28.4 18 33.2 18C36.1 18 38.6 19.5 40 21.7C41.4 19.5 43.9 18 46.8 18C51.6 18 55.5 21.9 55.5 26.8C55.5 37.9 40 47.5 40 47.5Z"
        fill="#B9B3E6"
        stroke="#4A437A"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Left abstract cradling hand */}
      <path
        d="M16 42C16 49.5 20.5 56.5 28.5 60.2C32.5 62 36.2 62.5 39.2 62.5"
        stroke="#4A437A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M19.5 37.5C19.5 44 23.5 50.2 31 53.6C33.8 54.9 36.6 55.5 38.8 55.6"
        stroke="#739E82"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Right abstract cradling hand */}
      <path
        d="M64 42C64 49.5 59.5 56.5 51.5 60.2C47.5 62 43.8 62.5 40.8 62.5"
        stroke="#4A437A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M60.5 37.5C60.5 44 56.5 50.2 49 53.6C46.2 54.9 43.4 55.5 41.2 55.6"
        stroke="#739E82"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
};
