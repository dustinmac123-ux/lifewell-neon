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

/** Bubbling toxic venom overlay rising from the bottom of the card on poison gain */
export function PoisonBubbles({ heavy }: { heavy: boolean }) {
  const uid = useId();
  const bubbleGrad = `venom-b-${uid}`;
  const poolGrad = `venom-p-${uid}`;

  const bubbles = [
    { cx: 34, cy: 332, r: 10, delay: '0ms', dur: '1.25s', drift: '-6px' },
    { cx: 74, cy: 344, r: 6.5, delay: '90ms', dur: '1.15s', drift: '8px' },
    { cx: 112, cy: 336, r: 13, delay: '40ms', dur: '1.32s', drift: '-8px' },
    { cx: 152, cy: 348, r: 8, delay: '140ms', dur: '1.2s', drift: '6px' },
    { cx: 194, cy: 334, r: 11.5, delay: '60ms', dur: '1.28s', drift: '-7px' },
    { cx: 236, cy: 342, r: 7.5, delay: '110ms', dur: '1.18s', drift: '9px' },
    { cx: 268, cy: 330, r: 9.5, delay: '30ms', dur: '1.24s', drift: '-5px' },
    { cx: 52, cy: 354, r: 5, delay: '220ms', dur: '1.1s', drift: '5px' },
    { cx: 132, cy: 356, r: 6, delay: '260ms', dur: '1.15s', drift: '-6px' },
    { cx: 214, cy: 352, r: 5.5, delay: '200ms', dur: '1.12s', drift: '7px' },
    ...(heavy
      ? [
          { cx: 22, cy: 346, r: 8.5, delay: '160ms', dur: '1.22s', drift: '6px' },
          { cx: 92, cy: 326, r: 14, delay: '120ms', dur: '1.34s', drift: '-9px' },
          { cx: 174, cy: 324, r: 12.5, delay: '180ms', dur: '1.3s', drift: '8px' },
          { cx: 252, cy: 322, r: 11, delay: '150ms', dur: '1.26s', drift: '-8px' },
          { cx: 282, cy: 348, r: 7, delay: '240ms', dur: '1.16s', drift: '-5px' },
        ]
      : []),
  ];

  return (
    <svg
      viewBox="0 0 300 360"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={`poison-bubbles-svg${heavy ? ' is-heavy' : ''}`}
    >
      <defs>
        <radialGradient id={bubbleGrad} cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#d8ff9e" stopOpacity="0.95" />
          <stop offset="38%" stopColor="#58f079" stopOpacity="0.72" />
          <stop offset="78%" stopColor="#148c3b" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#08421b" stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id={poolGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#54f574" stopOpacity="0.52" />
          <stop offset="55%" stopColor="#17943f" stopOpacity="0.74" />
          <stop offset="100%" stopColor="#093818" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Simmering toxic venom pool along bottom edge */}
      <path
        className="venom-pool"
        d="M-6 366 L306 366 L306 328 C282 320 264 336 240 326 C216 316 198 334 172 324 C146 314 128 334 102 325 C76 316 56 334 30 324 C12 318 -6 330 -6 330 Z"
        fill={`url(#${poolGrad})`}
      />

      {/* Rising toxic bubbles with glossy specular crescent */}
      {bubbles.map((b, i) => (
        <g
          key={i}
          className="venom-bubble"
          style={
            {
              '--b-delay': b.delay,
              '--b-dur': b.dur,
              '--b-drift': b.drift,
            } as CSSProperties
          }
        >
          <circle
            cx={b.cx}
            cy={b.cy}
            r={b.r}
            fill={`url(#${bubbleGrad})`}
            stroke="#9dff6e"
            strokeOpacity="0.75"
            strokeWidth="1.1"
          />
          <ellipse
            cx={b.cx - b.r * 0.3}
            cy={b.cy - b.r * 0.32}
            rx={b.r * 0.32}
            ry={b.r * 0.18}
            transform={`rotate(-32 ${b.cx - b.r * 0.3} ${b.cy - b.r * 0.32})`}
            fill="#f4ffd8"
            fillOpacity="0.88"
          />
        </g>
      ))}
    </svg>
  );
}

/** Whole-border fractured crack & bleeding overlay on life loss */
export function BloodSplatter({
  heavy,
  variant = 0,
}: {
  heavy: boolean;
  variant?: number;
}) {
  const uid = useId();
  const rimId = `blood-rim-${uid}`;
  const dripId = `blood-drip-${uid}`;
  const flipX = variant % 2 === 1 ? -1 : 1;

  // Jagged branching fracture paths ringing all 4 edges (top, right, bottom, left)
  const primaryCracks = [
    // Top edge fissures
    'M28 0 L34 15 L25 27 L31 40',
    'M34 15 L47 21 L54 14',
    'M96 0 L91 14 L103 24 L97 35',
    'M91 14 L79 20',
    'M162 0 L169 16 L157 28 L164 42',
    'M169 16 L184 22',
    'M236 0 L229 14 L240 26 L232 39',
    'M229 14 L216 19',
    // Right edge fissures
    'M300 44 L283 51 L272 44 L258 53',
    'M283 51 L276 66',
    'M300 124 L284 118 L273 130 L259 124',
    'M284 118 L279 104',
    'M300 206 L282 213 L271 203 L257 212',
    'M300 284 L285 278 L274 290 L262 283',
    // Bottom edge fissures
    'M258 360 L251 344 L261 331 L252 318',
    'M251 344 L236 339',
    'M194 360 L201 345 L189 333 L196 320',
    'M118 360 L111 343 L123 331 L115 317',
    'M111 343 L97 338',
    'M48 360 L55 346 L44 333 L51 321',
    // Left edge fissures
    'M0 56 L17 62 L27 52 L40 60',
    'M17 62 L24 77',
    'M0 142 L16 136 L28 148 L41 142',
    'M0 226 L18 232 L29 221 L42 229',
    'M18 232 L25 247',
    'M0 302 L15 296 L27 308 L38 301',
  ];

  // Deeper inward spiderweb splits for heavy 5+ damage hits
  const heavyCracks = [
    'M31 40 L44 56 L38 72',
    'M164 42 L152 60 L161 74',
    'M258 53 L242 64 L235 80',
    'M259 124 L240 135 L231 128',
    'M252 318 L238 300 L246 286',
    'M115 317 L127 299 L118 286',
    'M40 60 L56 71 L63 86',
    'M41 142 L58 152 L67 144',
    'M0 0 L22 20 L16 38',
    'M300 0 L278 22 L286 38',
    'M300 360 L277 338 L285 320',
    'M0 360 L23 338 L15 320',
  ];

  const allCracks = heavy ? [...primaryCracks, ...heavyCracks] : primaryCracks;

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
        <linearGradient id={rimId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d91024" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#8f0414" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#52000a" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={dripId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cc0c20" stopOpacity="0.96" />
          <stop offset="70%" stopColor="#850210" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#4a0008" stopOpacity="0.86" />
        </linearGradient>
      </defs>

      {/* Whole-perimeter organic bleeding border rim (top, right, bottom, left) */}
      <g className="bleed-rim">
        {/* Top bleeding edge */}
        <path
          d="M-4 -4 L304 -4 L304 16 C284 22 272 10 250 18 C230 25 224 10 202 15 C180 20 174 30 160 22 C145 14 134 22 114 16 C96 10 88 26 70 18 C52 10 42 26 24 18 C10 12 -4 20 -4 20 Z"
          fill={`url(#${rimId})`}
        />
        {/* Bottom bleeding edge */}
        <path
          d="M-4 364 L304 364 L304 344 C286 338 274 352 254 342 C236 334 222 350 200 344 C182 338 170 350 150 344 C132 338 122 352 102 342 C82 334 68 350 48 344 C30 338 16 350 -4 342 Z"
          fill={`url(#${rimId})`}
        />
        {/* Left bleeding edge */}
        <path
          d="M-4 -4 L14 -4 C20 20 8 44 18 68 C26 88 10 112 16 140 C22 168 8 194 18 226 C26 250 10 278 16 306 C20 326 10 346 14 364 L-4 364 Z"
          fill={`url(#${rimId})`}
        />
        {/* Right bleeding edge */}
        <path
          d="M304 -4 L286 -4 C280 22 292 48 282 74 C274 96 290 120 284 148 C278 176 292 204 282 234 C274 260 290 286 284 314 C280 334 290 348 286 364 L304 364 Z"
          fill={`url(#${rimId})`}
        />
      </g>

      {/* Running blood rivulets & drips oozing from cracks all along the border */}
      <g className="splatter-drips">
        {/* Top border drips running down */}
        <path d="M31 12 C34 32 35 54 31 66 C30 71 24 71 24 65 C23 50 28 30 31 12 Z" fill={`url(#${dripId})`} />
        <path d="M96 10 C99 28 100 44 96 54 C95 58 90 58 90 53 C90 42 93 26 96 10 Z" fill={`url(#${dripId})`} opacity="0.92" />
        <path d="M164 14 C168 38 169 64 165 80 C163 86 156 86 156 79 C155 62 160 36 164 14 Z" fill={`url(#${dripId})`} />
        <path d="M234 11 C237 30 238 48 234 60 C233 64 227 64 227 59 C227 46 231 28 234 11 Z" fill={`url(#${dripId})`} opacity="0.92" />
        <path d="M274 10 C277 24 278 38 275 48 C274 52 269 52 269 47 C269 36 271 22 274 10 Z" fill={`url(#${dripId})`} opacity="0.86" />

        {/* Side border oozing drips */}
        <path d="M14 60 C18 78 19 96 16 108 C15 112 10 112 10 107 C9 94 11 76 14 60 Z" fill={`url(#${dripId})`} opacity="0.9" />
        <path d="M16 226 C20 244 21 262 18 274 C17 278 12 278 12 273 C11 260 13 242 16 226 Z" fill={`url(#${dripId})`} opacity="0.88" />
        <path d="M286 52 C290 70 291 90 288 102 C287 106 282 106 282 101 C281 88 283 68 286 52 Z" fill={`url(#${dripId})`} opacity="0.9" />
        <path d="M284 208 C288 226 289 246 286 258 C285 262 280 262 280 257 C279 244 281 224 284 208 Z" fill={`url(#${dripId})`} opacity="0.88" />

        {/* Blood splatter flecks near perimeter fissures */}
        <circle cx="58" cy="34" r="3.2" fill="#c90f22" opacity="0.88" />
        <circle cx="128" cy="28" r="2.5" fill="#d91426" opacity="0.82" />
        <circle cx="204" cy="30" r="3" fill="#b80a1c" opacity="0.86" />
        <circle cx="268" cy="144" r="3" fill="#c20b1d" opacity="0.84" />
        <circle cx="32" cy="162" r="2.8" fill="#c20b1d" opacity="0.84" />
        <circle cx="82" cy="332" r="3.2" fill="#b80a1c" opacity="0.85" />
        <circle cx="222" cy="328" r="3" fill="#c90f22" opacity="0.85" />

        {heavy && (
          <>
            <path d="M62 12 C66 36 67 60 63 74 C61 80 55 80 55 73 C54 58 58 34 62 12 Z" fill={`url(#${dripId})`} />
            <path d="M198 10 C202 34 203 58 199 72 C197 78 191 78 191 71 C190 56 194 32 198 10 Z" fill={`url(#${dripId})`} />
            <path d="M15 138 C20 162 21 184 18 198 C16 203 10 203 10 197 C9 182 12 160 15 138 Z" fill={`url(#${dripId})`} />
            <path d="M285 122 C290 146 291 170 288 184 C286 189 280 189 280 183 C279 168 282 144 285 122 Z" fill={`url(#${dripId})`} />
            <circle cx="48" cy="86" r="3.8" fill="#d91224" opacity="0.88" />
            <circle cx="246" cy="82" r="3.6" fill="#d91224" opacity="0.88" />
            <circle cx="146" cy="326" r="3.6" fill="#c40c1e" opacity="0.86" />
            <circle cx="252" cy="296" r="3.4" fill="#c40c1e" opacity="0.86" />
          </>
        )}
      </g>

      {/* Glowing crimson blood seeping through the fracture cracks */}
      <g className="crack-glow">
        {allCracks.map((d, i) => (
          <path
            key={`g-${i}`}
            d={d}
            stroke="#ff1f34"
            strokeWidth={heavy ? 4.2 : 3.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />
        ))}
      </g>

      {/* Razor-sharp fractured obsidian crack cores splitting the border */}
      <g className="crack-lines">
        {allCracks.map((d, i) => (
          <path
            key={`c-${i}`}
            d={d}
            stroke="#1a0004"
            strokeWidth={heavy ? 2 : 1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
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
