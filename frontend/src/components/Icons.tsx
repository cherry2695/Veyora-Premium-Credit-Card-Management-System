import { useId, type SVGProps } from 'react';

/**
 * Glossy spherical VEYORA brand emblem matching the exact proportions and
 * violet-to-blue palette of the reference logo, crafted with a sleek V-wave ribbon.
 */
export function VeyoraLogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  const uid = useId();
  const bgId = `${uid}-bg`;
  const ribId = `${uid}-rib`;
  const hlId = `${uid}-hl`;
  const clipId = `${uid}-clip`;
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="2" y1="6" x2="38" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6D4BFF" />
          <stop offset="52%" stopColor="#3B6BFF" />
          <stop offset="100%" stopColor="#1A9BFF" />
        </linearGradient>
        <linearGradient id={ribId} x1="10" y1="10" x2="29" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#EAF4FF" />
          <stop offset="100%" stopColor="#C8E4FF" />
        </linearGradient>
        <radialGradient id={hlId} cx="30%" cy="22%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clipId}>
          <circle cx="20" cy="20" r="18" />
        </clipPath>
      </defs>

      <circle cx="20" cy="20" r="18" fill={`url(#${bgId})`} />

      {/* Sculpted diagonal V-wave ribbon */}
      <g clipPath={`url(#${clipId})`}>
        <path
          d="M7.5 8.5C11.2 13.5 14.3 20.6 17.8 29.8C19 32.9 21.6 32.9 22.9 29.7C26.5 20.7 28.9 14.4 33.4 9.5C30.3 10.6 27.6 12.2 25.4 15.8C23.1 19.6 21.4 23.6 20.3 26.8C19.2 23.6 17.1 18.6 14.4 14.3C12.3 11.1 10.2 9.4 7.5 8.5Z"
          fill={`url(#${ribId})`}
        />
        <ellipse cx="14" cy="10" rx="14" ry="9" fill={`url(#${hlId})`} />
      </g>

      <circle cx="20" cy="20" r="17.5" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
    </svg>
  );
}

/** Realistic champagne-gold brushed metallic EMV chip matching the reference cards */
export function EmvChip({ className = 'w-11 h-8' }: { className?: string }) {
  const uid = useId();
  const goldId = `${uid}-gold`;
  const sheenId = `${uid}-sheen`;
  return (
    <svg
      viewBox="0 0 54 41"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={goldId} x1="0" y1="0" x2="54" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ECE1C6" />
          <stop offset="28%" stopColor="#D5C29B" />
          <stop offset="56%" stopColor="#EFE5CC" />
          <stop offset="82%" stopColor="#C7B28A" />
          <stop offset="100%" stopColor="#DFCFAF" />
        </linearGradient>
        <linearGradient id={sheenId} x1="0" y1="0" x2="54" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.0)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.22)" />
        </linearGradient>
      </defs>
      <rect
        x="0.75"
        y="0.75"
        width="52.5"
        height="39.5"
        rx="7.5"
        fill={`url(#${goldId})`}
        stroke="rgba(75, 58, 30, 0.35)"
        strokeWidth="1.2"
      />
      <rect
        x="0.75"
        y="0.75"
        width="52.5"
        height="39.5"
        rx="7.5"
        fill={`url(#${sheenId})`}
      />
      {/* EMV Contact pad cuts */}
      <g stroke="rgba(68, 52, 26, 0.58)" strokeWidth="1.15" strokeLinecap="round">
        {/* Vertical dividers */}
        <path d="M18 1.5V39.5" />
        <path d="M36 1.5V39.5" />
        {/* Center rounded vertical capsule */}
        <path d="M18 11.5C22.5 11.5 23.5 11.5 27 11.5C30.5 11.5 31.5 11.5 36 11.5" />
        <path d="M18 29.5C22.5 29.5 23.5 29.5 27 29.5C30.5 29.5 31.5 29.5 36 29.5" />
        {/* Left horizontal cuts */}
        <path d="M1.2 13.5H18" />
        <path d="M1.2 27.5H18" />
        {/* Right horizontal cuts */}
        <path d="M36 13.5H52.8" />
        <path d="M36 27.5H52.8" />
        {/* Inner center notch */}
        <path d="M22.5 11.5V29.5" strokeOpacity="0.4" />
        <path d="M31.5 11.5V29.5" strokeOpacity="0.4" />
      </g>
    </svg>
  );
}

/** Crisp italic VISA wordmark matching the card corner placement */
export function VisaWordmark({ className = 'h-5 w-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 26"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="VISA"
    >
      <path d="M31.4 1.3L21.3 24.7H14.7L9.7 5.9C9.4 4.7 9.1 4.3 8.2 3.8C6.6 2.9 4 2.1 1.7 1.6L1.9 1.3H12.5C13.9 1.3 15.1 2.2 15.4 3.8L18 17.7L24.5 1.3H31.4ZM57.2 17.1C57.2 10.9 48.6 10.6 48.7 7.8C48.7 7 49.5 6.1 51.3 5.8C52.2 5.7 54.6 5.6 57.3 6.9L58.4 1.9C56.9 1.4 55 0.9 52.6 0.9C46.5 0.9 42.2 4.1 42.2 8.7C42.1 12.1 45.2 14 47.6 15.1C50 16.3 50.8 17.1 50.8 18.1C50.8 19.7 48.9 20.4 47.1 20.4C44 20.4 42.2 19.6 40.8 18.9L39.7 24.1C41.2 24.7 43.9 25.3 46.7 25.3C53.2 25.3 57.2 22.1 57.2 17.1ZM73.5 24.7H79.3L74.3 1.3H69C67.8 1.3 66.8 2 66.3 3.1L57.1 24.7H63.6L64.9 21.1H72.8L73.5 24.7ZM66.7 16.2L69.9 7.3L71.8 16.2H66.7ZM40.2 1.3L35.1 24.7H28.9L34 1.3H40.2Z" />
    </svg>
  );
}

/** Solid white shopping bag icon (matching nav bar right icon & Shopping card badge) */
export function SolidBagIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M8.5 7.5V6.75C8.5 4.68 10.07 3 12 3C13.93 3 15.5 4.68 15.5 6.75V7.5H17.6C18.67 7.5 19.56 8.33 19.65 9.4L20.38 18.2C20.5 19.67 19.34 20.92 17.87 20.92H6.13C4.66 20.92 3.5 19.67 3.62 18.2L4.35 9.4C4.44 8.33 5.33 7.5 6.4 7.5H8.5ZM10.15 7.5H13.85V6.75C13.85 5.59 13.02 4.65 12 4.65C10.98 4.65 10.15 5.59 10.15 6.75V7.5Z" />
    </svg>
  );
}

/** Solid white notification bell icon (matching nav bar) */
export function SolidBellIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M12 2.5C11.17 2.5 10.5 3.17 10.5 4V4.45C7.6 5.14 5.5 7.75 5.5 10.85V15.3L4.04 16.96C3.52 17.55 3.94 18.5 4.74 18.5H19.26C20.06 18.5 20.48 17.55 19.96 16.96L18.5 15.3V10.85C18.5 7.75 16.4 5.14 13.5 4.45V4C13.5 3.17 12.83 2.5 12 2.5ZM9.65 19.6C9.92 20.72 10.88 21.5 12 21.5C13.12 21.5 14.08 20.72 14.35 19.6H9.65Z" />
    </svg>
  );
}

/** Solid golden reward coin badge icon (matching nav pill) */
export function RewardCoinIcon(props: SVGProps<SVGSVGElement>) {
  const uid = useId();
  const outerId = `${uid}-outer`;
  const innerId = `${uid}-inner`;
  return (
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <defs>
        <linearGradient id={outerId} x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE96D" />
          <stop offset="48%" stopColor="#FFB800" />
          <stop offset="100%" stopColor="#D67C00" />
        </linearGradient>
        <radialGradient id={innerId} cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#FFF08E" />
          <stop offset="62%" stopColor="#FFBC0D" />
          <stop offset="100%" stopColor="#DE8900" />
        </radialGradient>
      </defs>
      <circle cx="14" cy="14" r="13" fill={`url(#${outerId})`} />
      <circle cx="14" cy="14" r="9.8" fill={`url(#${innerId})`} stroke="#E28F00" strokeWidth="1" />
      <path
        d="M14 8.7V19.3M16.4 11.4C16.1 10.3 15.15 9.75 13.9 9.75C12.4 9.75 11.45 10.55 11.45 11.65C11.45 12.75 12.45 13.25 14.1 13.6C15.75 13.95 16.6 14.5 16.6 15.65C16.6 16.9 15.45 17.75 13.95 17.75C12.55 17.75 11.5 17.1 11.2 15.95"
        stroke="#B86600"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Filled yellow lightning bolt for the Lifetime Free Cards pill */
export function LightningIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M13.5 2.1L5.4 13.2C5.08 13.64 5.4 14.25 5.95 14.25H11.2L10.1 21.35C10.01 21.95 10.76 22.3 11.15 21.82L18.9 10.7C19.22 10.25 18.9 9.65 18.35 9.65H13.15L14.55 2.65C14.66 2.08 13.86 1.62 13.5 2.1Z" />
    </svg>
  );
}

/** Crisp solid airplane silhouette for the Travel card badge */
export function CardPlaneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M21 15.8V14L13.5 9.3V4.3C13.5 3.47 12.83 2.8 12 2.8C11.17 2.8 10.5 3.47 10.5 4.3V9.3L3 14V15.8L10.5 13.4V18.3L8.5 19.8V21.2L12 20.1L15.5 21.2V19.8L13.5 18.3V13.4L21 15.8Z" />
    </svg>
  );
}

/** Crisp dual circular refresh arrows for the Cashback card badge */
export function CardCashbackIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M20 11A8.1 8.1 0 0 0 5.5 7L4 9" />
      <path d="M4 4.5V9H8.5" />
      <path d="M4 13A8.1 8.1 0 0 0 18.5 17L20 15" />
      <path d="M20 19.5V15H15.5" />
    </svg>
  );
}

/** Crisp briefcase icon for the Business card badge */
export function CardBriefcaseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M9 5.5C9 4.67 9.67 4 10.5 4H13.5C14.33 4 15 4.67 15 5.5V7H19C20.1 7 21 7.9 21 9V11.8H13.7V11H10.3V11.8H3V9C3 7.9 3.9 7 5 7H9V5.5ZM10.6 7H13.4V5.6H10.6V7ZM3 13.4H10.3V14.2C10.3 14.64 10.66 15 11.1 15H12.9C13.34 15 13.7 14.64 13.7 14.2V13.4H21V18C21 19.1 20.1 20 19 20H5C3.9 20 3 19.1 3 18V13.4Z" />
    </svg>
  );
}

/** Subtle dark perspective grid rendered along left and right edges behind the hero */
export function PerspectiveGridBackground() {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.82]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gridFadeLeft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
          <stop offset="32%" stopColor="rgba(255,255,255,0.03)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0)" />
          <stop offset="68%" stopColor="rgba(255,255,255,0.03)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.16)" />
        </linearGradient>
        <linearGradient id="gridFadeVert" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
          <stop offset="55%" stopColor="rgba(255,255,255,0.09)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <mask id="gridMask">
          <rect width="1600" height="900" fill="url(#gridFadeLeft)" />
        </mask>
      </defs>
      <g mask="url(#gridMask)" stroke="url(#gridFadeVert)" strokeWidth="1" fill="none">
        {/* Left receding perspective wall lines */}
        <path d="M0 110 L420 265" />
        <path d="M0 205 L420 315" />
        <path d="M0 305 L420 370" />
        <path d="M0 415 L420 425" />
        <path d="M0 530 L420 480" />
        <path d="M0 645 L420 535" />
        {/* Left verticals converging in depth */}
        <line x1="72" y1="0" x2="72" y2="700" />
        <line x1="158" y1="0" x2="158" y2="680" />
        <line x1="254" y1="0" x2="254" y2="660" />
        <line x1="342" y1="0" x2="342" y2="640" />

        {/* Right receding perspective wall lines */}
        <path d="M1600 110 L1180 265" />
        <path d="M1600 205 L1180 315" />
        <path d="M1600 305 L1180 370" />
        <path d="M1600 415 L1180 425" />
        <path d="M1600 530 L1180 480" />
        <path d="M1600 645 L1180 535" />
        {/* Right verticals converging in depth */}
        <line x1="1528" y1="0" x2="1528" y2="700" />
        <line x1="1442" y1="0" x2="1442" y2="680" />
        <line x1="1346" y1="0" x2="1346" y2="660" />
        <line x1="1258" y1="0" x2="1258" y2="640" />
      </g>
    </svg>
  );
}
