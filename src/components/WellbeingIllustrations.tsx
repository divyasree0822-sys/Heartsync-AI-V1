import React from 'react';
import type { GroundingActivityId } from '../lib/groundingData';
import type { GameId } from '../lib/gamesLogic';
import type { CompanionMode } from '../lib/types';

interface PersonaAvatarProps {
  mode: CompanionMode;
  size?: number;
  className?: string;
}

export const PersonaAvatar: React.FC<PersonaAvatarProps> = ({
  mode,
  size = 44,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {mode === 'normal' && (
        <>
          <rect x="2" y="2" width="60" height="60" rx="18" fill="#EAE8F7" />
          <circle cx="32" cy="32" r="20" fill="#FFFFFF" fillOpacity="0.85" />
          <circle cx="32" cy="32" r="14" stroke="#B9B3E6" strokeWidth="2.5" />
          <path
            d="M32 41.5C32 41.5 22 35.4 22 28.4C22 25.4 24.4 23 27.3 23C29.3 23 31 24.1 32 25.8C33 24.1 34.7 23 36.7 23C39.6 23 42 25.4 42 28.4C42 35.4 32 41.5 32 41.5Z"
            fill="#4A437A"
          />
          <circle cx="44" cy="20" r="2.5" fill="#9CC5A8" />
        </>
      )}

      {mode === 'friend' && (
        <>
          <rect x="2" y="2" width="60" height="60" rx="18" fill="#F9E5DA" />
          <circle cx="32" cy="32" r="20" fill="#FFFFFF" fillOpacity="0.85" />
          {/* Warm cup of chai / comfort */}
          <path
            d="M21 29H39V36C39 40.97 34.97 45 30 45C25.03 45 21 40.97 21 36V29Z"
            fill="#EFB99A"
          />
          <path
            d="M39 31H41.5C43.43 31 45 32.57 45 34.5C45 36.43 43.43 38 41.5 38H39"
            stroke="#4A437A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M26 24.5C26 22.8 27.4 21.8 27.4 20M31.5 24.5C31.5 22.4 33 21.4 33 19.2"
            stroke="#4A437A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="29.5" cy="36.5" r="2" fill="#4A437A" />
        </>
      )}

      {mode === 'sibling' && (
        <>
          <rect x="2" y="2" width="60" height="60" rx="18" fill="#F3E6EF" />
          <circle cx="32" cy="32" r="20" fill="#FFFFFF" fillOpacity="0.85" />
          {/* Sheltering warm lantern / dual crescent & star */}
          <path
            d="M21 37C21 29.8 25.9 24 32 24C38.1 24 43 29.8 43 37"
            stroke="#DFC2D7"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M25 38C25 33.6 28.1 30 32 30C35.9 30 39 33.6 39 38"
            stroke="#4A437A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M32 17L33.5 20.5L37 22L33.5 23.5L32 27L30.5 23.5L27 22L30.5 20.5L32 17Z"
            fill="#4A437A"
          />
          <circle cx="32" cy="40" r="3" fill="#EFB99A" />
        </>
      )}

      {mode === 'mentor' && (
        <>
          <rect x="2" y="2" width="60" height="60" rx="18" fill="#DDEBF5" />
          <circle cx="32" cy="32" r="20" fill="#FFFFFF" fillOpacity="0.85" />
          {/* Guiding compass */}
          <circle cx="32" cy="32" r="14" stroke="#8DB8D8" strokeWidth="2.5" />
          <path
            d="M37.5 26.5L34.2 34.2L26.5 37.5L29.8 29.8L37.5 26.5Z"
            fill="#4A437A"
            stroke="#4A437A"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="2" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
};

interface FeatureIllustrationProps {
  feature: 'companion' | 'grounding' | 'games' | 'soundscapes';
  className?: string;
}

export const FeatureIllustration: React.FC<FeatureIllustrationProps> = ({
  feature,
  className = 'w-20 h-20',
}) => {
  if (feature === 'companion') {
    return (
      <svg viewBox="0 0 120 96" fill="none" aria-hidden="true" className={className}>
        <rect x="8" y="10" width="104" height="76" rx="22" fill="#FFFFFF" fillOpacity="0.72" />
        <rect x="20" y="22" width="54" height="32" rx="14" fill="#EAE8F7" stroke="#B9B3E6" strokeWidth="1.8" />
        <circle cx="36" cy="38" r="3" fill="#4A437A" />
        <circle cx="47" cy="38" r="3" fill="#4A437A" opacity="0.65" />
        <circle cx="58" cy="38" r="3" fill="#4A437A" opacity="0.35" />
        <rect x="46" y="46" width="54" height="28" rx="13" fill="#F9E5DA" stroke="#EFB99A" strokeWidth="1.8" />
        <path
          d="M73 66C73 66 67 62.2 67 58C67 56.2 68.4 54.8 70.1 54.8C71.3 54.8 72.4 55.5 73 56.5C73.6 55.5 74.7 54.8 75.9 54.8C77.6 54.8 79 56.2 79 58C79 62.2 73 66 73 66Z"
          fill="#4A437A"
        />
      </svg>
    );
  }

  if (feature === 'grounding') {
    return (
      <svg viewBox="0 0 120 96" fill="none" aria-hidden="true" className={className}>
        <rect x="8" y="10" width="104" height="76" rx="22" fill="#FFFFFF" fillOpacity="0.72" />
        <circle cx="60" cy="48" r="28" fill="#9CC5A8" fillOpacity="0.24" />
        <circle cx="60" cy="48" r="19" fill="#9CC5A8" fillOpacity="0.35" />
        <path
          d="M60 27C60 27 74 36 74 50C74 58.2 67.8 64 60 64C52.2 64 46 58.2 46 50C46 36 60 27 60 27Z"
          fill="#FFFFFF"
          stroke="#4A437A"
          strokeWidth="2"
        />
        <path d="M60 35V62M60 47L66 42M60 53L54 48" stroke="#9CC5A8" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (feature === 'soundscapes') {
    return (
      <svg viewBox="0 0 120 96" fill="none" aria-hidden="true" className={className}>
        <rect x="8" y="10" width="104" height="76" rx="22" fill="#FFFFFF" fillOpacity="0.72" />
        <path
          d="M22 52C32 42 42 42 52 52C62 62 72 62 82 52C88 46 94 45 98 48"
          stroke="#8DB8D8"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M22 64C32 54 42 54 52 64C62 74 72 74 82 64C88 58 94 57 98 60"
          stroke="#B9B3E6"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M36 28V36M52 24V38M68 26V35M84 29V37" stroke="#4A437A" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 96" fill="none" aria-hidden="true" className={className}>
      <rect x="8" y="10" width="104" height="76" rx="22" fill="#FFFFFF" fillOpacity="0.72" />
      <rect x="24" y="26" width="34" height="44" rx="10" transform="rotate(-6 24 26)" fill="#EAE8F7" stroke="#B9B3E6" strokeWidth="2" />
      <rect x="54" y="24" width="38" height="46" rx="10" transform="rotate(6 54 24)" fill="#F9E5DA" stroke="#EFB99A" strokeWidth="2" />
      <path
        d="M71 39L73 43.2L77.5 44L74.2 47.1L75 51.5L71 49.4L67 51.5L67.8 47.1L64.5 44L69 43.2L71 39Z"
        fill="#4A437A"
      />
      <circle cx="42" cy="48" r="5" fill="#4A437A" fillOpacity="0.65" />
    </svg>
  );
};

interface GroundingIllustrationProps {
  activityId: GroundingActivityId;
  className?: string;
}

export const GroundingIllustration: React.FC<GroundingIllustrationProps> = ({
  activityId,
  className = 'w-full h-24',
}) => {
  if (activityId === 'five-four-three-two-one') {
    return (
      <svg viewBox="0 0 180 88" fill="none" aria-hidden="true" className={className}>
        <rect x="4" y="4" width="172" height="80" rx="20" fill="#FFFFFF" fillOpacity="0.7" />
        {[5, 4, 3, 2, 1].map((n, idx) => (
          <g key={n} transform={`translate(${24 + idx * 30}, 44)`}>
            <circle
              r={13 - idx * 1.1}
              fill={idx % 2 === 0 ? '#EAE8F7' : '#DDEBF5'}
              stroke="#4A437A"
              strokeOpacity="0.55"
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="#4A437A"
              fontSize="11"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {n}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (activityId === 'three-three-three') {
    return (
      <svg viewBox="0 0 180 88" fill="none" aria-hidden="true" className={className}>
        <rect x="4" y="4" width="172" height="80" rx="20" fill="#FFFFFF" fillOpacity="0.7" />
        <path d="M26 56C54 32 76 32 90 48C104 64 126 64 154 36" stroke="#8DB8D8" strokeWidth="3" strokeLinecap="round" />
        {[
          { x: 42, y: 44, label: '3' },
          { x: 90, y: 48, label: '3' },
          { x: 138, y: 44, label: '3' },
        ].map((node, i) => (
          <g key={i} transform={`translate(${node.x}, ${node.y})`}>
            <circle r="14" fill="#DDEBF5" stroke="#4A437A" strokeWidth="1.6" />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="#4A437A"
              fontSize="12"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (activityId === 'texture') {
    return (
      <svg viewBox="0 0 180 88" fill="none" aria-hidden="true" className={className}>
        <rect x="4" y="4" width="172" height="80" rx="20" fill="#FFFFFF" fillOpacity="0.7" />
        {/* Smooth pebble, woven cloth swatch, warm cup arc */}
        <rect x="24" y="22" width="40" height="44" rx="12" fill="#F9E5DA" stroke="#EFB99A" strokeWidth="1.8" />
        <path d="M32 34H56M32 42H56M32 50H56M40 28V58M48 28V58" stroke="#4A437A" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="96" cy="46" rx="22" ry="16" fill="#F3E6EF" stroke="#4A437A" strokeOpacity="0.45" strokeWidth="1.8" />
        <circle cx="140" cy="44" r="15" fill="#EAE8F7" stroke="#B9B3E6" strokeWidth="1.8" />
        <path d="M134 40C138 37 143 38 145 41" stroke="#4A437A" strokeOpacity="0.55" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 88" fill="none" aria-hidden="true" className={className}>
      <rect x="4" y="4" width="172" height="80" rx="20" fill="#FFFFFF" fillOpacity="0.7" />
      <circle cx="136" cy="28" r="11" fill="#F9E5DA" stroke="#EFB99A" strokeWidth="1.8" />
      <path d="M34 32C34 26 42 24 46 28C50 24 58 26 58 32C62 32 64 38 58 39H34C28 39 30 32 34 32Z" fill="#DDEBF5" />
      <path d="M16 68C48 54 88 54 164 68" stroke="#9CC5A8" strokeWidth="4" strokeLinecap="round" />
      <path d="M90 62C90 62 104 51 104 39C104 31 97.8 25 90 25C82.2 25 76 31 76 39C76 51 90 62 90 62Z" fill="#9CC5A8" fillOpacity="0.48" stroke="#4A437A" strokeOpacity="0.6" strokeWidth="1.6" />
      <path d="M90 33V62" stroke="#4A437A" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
};

interface NatureSceneProps {
  selectedElements: string[];
  stepIndex: number;
}

export const NatureObservationScene: React.FC<NatureSceneProps> = ({
  selectedElements,
  stepIndex,
}) => {
  const has = (label: string) => selectedElements.includes(label);
  const highlightAll = selectedElements.length === 0 && stepIndex > 0;

  return (
    <div className="rounded-2xl bg-[#FAF7F2] border border-[#9CC5A8]/60 p-3 sm:p-4 overflow-hidden">
      <svg viewBox="0 0 400 132" fill="none" className="w-full h-28 sm:h-32" aria-hidden="true">
        {/* Soft Sky Backdrop */}
        <rect
          x="0"
          y="0"
          width="400"
          height="132"
          rx="16"
          fill={has('The Sky') || highlightAll ? '#DDEBF5' : '#F3F6FA'}
        />
        {/* Warm Sunlight */}
        <circle
          cx="326"
          cy="36"
          r={has('Sunlight') || highlightAll ? 22 : 18}
          fill="#F9E5DA"
          stroke={has('Sunlight') ? '#4A437A' : '#EFB99A'}
          strokeWidth={has('Sunlight') ? 2.5 : 1.5}
        />
        {(has('Sunlight') || highlightAll) && (
          <path
            d="M294 36H284M368 36H358M326 8V14M304 16L309 21M348 16L343 21"
            stroke="#EFB99A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
        {/* Drifting Clouds */}
        <g opacity={has('Clouds') || highlightAll ? 1 : 0.65}>
          <path
            d="M72 44C72 36 82 32 88 38C94 31 108 33 110 42C118 42 120 52 110 53H72C64 53 64 44 72 44Z"
            fill="#FFFFFF"
            stroke={has('Clouds') ? '#4A437A' : '#B9B3E6'}
            strokeWidth={has('Clouds') ? 2 : 1.2}
          />
          <path
            d="M174 32C174 26 182 24 186 28C190 23 200 24 202 31C208 31 209 38 202 39H174C168 39 169 32 174 32Z"
            fill="#FFFFFF"
            stroke={has('Clouds') ? '#4A437A' : '#B9B3E6'}
            strokeWidth={has('Clouds') ? 2 : 1.2}
          />
        </g>
        {/* Rolling Ground */}
        <path
          d="M0 104C84 88 180 92 270 104C328 111 368 102 400 94V132H0V104Z"
          fill="#9CC5A8"
          fillOpacity="0.35"
        />
        {/* Trees */}
        <g opacity={has('Trees') || highlightAll ? 1 : 0.72}>
          <rect x="64" y="80" width="7" height="28" rx="3" fill="#4A437A" fillOpacity="0.45" />
          <circle
            cx="67.5"
            cy="72"
            r="19"
            fill="#9CC5A8"
            fillOpacity="0.6"
            stroke={has('Trees') ? '#4A437A' : '#73A683'}
            strokeWidth={has('Trees') ? 2 : 1.2}
          />
          <rect x="278" y="84" width="6" height="24" rx="3" fill="#4A437A" fillOpacity="0.45" />
          <circle
            cx="281"
            cy="74"
            r="16"
            fill="#9CC5A8"
            fillOpacity="0.55"
            stroke={has('Trees') ? '#4A437A' : '#73A683'}
            strokeWidth={has('Trees') ? 2 : 1.2}
          />
        </g>
        {/* Foreground Swaying Leaves */}
        <g opacity={has('Leaves') || highlightAll ? 1 : 0.78}>
          <path
            d="M175 110C175 110 198 92 198 74C198 63 188 54 175 54C162 54 152 63 152 74C152 92 175 110 175 110Z"
            fill="#9CC5A8"
            fillOpacity="0.75"
            stroke={has('Leaves') ? '#4A437A' : '#588C68'}
            strokeWidth={has('Leaves') ? 2.2 : 1.4}
          />
          <path d="M175 64V108M175 82L185 74M175 91L165 83" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};

interface GameIllustrationProps {
  gameId: GameId;
  className?: string;
}

export const GameIllustration: React.FC<GameIllustrationProps> = ({
  gameId,
  className = 'w-16 h-16',
}) => {
  if (gameId === 'memory') {
    return (
      <svg viewBox="0 0 88 72" fill="none" aria-hidden="true" className={className}>
        <rect x="10" y="14" width="30" height="40" rx="9" transform="rotate(-7 10 14)" fill="#DDEBF5" stroke="#8DB8D8" strokeWidth="1.8" />
        <rect x="44" y="12" width="32" height="42" rx="9" transform="rotate(6 44 12)" fill="#FFFFFF" stroke="#4A437A" strokeWidth="1.8" />
        <circle cx="26" cy="34" r="5" fill="#4A437A" fillOpacity="0.45" />
        <path
          d="M58 26C58 26 65 31 65 37C65 40.9 61.9 44 58 44C54.1 44 51 40.9 51 37C51 31 58 26 58 26Z"
          fill="#9CC5A8"
          stroke="#4A437A"
          strokeWidth="1.4"
        />
      </svg>
    );
  }

  if (gameId === 'pattern') {
    return (
      <svg viewBox="0 0 88 72" fill="none" aria-hidden="true" className={className}>
        <rect x="8" y="14" width="28" height="20" rx="6" fill="#EAE8F7" stroke="#B9B3E6" strokeWidth="1.5" />
        <rect x="40" y="14" width="28" height="20" rx="6" fill="#F9E5DA" stroke="#EFB99A" strokeWidth="1.5" />
        <rect x="20" y="38" width="28" height="20" rx="6" fill="#F3E6EF" stroke="#DFC2D7" strokeWidth="1.5" />
        <rect x="52" y="38" width="28" height="20" rx="6" fill="#FFFFFF" stroke="#4A437A" strokeDasharray="3 2" strokeWidth="1.6" />
        <circle cx="22" cy="24" r="4" fill="#4A437A" />
        <path d="M54 19L59 29H49L54 19Z" fill="#4A437A" />
        <text x="66" y="52" textAnchor="middle" fill="#4A437A" fontSize="11" fontWeight="700">?</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 88 72" fill="none" aria-hidden="true" className={className}>
      <rect x="8" y="20" width="22" height="24" rx="7" fill="#EAE8F7" stroke="#B9B3E6" strokeWidth="1.6" />
      <rect x="33" y="14" width="22" height="24" rx="7" fill="#FFFFFF" stroke="#4A437A" strokeWidth="1.8" />
      <rect x="58" y="24" width="22" height="24" rx="7" fill="#9CC5A8" fillOpacity="0.35" stroke="#9CC5A8" strokeWidth="1.6" />
      <text x="19" y="36" textAnchor="middle" fill="#4A437A" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">C</text>
      <text x="44" y="30" textAnchor="middle" fill="#4A437A" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">A</text>
      <text x="69" y="40" textAnchor="middle" fill="#1F2430" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">L</text>
      <path d="M19 46C28 56 58 56 69 50" stroke="#4A437A" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};
