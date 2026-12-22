import React from 'react';

export type RankType = 'recruit' | 'warrior' | 'commander' | 'titan' | 'legend';

interface RankBadgeProps {
  rank: RankType;
  size?: number;
  className?: string;
  showTitle?: boolean;
}

export const RANK_CONFIG: Record<RankType, { title: string; minXp: number; description: string; color: string }> = {
  recruit: {
    title: 'Recruit',
    minXp: 0,
    description: 'The journey begins. 0 XP required.',
    color: '#CD7F32',
  },
  warrior: {
    title: 'Warrior',
    minXp: 500,
    description: 'Forged in consistency. 500 XP.',
    color: '#C0C0C0',
  },
  commander: {
    title: 'Commander',
    minXp: 2000,
    description: 'Leading by example. 2,000 XP.',
    color: '#FFD700',
  },
  titan: {
    title: 'Titan',
    minXp: 6000,
    description: 'Unshakable discipline. 6,000 XP.',
    color: '#A855F7',
  },
  legend: {
    title: 'Legend',
    minXp: 15000,
    description: 'Immortal momentum. 15,000 XP.',
    color: '#FF6A1A',
  },
};

export const RankEmblem: React.FC<RankBadgeProps> = ({
  rank,
  size = 64,
  className = '',
  showTitle = false,
}) => {
  const config = RANK_CONFIG[rank];

  const renderSvg = () => {
    switch (rank) {
      case 'recruit':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="bronzeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E5AA70" />
                <stop offset="50%" stopColor="#8C5020" />
                <stop offset="100%" stopColor="#552C0D" />
              </linearGradient>
            </defs>
            <path d="M50 5 L85 20 V50 C85 72 50 95 50 95 C50 95 15 72 15 50 V20 L50 5 Z" fill="url(#bronzeGrad)" stroke="#FFD8B3" strokeWidth="3" />
            <path d="M50 25 V68 M35 40 H65" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="68" r="4" fill="#FFFFFF" />
          </svg>
        );
      case 'warrior':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="silverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="50%" stopColor="#A6A6A6" />
                <stop offset="100%" stopColor="#4A4A4A" />
              </linearGradient>
            </defs>
            <polygon points="50,8 90,30 80,82 50,96 20,82 10,30" fill="url(#silverGrad)" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M30 30 L70 70 M70 30 L30 70" stroke="#14141A" strokeWidth="6" strokeLinecap="round" />
            <polygon points="50,22 58,42 80,42 62,54 68,76 50,62 32,76 38,54 20,42 42,42" fill="#3DDC97" />
          </svg>
        );
      case 'commander':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF2A3" />
                <stop offset="50%" stopColor="#F5B000" />
                <stop offset="100%" stopColor="#996000" />
              </linearGradient>
              <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            <circle cx="50" cy="50" r="42" fill="url(#goldGrad)" stroke="#FFF9D6" strokeWidth="4" filter="url(#goldGlow)" />
            <polygon points="50,15 62,38 88,38 67,54 75,80 50,64 25,80 33,54 12,38 38,38" fill="#14141A" />
            <polygon points="50,25 58,42 77,42 61,54 67,73 50,60 33,73 39,54 23,42 42,42" fill="url(#goldGrad)" />
          </svg>
        );
      case 'titan':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="titanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E9D5FF" />
                <stop offset="50%" stopColor="#A855F7" />
                <stop offset="100%" stopColor="#4C1D95" />
              </linearGradient>
              <filter id="purpleGlow" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            <path d="M50 5 L92 25 L80 85 L50 98 L20 85 L8 25 Z" fill="url(#titanGrad)" stroke="#F3E8FF" strokeWidth="4" filter="url(#purpleGlow)" />
            <path d="M30 35 H70 V55 L50 75 L30 55 Z" fill="#0B0B0F" stroke="#E9D5FF" strokeWidth="3" />
            <circle cx="50" cy="48" r="8" fill="#3DDC97" />
          </svg>
        );
      case 'legend':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="legendGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFEA79" />
                <stop offset="35%" stopColor="#FF6A1A" />
                <stop offset="100%" stopColor="#B30000" />
              </linearGradient>
              <filter id="fireGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            <path d="M50 2 L95 24 V68 L50 98 L5 68 V24 Z" fill="url(#legendGrad)" stroke="#FFF" strokeWidth="4" filter="url(#fireGlow)" />
            <path d="M50 15 C60 30 75 35 75 55 C75 70 63 82 50 82 C37 82 25 70 25 55 C25 35 40 30 50 15 Z" fill="#0B0B0F" stroke="#FFB347" strokeWidth="3" />
            <path d="M50 35 C55 45 63 48 63 60 C63 68 57 74 50 74 C43 74 37 68 37 60 C37 48 45 45 50 35 Z" fill="url(#legendGrad)" />
          </svg>
        );
    }
  };

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <div className="relative transform hover:scale-105 transition-transform duration-300">
        {renderSvg()}
      </div>
      {showTitle && (
        <div className="mt-2 text-center">
          <span className="font-heading uppercase tracking-wider text-sm text-darkText block">
            {config.title}
          </span>
          <span className="text-xs text-darkMuted font-sans">{config.minXp} XP</span>
        </div>
      )}
    </div>
  );
};
