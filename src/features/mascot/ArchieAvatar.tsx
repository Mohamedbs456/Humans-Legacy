import type { MascotMood } from '../../types/museum';

interface ArchieAvatarProps {
  mood: MascotMood;
  retroTheme1998: boolean;
  reducedMotion: boolean;
  size?: number;
}

export function ArchieAvatar({
  mood,
  retroTheme1998,
  reducedMotion,
  size = 54,
}: ArchieAvatarProps) {
  const isRetro = retroTheme1998 || mood === 'retro98';

  const phosphorColor = isRetro
    ? '#4ade80'
    : mood === 'alert'
      ? '#fb7185'
      : mood === 'excited'
        ? '#facc15'
        : mood === 'thinking'
          ? '#38bdf8'
          : '#c8b590';

  const screenBg = isRetro ? '#062011' : '#0b1019';
  const chassisFill = isRetro ? '#c7bfa8' : '#252d3b';
  const chassisStroke = isRetro ? '#8f8772' : '#c8b590';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={reducedMotion ? '' : 'transition-transform duration-300'}
    >
      {/* Retro telemetry antenna */}
      <line
        x1="32"
        y1="6"
        x2="32"
        y2="13"
        stroke={chassisStroke}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle
        cx="32"
        cy="5"
        r="3"
        fill={phosphorColor}
        className={reducedMotion ? '' : 'animate-pulse'}
      />

      {/* CRT Monitor Chassis */}
      <rect
        x="8"
        y="13"
        width="48"
        height="38"
        rx="8"
        fill={chassisFill}
        stroke={chassisStroke}
        strokeWidth="2"
      />

      {/* Inner Bezel & CRT Glass */}
      <rect
        x="13"
        y="18"
        width="38"
        height="25"
        rx="4.5"
        fill={screenBg}
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1.2"
      />

      {/* Subtle scanlines inside CRT */}
      <g opacity={isRetro ? 0.35 : 0.16}>
        <line x1="14" y1="22" x2="50" y2="22" stroke={phosphorColor} strokeWidth="0.7" />
        <line x1="14" y1="27" x2="50" y2="27" stroke={phosphorColor} strokeWidth="0.7" />
        <line x1="14" y1="32" x2="50" y2="32" stroke={phosphorColor} strokeWidth="0.7" />
        <line x1="14" y1="37" x2="50" y2="37" stroke={phosphorColor} strokeWidth="0.7" />
      </g>

      {/* Expressive Pixel/Vector Eyes */}
      {mood === 'excited' || isRetro ? (
        <>
          <path
            d="M21 29 L24 25 L27 29"
            stroke={phosphorColor}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M37 29 L40 25 L43 29"
            stroke={phosphorColor}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : mood === 'alert' ? (
        <>
          <rect x="21" y="24" width="5" height="6" rx="1" fill={phosphorColor} />
          <rect x="38" y="24" width="5" height="6" rx="1" fill={phosphorColor} />
          <line x1="20" y1="22" x2="27" y2="24" stroke={phosphorColor} strokeWidth="1.8" />
          <line x1="44" y1="22" x2="37" y2="24" stroke={phosphorColor} strokeWidth="1.8" />
        </>
      ) : mood === 'thinking' ? (
        <>
          <rect x="21" y="25" width="5" height="5" rx="1" fill={phosphorColor} />
          <rect x="38" y="27" width="5" height="2.5" rx="1" fill={phosphorColor} />
        </>
      ) : (
        <>
          <rect x="21" y="25" width="5" height="5.5" rx="1.2" fill={phosphorColor} />
          <rect x="38" y="25" width="5" height="5.5" rx="1.2" fill={phosphorColor} />
        </>
      )}

      {/* Expressive Mouth / Oscilloscope Line */}
      {mood === 'alert' ? (
        <path
          d="M26 37 Q32 33 38 37"
          stroke={phosphorColor}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      ) : mood === 'thinking' ? (
        <line
          x1="27"
          y1="36"
          x2="37"
          y2="36"
          stroke={phosphorColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M25 35 Q32 40 39 35"
          stroke={phosphorColor}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Floppy-slot & power LED on lower bezel */}
      <rect x="16" y="45.5" width="16" height="2.2" rx="1" fill="#0d1118" />
      <circle cx="45" cy="46.6" r="1.8" fill={phosphorColor} />

      {/* Pedestal Hover Base */}
      <path
        d="M23 51 L41 51 L44 56 L20 56 Z"
        fill={chassisFill}
        stroke={chassisStroke}
        strokeWidth="1.5"
      />
      <ellipse
        cx="32"
        cy="60"
        rx="12"
        ry="2.2"
        fill={phosphorColor}
        opacity="0.28"
      />
    </svg>
  );
}
