import React from 'react';
import { Puzzle, Volume2, Wind } from 'lucide-react';
import type { ScreenId } from '../lib/types';

interface SanctuarySubNavProps {
  active: 'grounding' | 'soundscapes' | 'games';
  onNavigate: (screen: ScreenId) => void;
}

export const SanctuarySubNav: React.FC<SanctuarySubNavProps> = ({ active, onNavigate }) => {
  const items: Array<{
    key: 'grounding' | 'soundscapes' | 'games';
    screen: ScreenId;
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'grounding',
      screen: 'grounding-overview',
      label: 'Grounding',
      mobileLabel: 'Grounding',
      icon: <Wind className="w-3.5 h-3.5 sm:w-4 sm:h-4" />,
    },
    {
      key: 'soundscapes',
      screen: 'soundscapes',
      label: 'Soundscapes',
      mobileLabel: 'Soundscapes',
      icon: <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />,
    },
    {
      key: 'games',
      screen: 'games',
      label: 'Games & Puzzles',
      mobileLabel: 'Games',
      icon: <Puzzle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />,
    },
  ];

  return (
    <nav
      aria-label="Digital Sanctuary sections"
      className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#EAE8F7]/75 border border-[#B9B3E6]/50 lg:w-fit lg:min-w-[540px]"
    >
      {items.map((item) => {
        const isCurrent = item.key === active;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onNavigate(item.screen)}
            aria-current={isCurrent ? 'page' : undefined}
            className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] min-w-0 px-1.5 sm:px-4 py-2 rounded-xl text-[11px] min-[380px]:text-xs sm:text-sm transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A437A] ${
              isCurrent
                ? 'bg-white text-[#1F2430] font-semibold shadow-xs'
                : 'text-[#555B6E] hover:text-[#1F2430] hover:bg-white/50 font-medium'
            }`}
          >
            <span className={`shrink-0 ${isCurrent ? 'text-[#4A437A]' : 'text-[#555B6E]'}`}>
              {item.icon}
            </span>
            <span className="sm:hidden truncate">{item.mobileLabel}</span>
            <span className="hidden sm:inline truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
