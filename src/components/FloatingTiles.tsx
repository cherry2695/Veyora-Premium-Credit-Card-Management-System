import { motion } from 'framer-motion';

/** Glossy 3D-shaded stylized avatar portrait matching the warm fedora-hat aesthetic */
export function StylizedAvatar({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="User avatar"
    >
      <defs>
        <radialGradient id="avBg" cx="32%" cy="22%" r="85%">
          <stop offset="0%" stopColor="#FFF6DC" />
          <stop offset="55%" stopColor="#F8E2B0" />
          <stop offset="100%" stopColor="#DFBC76" />
        </radialGradient>
        <linearGradient id="avShirt" x1="20" y1="76" x2="78" y2="102" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE17A" />
          <stop offset="55%" stopColor="#E5B64C" />
          <stop offset="100%" stopColor="#B87E25" />
        </linearGradient>
        <linearGradient id="avSkin" x1="36" y1="38" x2="66" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D6955C" />
          <stop offset="50%" stopColor="#9C5D34" />
          <stop offset="100%" stopColor="#5D3219" />
        </linearGradient>
        <linearGradient id="avHatCrown" x1="34" y1="12" x2="68" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#805032" />
          <stop offset="48%" stopColor="#4F2B18" />
          <stop offset="100%" stopColor="#2B150A" />
        </linearGradient>
        <linearGradient id="avHatBrim" x1="12" y1="36" x2="88" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8BE8A" />
          <stop offset="30%" stopColor="#8F5A34" />
          <stop offset="68%" stopColor="#4A2714" />
          <stop offset="100%" stopColor="#251208" />
        </linearGradient>
      </defs>

      <rect width="100" height="100" fill="url(#avBg)" />

      {/* Warm soft shoulders / golden collared shirt */}
      <path d="M18 102C21 84 36 77 50 77C65 77 80 84 83 102H18Z" fill="url(#avShirt)" />
      {/* Shirt collar shadow */}
      <path d="M40 77L50 86L60 77L54 73H46L40 77Z" fill="#6E421B" opacity="0.55" />

      {/* Neck */}
      <rect x="44" y="65" width="13" height="16" rx="6" fill="url(#avSkin)" />

      {/* Stylized head */}
      <ellipse cx="51" cy="53" rx="15" ry="18" fill="url(#avSkin)" />
      {/* Dramatic sunlit rim highlight on left cheek */}
      <path d="M36.5 48C37 58 41 67 48 69C42 64 39.5 56 39.5 47.5L36.5 48Z" fill="#F2BE86" opacity="0.45" />
      {/* Nose */}
      <path d="M51 49C53.2 52 54 55 52.8 57C51.4 58 49.4 57.3 49 56" fill="#7D4322" />
      {/* Neat stylized mustache */}
      <path d="M45 60.5C47.5 58.6 54.5 58.5 57.5 60.8C55.5 62.6 47.2 62.6 45 60.5Z" fill="#2A150B" />
      {/* Ear */}
      <ellipse cx="36" cy="53" rx="3.2" ry="4.8" fill="#8B4F2B" />

      {/* Dark round sunglasses under hat brim */}
      <g>
        <ellipse cx="47.5" cy="49" rx="5.2" ry="3.8" fill="#181210" />
        <ellipse cx="58.2" cy="48.5" rx="4.6" ry="3.6" fill="#120E0D" />
        <path d="M52.5 48.8H53.8" stroke="#1E1714" strokeWidth="1.6" />
        <path d="M44.5 47.6C45.5 46.8 47.5 46.6 49.2 47" stroke="#EBC38D" strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />
      </g>

      {/* Hat shadow cast on forehead */}
      <path d="M36 44C44 41 59 41 66 43.5C65 46.5 56 46.5 36 44Z" fill="#1F0E06" opacity="0.55" />

      {/* Hat brim */}
      <path
        d="M11 43.5C24 41 44 37.5 63 38.5C75 39 84 40 89 41.5C80 46 62 47.5 44 47C26 46.5 16 45.5 11 43.5Z"
        fill="url(#avHatBrim)"
      />
      {/* Brim specular top lip */}
      <path
        d="M13 43.2C25 41 44 38 62 38.8"
        stroke="#F6D5A4"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* Hat crown */}
      <path
        d="M34 40L37 22C38.2 15.8 43 13.8 50 14.2C56.8 14.5 62.5 16.4 64 22.8L67.5 39.2C56 38.2 44 38.5 34 40Z"
        fill="url(#avHatCrown)"
      />
      {/* Subtle fedora pinch highlight */}
      <path d="M38 22.5C42 17 48 16.2 52 16.5C46 18.8 43 22 41.5 32L38 22.5Z" fill="#AA734E" opacity="0.4" />
      {/* Hat ribbon band */}
      <path d="M34.5 35.8C45.5 34.4 57 34.2 67 35.2L67.5 39.2C56 38.2 44 38.5 34 40L34.5 35.8Z" fill="#231209" />
    </svg>
  );
}

/** Glossy 3D gift box icon rendered crisply inside the left floating dark-glass tile */
function Gift3DIcon() {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[68%] h-[68%] drop-shadow-[0_10px_18px_rgba(32,88,255,0.45)]" aria-hidden="true">
      <defs>
        <linearGradient id="giftLeft" x1="18" y1="42" x2="50" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B8BFF" />
          <stop offset="100%" stopColor="#144BD6" />
        </linearGradient>
        <linearGradient id="giftRight" x1="50" y1="42" x2="82" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#266DF5" />
          <stop offset="100%" stopColor="#0D34A8" />
        </linearGradient>
        <linearGradient id="giftLidTop" x1="20" y1="24" x2="80" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#65ACFF" />
          <stop offset="100%" stopColor="#2D6DF7" />
        </linearGradient>
        <linearGradient id="giftRibbonV" x1="40" y1="30" x2="60" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C178FF" />
          <stop offset="50%" stopColor="#8A48FF" />
          <stop offset="100%" stopColor="#5C28D6" />
        </linearGradient>
        <linearGradient id="giftBowL" x1="26" y1="12" x2="50" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DF9BFF" />
          <stop offset="65%" stopColor="#9451FF" />
          <stop offset="100%" stopColor="#602BD4" />
        </linearGradient>
        <linearGradient id="giftBowR" x1="74" y1="12" x2="50" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C980FF" />
          <stop offset="70%" stopColor="#7C3CF5" />
          <stop offset="100%" stopColor="#4F21BF" />
        </linearGradient>
      </defs>

      {/* Box base left & right faces */}
      <path d="M21 44L50 56.5V86L23.5 74.5C21.9 73.8 21 72.3 21 70.6V44Z" fill="url(#giftLeft)" />
      <path d="M79 44L50 56.5V86L76.5 74.5C78.1 73.8 79 72.3 79 70.6V44Z" fill="url(#giftRight)" />

      {/* Ribbon vertical stripes on left & right faces */}
      <path d="M32 48.7L40.5 52.4V81.8L32 78.2V48.7Z" fill="url(#giftRibbonV)" />
      <path d="M59.5 52.4L68 48.7V78.2L59.5 81.8V52.4Z" fill="#6D32E3" />

      {/* Subtle shadow beneath lid */}
      <path d="M21 44L50 56.5L79 44V49.5L50 62L21 49.5V44Z" fill="#071854" opacity="0.45" />

      {/* Lid side skirt */}
      <path d="M16 36.5L50 51V60L17.5 46C16.6 45.6 16 44.7 16 43.7V36.5Z" fill="#327CFA" />
      <path d="M84 36.5L50 51V60L82.5 46C83.4 45.6 84 44.7 84 43.7V36.5Z" fill="#1C52DE" />

      {/* Lid top diamond */}
      <path d="M50 22L84 36.5L50 51L16 36.5L50 22Z" fill="url(#giftLidTop)" />
      {/* Lid highlight rim */}
      <path d="M17.5 36.5L50 22.8L82.5 36.5" stroke="#B6DAFF" strokeWidth="1.2" strokeOpacity="0.65" />

      {/* Cross ribbons across lid */}
      <path d="M29 30.8L37.5 27.2L71.5 41.7L63 45.4L29 30.8Z" fill="url(#giftRibbonV)" />
      <path d="M62.5 27.2L71 30.8L37 45.4L28.5 41.7L62.5 27.2Z" fill="url(#giftRibbonV)" />
      <path d="M28.5 41.7L37 45.4V54.3L28.5 50.6V41.7Z" fill="#A964FF" />
      <path d="M63 45.4L71.5 41.7V50.6L63 54.3V45.4Z" fill="#7036E5" />

      {/* Glossy double-loop bow */}
      <path d="M50 32.5C41 29.5 30 25 28 19C26.5 14.5 30.5 11.2 35.5 12.8C41.8 14.8 46.8 23.2 50 32.5Z" fill="url(#giftBowL)" />
      <path d="M50 32.5C59 29.5 70 25 72 19C73.5 14.5 69.5 11.2 64.5 12.8C58.2 14.8 53.2 23.2 50 32.5Z" fill="url(#giftBowR)" />
      {/* Inner loop folds */}
      <path d="M47 29.5C41 26.5 34.5 22.8 33.5 19.5C32.8 17.4 34.6 16.2 37 17C40.5 18.2 44.2 23.5 47 29.5Z" fill="#511FB8" opacity="0.55" />
      <path d="M53 29.5C59 26.5 65.5 22.8 66.5 19.5C67.2 17.4 65.4 16.2 63 17C59.5 18.2 55.8 23.5 53 29.5Z" fill="#4318A0" opacity="0.55" />
      {/* Bow specular knot */}
      <ellipse cx="50" cy="32.5" rx="5.5" ry="4.5" fill="#B876FF" />
      <path d="M47 30.5C48.5 29.4 51.2 29.4 52.8 30.6" stroke="#F4DEFF" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

/** Glossy 3D-shaded white/silver & cobalt-blue airplane rendered inside upper-right tile */
function Plane3DIcon() {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[72%] h-[72%] drop-shadow-[0_12px_20px_rgba(40,120,255,0.42)]" aria-hidden="true">
      <defs>
        <linearGradient id="plFuselage" x1="20" y1="74" x2="78" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9AB8E8" />
          <stop offset="35%" stopColor="#E6F0FF" />
          <stop offset="68%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DCEBFF" />
        </linearGradient>
        <linearGradient id="plWing" x1="16" y1="40" x2="82" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#489FFF" />
          <stop offset="55%" stopColor="#1D66F0" />
          <stop offset="100%" stopColor="#0C3BA8" />
        </linearGradient>
        <linearGradient id="plWingLit" x1="18" y1="26" x2="54" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#72B8FF" />
          <stop offset="100%" stopColor="#266FF5" />
        </linearGradient>
      </defs>

      <g transform="rotate(0 50 50)">
        {/* Rear horizontal stabilizers */}
        <path d="M24 62L14 58L19 52L34 57L24 62Z" fill="#2A74F7" />
        <path d="M35 72L39 83L45 78L41 64L35 72Z" fill="#1854D4" />

        {/* Far left swept wing */}
        <path d="M44 45L19 30C17.2 28.9 15.8 30.8 17.2 32.5L36 53L48 48L44 45Z" fill="url(#plWingLit)" />
        {/* Engine pod far */}
        <ellipse cx="33" cy="39" rx="5.5" ry="3.2" transform="rotate(-42 33 39)" fill="#1547BA" />
        <ellipse cx="35.5" cy="36.5" rx="2" ry="2.6" transform="rotate(-42 35.5 36.5)" fill="#0B235E" />

        {/* Main sleek cylindrical fuselage */}
        <path
          d="M20 75C18.5 73.5 19.5 69.8 24 64.5L58.5 28.5C67 19.8 75.5 17 78.2 19.8C81 22.6 78 31 69.5 39.5L33.5 74C28.2 78.8 22.2 77.2 20 75Z"
          fill="url(#plFuselage)"
        />
        {/* Cockpit dark windshield */}
        <path d="M68.5 25.5C71.2 24.4 73.8 24.8 74.5 26.8C73 27.6 71.2 28 69.5 27.5L68.5 25.5Z" fill="#152B5C" />
        {/* Subtle belly shading along fuselage */}
        <path
          d="M24 76C27 77.5 30.5 76.2 34 73L69.5 39C74 34.6 77 30 78 26.2L73.5 31L28.5 74L24 76Z"
          fill="#6C91CC"
          opacity="0.45"
        />

        {/* Near right swept wing */}
        <path d="M51 51L67 79C68.1 80.9 70.6 79.8 70 77.6L61 45L51 51Z" fill="url(#plWing)" />
        {/* Wing leading edge highlight */}
        <path d="M60.2 46L69.2 78" stroke="#9DCEFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
        {/* Engine pod near */}
        <ellipse cx="59.5" cy="60.5" rx="6" ry="3.4" transform="rotate(-44 59.5 60.5)" fill="#1852CC" />
        <ellipse cx="62" cy="58" rx="2.1" ry="2.8" transform="rotate(-44 62 58)" fill="#0B235E" />

        {/* Vertical blue tailfin */}
        <path d="M23 65L16.5 49C15.9 47.4 17.5 46.2 19 47.2L35 61L23 65Z" fill="url(#plWingLit)" />
      </g>
    </svg>
  );
}

/** Glossy 3D-shaded lavender-violet shopping tote rendered inside lower-right tile */
function Bag3DIcon() {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[64%] h-[64%] drop-shadow-[0_12px_20px_rgba(138,76,255,0.45)]" aria-hidden="true">
      <defs>
        <linearGradient id="bagBody" x1="22" y1="34" x2="72" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B987FF" />
          <stop offset="52%" stopColor="#854DFF" />
          <stop offset="100%" stopColor="#5C2AD9" />
        </linearGradient>
        <linearGradient id="bagSide" x1="66" y1="34" x2="84" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7238EB" />
          <stop offset="100%" stopColor="#3E17A8" />
        </linearGradient>
        <linearGradient id="bagHandle" x1="34" y1="16" x2="64" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E9CCFF" />
          <stop offset="55%" stopColor="#A96EFF" />
          <stop offset="100%" stopColor="#7039EB" />
        </linearGradient>
      </defs>

      {/* Rear handle loop */}
      <path
        d="M40 37V27C40 19.8 45.5 14 52 14C58.5 14 64 19.8 64 27V37"
        stroke="#733CE8"
        strokeWidth="5.2"
        strokeLinecap="round"
      />

      {/* Right depth gusset */}
      <path d="M68 35L76 38.5L80.5 76C80.8 78.6 79 81 76.4 81.6L67 84L68 35Z" fill="url(#bagSide)" />

      {/* Main trapezoid front face */}
      <path
        d="M25 35.5C25.3 34.1 26.6 33 28 33H65.5C67 33 68.3 34.1 68.6 35.5L73.5 78.5C73.9 81.7 71.4 84.5 68.2 84.5H25.3C22.1 84.5 19.6 81.7 20 78.5L25 35.5Z"
        fill="url(#bagBody)"
      />
      {/* Top glossy lip highlight */}
      <path d="M27.5 34.2H66" stroke="#E5CCFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />

      {/* Subtle diagonal soft studio sheen */}
      <path d="M25 46L50 33H64L22.5 72L25 46Z" fill="#FFFFFF" opacity="0.09" />

      {/* Front glossy handle loop */}
      <path
        d="M35.5 40.5V29C35.5 21.8 40.8 16 47.2 16C53.6 16 58.9 21.8 58.9 29V40.5"
        stroke="url(#bagHandle)"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      {/* Handle attachment dots */}
      <circle cx="35.5" cy="40.8" r="2.8" fill="#5122BF" />
      <circle cx="58.9" cy="40.8" r="2.8" fill="#5122BF" />
    </svg>
  );
}

/** Three floating frosted dark-glass 3D icon tiles flanking the hero headline */
export function FloatingTiles() {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
      {/* Left mid tile: 3D Gift Box */}
      <motion.div
        initial={{ opacity: 0, scale: 0.68, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.55, duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="absolute hidden sm:block left-[4.2%] md:left-[5.5%] lg:left-[7.2%] top-[28%] md:top-[29%] lg:top-[30%]"
      >
        <div className="floating-glass-tile animate-float-gift flex h-[68px] w-[68px] items-center justify-center rounded-[18px] md:h-[88px] md:w-[88px] md:rounded-[22px] xl:h-[106px] xl:w-[106px] xl:rounded-[26px]">
          <Gift3DIcon />
        </div>
      </motion.div>

      {/* Upper-right tile: 3D Airplane */}
      <motion.div
        initial={{ opacity: 0, scale: 0.68, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.72, duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="absolute hidden sm:block right-[4.8%] md:right-[6.2%] lg:right-[7.6%] top-[20%] md:top-[21%] lg:top-[22%]"
      >
        <div className="floating-glass-tile animate-float-plane flex h-[74px] w-[74px] items-center justify-center rounded-[18px] md:h-[94px] md:w-[94px] md:rounded-[22px] xl:h-[112px] xl:w-[112px] xl:rounded-[26px]">
          <Plane3DIcon />
        </div>
      </motion.div>

      {/* Lower-right tile: 3D Shopping Bag */}
      <motion.div
        initial={{ opacity: 0, scale: 0.68, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.88, duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="absolute hidden sm:block right-[2.2%] md:right-[3.0%] lg:right-[4.0%] top-[40%] md:top-[41.5%] lg:top-[42.5%]"
      >
        <div className="floating-glass-tile animate-float-bag flex h-[58px] w-[58px] items-center justify-center rounded-[16px] md:h-[76px] md:w-[76px] md:rounded-[18px] xl:h-[92px] xl:w-[92px] xl:rounded-[22px]">
          <Bag3DIcon />
        </div>
      </motion.div>
    </div>
  );
}
