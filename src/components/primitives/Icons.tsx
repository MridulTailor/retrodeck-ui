import React from 'react';

export interface IconProps {
  size?: number;
  className?: string;
}

export const PrevIcon: React.FC<IconProps> = ({ size = 9, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className} aria-hidden="true">
    <rect x="1" y="2" width="2" height="8" />
    <polygon points="10.5,2 4,6 10.5,10" />
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({ size = 9, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className} aria-hidden="true">
    <polygon points="3,1.5 10.5,6 3,10.5" />
  </svg>
);

export const PauseIcon: React.FC<IconProps> = ({ size = 9, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className} aria-hidden="true">
    <rect x="2.5" y="2" width="2.5" height="8" />
    <rect x="7" y="2" width="2.5" height="8" />
  </svg>
);

export const StopIcon: React.FC<IconProps> = ({ size = 9, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className} aria-hidden="true">
    <rect x="2.5" y="2.5" width="7" height="7" />
  </svg>
);

export const NextIcon: React.FC<IconProps> = ({ size = 9, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className} aria-hidden="true">
    <polygon points="1.5,2 8,6 1.5,10" />
    <rect x="9" y="2" width="2" height="8" />
  </svg>
);

export const EjectIcon: React.FC<IconProps> = ({ size = 9, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className} aria-hidden="true">
    <polygon points="6,2 10.5,7 1.5,7" />
    <rect x="2" y="8.5" width="8" height="1.8" />
  </svg>
);

export const ShuffleIcon: React.FC<IconProps> = ({ size = 12, className }) => (
  <svg width={size} height={size} viewBox="0 0 16 14" fill="currentColor" className={className} aria-hidden="true">
    <text x="1" y="7" fontSize="6.5" fontWeight="900" fontFamily="Tahoma, sans-serif">1</text>
    <text x="5.5" y="12" fontSize="6.5" fontWeight="900" fontFamily="Tahoma, sans-serif">2</text>
    <text x="10" y="9.5" fontSize="6.5" fontWeight="900" fontFamily="Tahoma, sans-serif">3</text>
    <path d="M5 3 H12 L10 1 M12 3 L10 5" stroke="currentColor" strokeWidth="1.1" fill="none" />
  </svg>
);

export const RepeatIcon: React.FC<IconProps> = ({ size = 11, className }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M3.5 5.5 A4 4 0 1 1 5.5 10.5" strokeLinecap="round" />
    <polygon points="2.5,3.5 5.8,4.2 3.2,6.8" fill="currentColor" stroke="none" />
  </svg>
);

export const PulseBadgeIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="wcAmberPrismGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffe14d" />
        <stop offset="50%" stopColor="#ff8800" />
        <stop offset="100%" stopColor="#e62e00" />
      </linearGradient>
    </defs>
    <polygon
      points="8,1.5 14.5,8 8,14.5 1.5,8"
      fill="url(#wcAmberPrismGrad)"
      stroke="#231208"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
    <rect x="6.5" y="5" width="3" height="6" fill="#fff7d6" opacity="0.9" rx="0.5" />
  </svg>
);

export const FolderIcon: React.FC<IconProps> = ({ size = 10, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2" className={className} aria-hidden="true">
    <path d="M1.5 3h3l1.2 1.2H10.5v5.3h-9z" fill="rgba(255,255,255,0.4)" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ size = 9, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className} aria-hidden="true">
    <rect x="5" y="2" width="2" height="8" />
    <rect x="2" y="5" width="8" height="2" />
  </svg>
);

export const MinusIcon: React.FC<IconProps> = ({ size = 9, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className} aria-hidden="true">
    <rect x="2" y="5" width="8" height="2" />
  </svg>
);

export const ListIcon: React.FC<IconProps> = ({ size = 9, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className} aria-hidden="true">
    <rect x="2" y="2.5" width="8" height="1.5" />
    <rect x="2" y="5.2" width="8" height="1.5" />
    <rect x="2" y="8" width="8" height="1.5" />
  </svg>
);

export const MiscIcon: React.FC<IconProps> = ({ size = 9, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className} aria-hidden="true">
    <circle cx="6" cy="6" r="1.4" />
    <circle cx="6" cy="2.5" r="1" />
    <circle cx="6" cy="9.5" r="1" />
    <circle cx="2.5" cy="6" r="1" />
    <circle cx="9.5" cy="6" r="1" />
  </svg>
);

export const ChevronUpIcon: React.FC<IconProps> = ({ size = 7, className }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" fill="currentColor" className={className} aria-hidden="true">
    <polygon points="5,2 9,7.5 1,7.5" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ size = 7, className }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" fill="currentColor" className={className} aria-hidden="true">
    <polygon points="1,2.5 9,2.5 5,8" />
  </svg>
);

export const MinimizeIcon: React.FC<IconProps> = ({ size = 7, className }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" fill="currentColor" className={className} aria-hidden="true">
    <rect x="1.5" y="7" width="7" height="1.6" />
  </svg>
);

export const ShadeIcon: React.FC<IconProps> = ({ size = 7, className }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
    <rect x="1.5" y="1.5" width="7" height="7" />
    <line x1="1.5" y1="3.5" x2="8.5" y2="3.5" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 7, className }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
    <line x1="2" y1="2" x2="8" y2="8" />
    <line x1="8" y1="2" x2="2" y2="8" />
  </svg>
);

export const MenuDiamondIcon: React.FC<IconProps> = ({ size = 8, className }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" fill="currentColor" className={className} aria-hidden="true">
    <polygon points="5,1 9,5 5,9 1,5" />
  </svg>
);
