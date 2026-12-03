import React from 'react';
import { HeartSyncLogo } from './HeartSyncLogo';
import type { ScreenId } from '../lib/types';

interface TopNavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

export const TopNav: React.FC<TopNavProps> = ({ currentScreen, onNavigate }) => {
  const isCompanionActive = currentScreen === 'chat' || currentScreen === 'modes';
  const isSanctuaryActive =
    currentScreen === 'sanctuary' ||
    currentScreen === 'grounding-overview' ||
    currentScreen === 'grounding-exercise' ||
    currentScreen === 'soundscapes' ||
    currentScreen === 'games';

  const navItems: Array<{ id: ScreenId; label: string; active: boolean }> = [
    { id: 'home', label: 'Home', active: currentScreen === 'home' },
    { id: 'chat', label: 'AI Companion', active: isCompanionActive },
    { id: 'sanctuary', label: 'Sanctuary', active: isSanctuaryActive },
    { id: 'settings', label: 'Settings', active: currentScreen === 'settings' },
  ];

  return (
    <header
      className={`hidden md:block shrink-0 sticky top-0 z-30 border-b border-[#1F2430]/8 bg-[#F8F7FC]/92 backdrop-blur-md ${
        currentScreen === 'chat' ? '[@media(max-height:520px)]:hidden' : ''
      }`}
    >
      <div
        className={`mx-auto px-4 sm:px-6 lg:px-8 h-15 lg:h-16 flex items-center justify-between gap-4 sm:gap-8 ${
          currentScreen === 'chat'
            ? 'max-w-none lg:max-w-6xl xl:max-w-[1200px]'
            : 'max-w-6xl xl:max-w-[1200px]'
        }`}
      >
        {/* Brand Title */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A437A] rounded-xl py-1 px-1"
        >
          <HeartSyncLogo size={32} />
          <span className="font-display text-lg font-semibold tracking-tight text-[#1F2430]">
            HeartSync AI
          </span>
        </button>

        {/* Clean Single-Line Navigation Links */}
        <nav aria-label="Desktop navigation" className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={item.active ? 'page' : undefined}
              className={`relative min-h-[42px] px-3.5 lg:px-4 py-2 text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A437A] rounded-xl ${
                item.active
                  ? 'bg-[#EAE8F7] text-[#4A437A] font-semibold'
                  : 'text-[#555B6E] hover:text-[#1F2430] hover:bg-white/70 font-medium'
              }`}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};
