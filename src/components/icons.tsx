import { useId, type CSSProperties, type SVGProps } from 'react';
import { JEWEL_COLOR_MAP, type JewelColor } from '../game';

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="brand-mark"
    >
      <defs>
        <radialGradient id="lw-bg" cx="50%" cy="34%" r="76%">
          <stop offset="0" stopColor="#232942" />
          <stop offset="1" stopColor="#0c0e17" />
        </radialGradient>
        <linearGradient id="lw-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0c8" />
          <stop offset=".5" stopColor="#e8b85c" />
          <stop offset="1" stopColor="#a36f28" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#lw-bg)" />
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="15"
        stroke="url(#lw-brass)"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <path
        d="M32 13c4.4 7.2 11.2 12 11.2 20.5A11.2 11.2 0 1 1 20.8 33.5c0-4.2 1.8-7.6 4.6-10.9.6 3.1 1.9 5 3.7 6.1 1-5.4 1.3-10.8 2.9-15.7Z"
        fill="url(#lw-brass)"
      />
      <path
        d="M32 28c2 3.4 5.3 5.7 5.3 9.7a5.3 5.3 0 1 1-10.6 0c0-2.4 1.3-4.2 2.9-6 .4 1.3 1 2.1 1.7 2.5-.2-2.2-.1-4.2.7-6.2Z"
        fill="#121524"
      />
    </svg>
  );
}

export function Minus({ size = 20, strokeWidth = 2.2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" {...props}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function Plus({ size = 20, strokeWidth = 2.2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function ChevronLeft({ size = 20, strokeWidth = 2.1, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function ChevronDown({ size = 15, strokeWidth = 2.3, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function ArrowRight({ size = 18, strokeWidth = 2.1, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Check({ size = 14, strokeWidth = 2.5, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function X({ size = 18, strokeWidth = 2.1, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" {...props}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function Undo({ size = 20, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  );
}

export function Sliders({ size = 20, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" {...props}>
      <path d="M4 7h4m4 0h8M4 12h10m4 0h2M4 17h6m4 0h6" />
      <circle cx="10" cy="7" r="2" />
      <circle cx="16" cy="12" r="2" />
      <circle cx="12" cy="17" r="2" />
    </svg>
  );
}

export function Skull({ size = 16, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3a8 8 0 0 0-8 8c0 2.6 1.2 4.8 3 6.2V20a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-2.8c1.8-1.4 3-3.6 3-6.2a8 8 0 0 0-8-8Z" />
      <circle cx="9" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <path d="M10 18v3m4-3v3" />
    </svg>
  );
}

export function Swords({ size = 16, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
      <path d="m13 19 6-6m-3 3 4 4m-1 1 2-2" />
      <path d="M14.5 6.5 18 3h3v3l-3.5 3.5" />
      <path d="m5 14 4 4m-2-1-3 3m-1-1 2 2" />
    </svg>
  );
}

export function Flag({ size = 18, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 21V4" />
      <path d="M5 4h11l-2.5 5L16 14H5" />
    </svg>
  );
}

export function Sun({ size = 18, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
    </svg>
  );
}

export function Vibrate({ size = 18, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="8" y="4" width="8" height="16" rx="2" />
      <path d="M4 8v8M20 8v8M1.5 10v4M22.5 10v4" />
    </svg>
  );
}

export function Info({ size = 16, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4m0-4h.01" />
    </svg>
  );
}

export function Heart({ size = 18, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />
    </svg>
  );
}

export function Smartphone({ size = 18, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="6" y="2" width="12" height="20" rx="2.5" />
      <path d="M12 18h.01" />
    </svg>
  );
}

export function Trophy({ size = 16, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M6 4h12v5a6 6 0 0 1-12 0V4Z" />
      <path d="M12 15v5m-4 0h8" />
    </svg>
  );
}

export function Zap({ size = 14, strokeWidth = 2.1, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M13 2 4 14h7l-1 8 10-12h-7l0-8Z" />
    </svg>
  );
}

export function Sparkles({ size = 14, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
    </svg>
  );
}

export function Radiation({ size = 14, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="2.2" />
      <path d="M12 3a9 9 0 0 1 7.8 4.5l-4.2 2.4A4.2 4.2 0 0 0 12 7.8V3Z" />
      <path d="M4.2 7.5A9 9 0 0 1 12 3v4.8a4.2 4.2 0 0 0-3.6 2.1L4.2 7.5Z" />
      <path d="M12 21a9 9 0 0 1-7.8-4.5l4.2-2.4a4.2 4.2 0 0 0 7.2 0l4.2 2.4A9 9 0 0 1 12 21Z" />
    </svg>
  );
}

export function RotateFlip({ size = 15, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  );
}

export function Crown({ size = 15, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18Z" />
      <path d="M4.5 21h15" />
    </svg>
  );
}

export function Compass({ size = 15, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="9" />
      <polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8" />
    </svg>
  );
}

export function CitySigil({ size = 15, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3 8 10h8l-4-7Z" />
      <path d="M5 20h14M7 20v-7h10v7M10.5 20v-4h3v4" />
      <path d="M4 10h2m12 0h2M6.2 5.8l1.4 1.4m8.8-1.4-1.4 1.4" />
    </svg>
  );
}

export function Moon({ size = 16, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
    </svg>
  );
}

export function D20({ size = 19, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polygon points="12 2 21 7.2 21 16.8 12 22 3 16.8 3 7.2 12 2" />
      <polygon points="12 6.8 17 15.2 7 15.2 12 6.8" />
      <path d="M12 2v4.8M21 7.2 17 15.2M3 7.2 7 15.2M21 16.8 17 15.2M3 16.8 7 15.2M12 22l-5-6.8M12 22l5-6.8" />
    </svg>
  );
}

export function Coin({ size = 16, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5.5" strokeOpacity="0.55" />
      <path d="M12 8.8v6.4M9.6 11.2 12 8.8l2.4 2.4" />
    </svg>
  );
}

export function Clock({ size = 16, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </svg>
  );
}

export function Play({ size = 16, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

export function Pause({ size = 16, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <rect x="6" y="4" width="4.5" height="16" rx="1.2" />
      <rect x="13.5" y="4" width="4.5" height="16" rx="1.2" />
    </svg>
  );
}

export function RotateCcw({ size = 16, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

/** Faceted glowing gemstone icon for custom player tokens */
export function JewelGem({
  color,
  size = 18,
}: {
  color: JewelColor;
  size?: number;
}) {
  const uid = useId();
  const palette = JEWEL_COLOR_MAP[color] ?? JEWEL_COLOR_MAP.topaz;
  const gradId = `gem-${uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="jewel-gem"
      style={{ filter: `drop-shadow(0 0 6px ${palette.glow})` }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="48%" stopColor={palette.fill} />
          <stop offset="100%" stopColor={palette.fill} stopOpacity="0.65" />
        </linearGradient>
      </defs>
      {/* Outer cut gem silhouette */}
      <polygon
        points="12,2 20,8.5 17,21 7,21 4,8.5"
        fill={`url(#${gradId})`}
        stroke={palette.highlight}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Top crown facet */}
      <polygon
        points="12,5.5 16.2,9.2 14.4,16.5 9.6,16.5 7.8,9.2"
        fill={palette.highlight}
        fillOpacity="0.28"
      />
      {/* Facet ridge lines */}
      <path
        d="M12 2 L12 5.5 M20 8.5 L16.2 9.2 M4 8.5 L7.8 9.2 M17 21 L14.4 16.5 M7 21 L9.6 16.5"
        stroke={palette.highlight}
        strokeOpacity="0.55"
        strokeWidth="0.9"
      />
      {/* Specular gleam */}
      <polygon points="10.2,6.4 12.6,6.4 10.6,9.5 8.8,8.7" fill="#ffffff" fillOpacity="0.72" />
    </svg>
  );
}

/** Grimdark evaporating-mist overlay: soft radial vapor clouds peeling upward & outward (GPU-safe, zero SVG filters) */
export function PoisonEvaporate({ heavy }: { heavy: boolean }) {
  const uid = useId().replace(/:/g, '');
  const veilGradId = `evap-veil-${uid}`;
  const olivePuffId = `evap-olive-${uid}`;
  const jadePuffId = `evap-jade-${uid}`;
  const silverPuffId = `evap-silver-${uid}`;

  // Soft layered vapor puffs lifting off the card and dispersing upward & outward
  const clouds = [
    { cx: 52, cy: 292, rx: 78, ry: 58, dx: '-28px', dy: '-92px', delay: '0ms', grad: olivePuffId },
    { cx: 248, cy: 296, rx: 76, ry: 56, dx: '28px', dy: '-96px', delay: '40ms', grad: olivePuffId },
    { cx: 150, cy: 312, rx: 84, ry: 60, dx: '-6px', dy: '-104px', delay: '20ms', grad: jadePuffId },
    { cx: 46, cy: 172, rx: 72, ry: 54, dx: '-34px', dy: '-86px', delay: '70ms', grad: jadePuffId },
    { cx: 254, cy: 168, rx: 72, ry: 54, dx: '34px', dy: '-88px', delay: '90ms', grad: jadePuffId },
    { cx: 152, cy: 196, rx: 82, ry: 58, dx: '10px', dy: '-98px', delay: '50ms', grad: silverPuffId },
    { cx: 96, cy: 86, rx: 68, ry: 48, dx: '-22px', dy: '-76px', delay: '110ms', grad: silverPuffId },
    { cx: 206, cy: 84, rx: 68, ry: 48, dx: '22px', dy: '-78px', delay: '120ms', grad: silverPuffId },
    ...(heavy
      ? [
          { cx: 18, cy: 236, rx: 68, ry: 60, dx: '-38px', dy: '-90px', delay: '30ms', grad: jadePuffId },
          { cx: 282, cy: 232, rx: 68, ry: 60, dx: '38px', dy: '-92px', delay: '60ms', grad: jadePuffId },
          { cx: 150, cy: 118, rx: 78, ry: 52, dx: '-12px', dy: '-88px', delay: '100ms', grad: silverPuffId },
        ]
      : []),
  ];

  return (
    <div className={`poison-evap${heavy ? ' is-heavy' : ''}`} aria-hidden="true">
      {/* Clearing breath-of-air wash expanding outward from the center */}
      <span className="evap-cleanse-wash" />
      {/* Four billowing vapor banks peeling off the card and rising outward */}
      <span className="evap-bank evap-bank--bl" />
      <span className="evap-bank evap-bank--br" />
      <span className="evap-bank evap-bank--tl" />
      <span className="evap-bank evap-bank--tr" />

      <svg
        viewBox="0 0 300 360"
        preserveAspectRatio="none"
        fill="none"
        className="poison-evap-svg"
      >
        <defs>
          <radialGradient id={veilGradId} cx="50%" cy="54%" r="72%">
            <stop offset="22%" stopColor="#122818" stopOpacity="0" />
            <stop offset="68%" stopColor="#264b2c" stopOpacity={heavy ? 0.52 : 0.4} />
            <stop offset="100%" stopColor="#08140b" stopOpacity={heavy ? 0.78 : 0.64} />
          </radialGradient>
          <radialGradient id={olivePuffId} cx="46%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#7ca974" stopOpacity={heavy ? 0.52 : 0.42} />
            <stop offset="48%" stopColor="#5d8a54" stopOpacity={heavy ? 0.28 : 0.22} />
            <stop offset="100%" stopColor="#5d8a54" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={jadePuffId} cx="52%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#b2dbc2" stopOpacity={heavy ? 0.5 : 0.4} />
            <stop offset="48%" stopColor="#82b494" stopOpacity={heavy ? 0.26 : 0.2} />
            <stop offset="100%" stopColor="#82b494" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={silverPuffId} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#def5ea" stopOpacity={heavy ? 0.48 : 0.38} />
            <stop offset="46%" stopColor="#b4dcc8" stopOpacity={heavy ? 0.24 : 0.18} />
            <stop offset="100%" stopColor="#b4dcc8" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Lingering olive perimeter shadow pulling back & dissolving as poison lifts */}
        <rect
          className="evap-vignette"
          x="0"
          y="0"
          width="300"
          height="360"
          fill={`url(#${veilGradId})`}
        />

        {/* Soft multi-stop radial mist clouds boiling off and fading into silver vapor */}
        <g>
          {clouds.map((c, i) => (
            <ellipse
              key={i}
              cx={c.cx}
              cy={c.cy}
              rx={c.rx}
              ry={c.ry}
              fill={`url(#${c.grad})`}
              className="evap-cloud"
              style={
                {
                  animationDelay: c.delay,
                  '--evap-dx': c.dx,
                  '--evap-dy': c.dy,
                } as CSSProperties
              }
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

/** Grimdark corrosive haze overlay: soft layered venom clouds billowing in from the corners (GPU-safe, zero SVG filters) */
export function PoisonHaze({ heavy }: { heavy: boolean }) {
  const uid = useId().replace(/:/g, '');
  const stainGradId = `corrode-stain-${uid}`;
  const deepVenomId = `corrode-deep-${uid}`;
  const brightVenomId = `corrode-bright-${uid}`;

  // Corner-anchored toxic venom clusters billowing inward toward the center
  const clusters = [
    { cx: 18, cy: 26, rx: 74, ry: 58, dx: '34px', dy: '38px', delay: '0ms', grad: deepVenomId },
    { cx: 282, cy: 28, rx: 72, ry: 56, dx: '-34px', dy: '36px', delay: '50ms', grad: brightVenomId },
    { cx: 20, cy: 334, rx: 78, ry: 62, dx: '36px', dy: '-42px', delay: '30ms', grad: deepVenomId },
    { cx: 280, cy: 332, rx: 76, ry: 60, dx: '-36px', dy: '-40px', delay: '70ms', grad: deepVenomId },
    { cx: 148, cy: 14, rx: 68, ry: 42, dx: '8px', dy: '34px', delay: '110ms', grad: brightVenomId },
    { cx: 152, cy: 348, rx: 72, ry: 46, dx: '-8px', dy: '-38px', delay: '90ms', grad: brightVenomId },
    ...(heavy
      ? [
          { cx: 12, cy: 182, rx: 64, ry: 72, dx: '44px', dy: '-6px', delay: '60ms', grad: brightVenomId },
          { cx: 288, cy: 178, rx: 64, ry: 72, dx: '-44px', dy: '8px', delay: '80ms', grad: brightVenomId },
          { cx: 88, cy: 84, rx: 58, ry: 48, dx: '26px', dy: '24px', delay: '140ms', grad: brightVenomId },
          { cx: 214, cy: 276, rx: 60, ry: 48, dx: '-26px', dy: '-24px', delay: '130ms', grad: brightVenomId },
        ]
      : []),
  ];

  return (
    <div className={`poison-haze${heavy ? ' is-heavy' : ''}`} aria-hidden="true">
      {/* Brief corrosive emerald-olive tarnish wash across the card */}
      <span className="corrode-tarnish" />
      {/* Four corner-anchored billowing venom banks rolling inward */}
      <span className="corrode-plume corrode-plume--tl" />
      <span className="corrode-plume corrode-plume--tr" />
      <span className="corrode-plume corrode-plume--bl" />
      <span className="corrode-plume corrode-plume--br" />

      <svg
        viewBox="0 0 300 360"
        preserveAspectRatio="none"
        fill="none"
        className="poison-haze-svg"
      >
        <defs>
          <radialGradient id={stainGradId} cx="50%" cy="50%" r="72%">
            <stop offset="32%" stopColor="#08140a" stopOpacity="0" />
            <stop offset="72%" stopColor="#1b3a1e" stopOpacity={heavy ? 0.58 : 0.44} />
            <stop offset="100%" stopColor="#050d07" stopOpacity={heavy ? 0.9 : 0.76} />
          </radialGradient>
          <radialGradient id={deepVenomId} cx="48%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#467230" stopOpacity={heavy ? 0.56 : 0.46} />
            <stop offset="48%" stopColor="#264b22" stopOpacity={heavy ? 0.34 : 0.26} />
            <stop offset="100%" stopColor="#142c16" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={brightVenomId} cx="52%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#7ba446" stopOpacity={heavy ? 0.52 : 0.42} />
            <stop offset="46%" stopColor="#4a7432" stopOpacity={heavy ? 0.3 : 0.22} />
            <stop offset="100%" stopColor="#244620" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Corrosive dark-olive vignette creeping in from the perimeter */}
        <rect className="corrode-vignette" x="0" y="0" width="300" height="360" fill={`url(#${stainGradId})`} />

        {/* Soft multi-stop radial venom clouds billowing inward from the corners */}
        <g>
          {clusters.map((c, i) => (
            <ellipse
              key={i}
              cx={c.cx}
              cy={c.cy}
              rx={c.rx}
              ry={c.ry}
              fill={`url(#${c.grad})`}
              className="corrode-cloud"
              style={
                {
                  animationDelay: c.delay,
                  '--c-dx': c.dx,
                  '--c-dy': c.dy,
                } as CSSProperties
              }
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

/** Grimdark hairline obsidian fractures & dark arterial blood seepage on life loss */
export function BloodSplatter({
  heavy,
  variant = 0,
}: {
  heavy: boolean;
  variant?: number;
}) {
  const uid = useId();
  const stainId = `blood-stain-${uid}`;
  const seepId = `blood-seep-${uid}`;
  const flipX = variant % 2 === 1 ? -1 : 1;

  // Sharp, needle-fine jagged gothic fractures ringing all 4 edges
  const mainCracks = [
    // Top edge fractures
    'M22 0 L27 14 L19 25 L26 39 L22 49',
    'M94 0 L88 12 L98 22 L91 34',
    'M166 0 L172 15 L161 28 L168 43 L163 54',
    'M242 0 L235 13 L245 24 L238 38',
    // Right edge fractures
    'M300 42 L284 48 L274 41 L260 50 L251 47',
    'M300 128 L285 122 L274 133 L261 127',
    'M300 214 L283 220 L273 211 L258 219',
    'M300 294 L286 289 L275 299 L264 294',
    // Bottom edge fractures
    'M260 360 L254 345 L263 333 L255 320',
    'M186 360 L193 346 L182 335 L189 322',
    'M112 360 L106 344 L117 332 L109 318',
    'M42 360 L48 347 L38 336 L44 324',
    // Left edge fractures
    'M0 54 L16 60 L26 51 L39 59 L48 56',
    'M0 144 L15 138 L26 149 L38 143',
    'M0 232 L17 238 L27 228 L40 236',
    'M0 306 L14 301 L25 311 L36 306',
  ];

  // Hairline capillary splinters branching off main cracks
  const hairlineSplinters = [
    'M27 14 L40 19 L46 14',
    'M19 25 L10 30',
    'M88 12 L76 17',
    'M172 15 L186 20 L192 15',
    'M161 28 L149 33',
    'M235 13 L222 18',
    'M284 48 L278 62',
    'M285 122 L280 109',
    'M283 220 L277 234',
    'M254 345 L240 340',
    'M106 344 L93 339',
    'M16 60 L22 74',
    'M17 238 L23 252',
    ...(heavy
      ? [
          'M26 39 L40 53 L36 69 L45 80',
          'M168 43 L156 59 L164 74',
          'M260 50 L244 62 L238 77',
          'M261 127 L243 138 L234 132',
          'M255 320 L242 303 L249 289',
          'M109 318 L121 301 L113 287',
          'M39 59 L54 70 L60 85',
          'M38 143 L54 153 L64 146',
          'M0 0 L20 19 L14 35',
          'M300 0 L280 20 L287 36',
          'M300 360 L279 340 L286 324',
          'M0 360 L21 340 L14 324',
        ]
      : []),
  ];

  return (
    <svg
      viewBox="0 0 300 360"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={`blood-splatter-svg${heavy ? ' is-heavy' : ''}`}
      style={{ transform: `scaleX(${flipX})` }}
    >
      <defs>
        <radialGradient id={stainId} cx="50%" cy="50%" r="65%">
          <stop offset="52%" stopColor="#3a0308" stopOpacity="0" />
          <stop offset="82%" stopColor="#4f040b" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#1f0004" stopOpacity="0.92" />
        </radialGradient>
        <linearGradient id={seepId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6b0710" stopOpacity="0.88" />
          <stop offset="65%" stopColor="#3b0207" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#1c0003" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Subtle dark arterial seepage staining the fractured perimeter */}
      <rect x="0" y="0" width="300" height="360" fill={`url(#${stainId})`} className="bleed-rim" />

      {/* Thin, understated dark-blood weeping streaks from key top & side cracks */}
      <g className="splatter-drips">
        <path d="M26 12 C27 32 25 56 26 78" stroke={`url(#${seepId})`} strokeWidth="2.1" strokeLinecap="round" />
        <path d="M167 14 C169 38 166 64 168 92" stroke={`url(#${seepId})`} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M239 12 C238 30 240 50 238 68" stroke={`url(#${seepId})`} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M16 58 C17 78 15 98 16 116" stroke={`url(#${seepId})`} strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
        <path d="M284 48 C285 68 283 90 284 110" stroke={`url(#${seepId})`} strokeWidth="1.7" strokeLinecap="round" opacity="0.85" />
        {heavy && (
          <>
            <path d="M92 10 C94 34 91 58 93 80" stroke={`url(#${seepId})`} strokeWidth="2" strokeLinecap="round" />
            <path d="M17 236 C18 258 16 280 17 298" stroke={`url(#${seepId})`} strokeWidth="1.7" strokeLinecap="round" />
            <path d="M283 218 C284 240 282 262 283 282" stroke={`url(#${seepId})`} strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
      </g>

      {/* Deep smoldering oxblood bleed inside the crack seams */}
      <g className="crack-glow">
        {mainCracks.map((d, i) => (
          <path
            key={`mg-${i}`}
            d={d}
            stroke="#9e111e"
            strokeWidth={heavy ? 3.2 : 2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          />
        ))}
        {hairlineSplinters.map((d, i) => (
          <path
            key={`sg-${i}`}
            d={d}
            stroke="#820b16"
            strokeWidth={heavy ? 2.1 : 1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.62"
          />
        ))}
      </g>

      {/* Razor-sharp blackened obsidian fissure cores */}
      <g className="crack-lines">
        {mainCracks.map((d, i) => (
          <path
            key={`mc-${i}`}
            d={d}
            stroke="#0e0002"
            strokeWidth={heavy ? 1.5 : 1.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {hairlineSplinters.map((d, i) => (
          <path
            key={`sc-${i}`}
            d={d}
            stroke="#0e0002"
            strokeWidth="0.85"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.9"
          />
        ))}
      </g>
    </svg>
  );
}

/** Subtle arcane mana sigil watermark rendered behind each card's life total */
export function ManaWatermark({ colorId }: { colorId: string }) {
  switch (colorId) {
    case 'azure':
      // Arcane droplet / tide sigil
      return (
        <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="card-watermark">
          <circle cx="60" cy="60" r="50" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 5" opacity="0.55" />
          <path d="M60 16 C75 40 90 55 90 73 A30 30 0 1 1 30 73 C30 55 45 40 60 16 Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M60 34 C69 49 77 59 77 71 A17 17 0 1 1 43 71 C43 59 51 49 60 34 Z" stroke="currentColor" strokeWidth="1.1" opacity="0.6" />
          <circle cx="60" cy="72" r="5" fill="currentColor" opacity="0.35" />
        </svg>
      );
    case 'ember':
      // Primal flame / sunburst sigil
      return (
        <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="card-watermark">
          <circle cx="60" cy="60" r="50" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.5" />
          <path d="M60 14 C71 33 88 46 88 69 A28 28 0 1 1 32 69 C32 56 38 46 46 37 C48 46 52 51 57 54 C59 38 58 26 60 14 Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M60 48 C66 57 73 63 73 73 A13 13 0 1 1 47 73 C47 67 51 62 55 57 C57 61 59 63 61 65 C60 59 59 54 60 48 Z" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
        </svg>
      );
    case 'verdant':
      // Ancient grove / twin-leaf sigil
      return (
        <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="card-watermark">
          <circle cx="60" cy="60" r="50" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 6" opacity="0.55" />
          <path d="M60 18 C82 32 92 54 84 78 C76 92 60 98 60 98 C60 98 44 92 36 78 C28 54 38 32 60 18 Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M60 22 V98 M60 46 L76 38 M60 62 L80 54 M60 46 L44 38 M60 62 L40 54 M60 76 L73 70 M60 76 L47 70" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
        </svg>
      );
    case 'violet':
      // Void eclipse / arcane crescent sigil
      return (
        <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="card-watermark">
          <circle cx="60" cy="60" r="50" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 5" opacity="0.5" />
          <path d="M74 22 A38 38 0 1 0 98 76 A30 30 0 1 1 74 22 Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M76 42 L80 50 L88 54 L80 58 L76 66 L72 58 L64 54 L72 50 Z" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="46" cy="70" r="14" stroke="currentColor" strokeWidth="1" opacity="0.45" />
        </svg>
      );
    case 'gold':
      // Radiant planeswalker star / sun sigil
      return (
        <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="card-watermark">
          <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
          <circle cx="60" cy="60" r="24" stroke="currentColor" strokeWidth="1.5" />
          <path d="M60 10 L65 36 M60 110 L55 84 M10 60 L36 55 M110 60 L84 65 M24 24 L43 43 M96 96 L77 77 M96 24 L77 43 M24 96 L43 77" stroke="currentColor" strokeWidth="1.4" />
          <path d="M60 44 L64 56 L76 60 L64 64 L60 76 L56 64 L44 60 L56 56 Z" fill="currentColor" opacity="0.3" />
        </svg>
      );
    case 'rose':
      // Arcane crystal lotus sigil
      return (
        <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="card-watermark">
          <polygon points="60,14 98,60 60,106 22,60" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
          <polygon points="60,28 84,60 60,92 36,60" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="60" cy="60" r="10" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
          <path d="M60 14 V106 M22 60 H98" stroke="currentColor" strokeWidth="1" opacity="0.4" />
        </svg>
      );
    case 'ivory':
      // Celestial halo / aegis sigil
      return (
        <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="card-watermark">
          <circle cx="60" cy="60" r="48" stroke="currentColor" strokeWidth="1.3" opacity="0.5" />
          <circle cx="60" cy="60" r="34" stroke="currentColor" strokeWidth="1.1" strokeDasharray="6 4" opacity="0.65" />
          <path d="M60 22 L88 38 V64 C88 81 76 93 60 100 C44 93 32 81 32 64 V38 Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M60 36 V84 M44 56 H76" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
        </svg>
      );
    default:
      // Teal astrolabe / planar compass sigil
      return (
        <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="card-watermark">
          <circle cx="60" cy="60" r="48" stroke="currentColor" strokeWidth="1.3" opacity="0.55" />
          <ellipse cx="60" cy="60" rx="48" ry="20" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
          <ellipse cx="60" cy="60" rx="20" ry="48" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
          <circle cx="60" cy="60" r="12" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
  }
}
