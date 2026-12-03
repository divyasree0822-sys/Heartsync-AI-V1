import React from 'react';
import { Home, MessageCircleHeart, Leaf, Settings } from 'lucide-react';
import type { ScreenId } from '../lib/types';

interface BottomNavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  const isCompanionActive = currentScreen === 'chat' || currentScreen === 'modes';
  const isSanctuaryActive =
    currentScreen === 'sanctuary' ||
    currentScreen === 'grounding-overview' ||
    currentScreen === 'grounding-exercise' ||
    currentScreen === 'soundscapes' ||
    currentScreen === 'games';

  const items: Array<{
    id: ScreenId;
    label: string;
    shortLabel?: string;
    active: boolean;
    icon: React.ReactNode;
  }> = [
    {
      id: 'home',
      label: 'Home',
      active: currentScreen === 'home',
      icon: <Home className="w-5 h-5" strokeWidth={currentScreen === 'home' ? 2.2 : 1.75} />,
    },
    {
      id: 'chat',
      label: 'AI Companion',
      shortLabel: 'Companion',
      active: isCompanionActive,
      icon: (
        <MessageCircleHeart
          className="w-5 h-5"
          strokeWidth={isCompanionActive ? 2.2 : 1.75}
        />
      ),
    },
    {
      id: 'sanctuary',
      label: 'Sanctuary',
      active: isSanctuaryActive,
      icon: <Leaf className="w-5 h-5" strokeWidth={isSanctuaryActive ? 2.2 : 1.75} />,
    },
    {
      id: 'settings',
      label: 'Settings',
      active: currentScreen === 'settings',
      icon: <Settings className="w-5 h-5" strokeWidth={currentScreen === 'settings' ? 2.2 : 1.75} />,
    },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#1F2430]/8 bg-[#F8F7FC]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] px-[env(safe-area-inset-left)]"
    >
      <div className="mx-auto grid max-w-4xl grid-cols-4 h-16 [@media(max-height:500px)]:h-13 px-1.5 sm:px-2 gap-1 py-1">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-label={item.label}
            aria-current={item.active ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A437A] px-1 ${
              item.active
                ? 'bg-[#EAE8F7]/80 text-[#4A437A] font-semibold'
                : 'text-[#555B6E] hover:text-[#1F2430] font-medium'
            }`}
          >
            <span className="flex items-center justify-center">{item.icon}</span>
            <span className="text-[10px] min-[380px]:text-[11px] leading-none tracking-tight truncate max-w-full">
              {item.shortLabel ? (
                <>
                  <span className="min-[380px]:hidden">{item.shortLabel}</span>
                  <span className="hidden min-[380px]:inline">{item.label}</span>
                </>
              ) : (
                item.label
              )}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};
