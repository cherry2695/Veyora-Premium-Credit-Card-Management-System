import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import cardBusiness from '../assets/card-business.jpg';
import cardCashback from '../assets/card-cashback.jpg';
import cardLifestyle from '../assets/card-lifestyle.jpg';
import cardShopping from '../assets/card-shopping.jpg';
import cardTravel from '../assets/card-travel.jpg';
import {
  CardBriefcaseIcon,
  CardCashbackIcon,
  CardPlaneIcon,
  EmvChip,
  SolidBagIcon,
  VisaWordmark,
} from './Icons';

interface CardSpec {
  id: string;
  title: string;
  subtitle: string;
  tier: string;
  image: string;
  badgeIcon: ReactNode;
  badgeBg: string;
  glowColor: string;
  /** Offset multiplier relative to card width from horizontal center */
  offsetX: number;
  /** Vertical bottom offset multiplier relative to card width (negative bleeds below fold) */
  bottomRatio: number;
  /** Rotation in degrees */
  rotate: number;
  /** Relative scale */
  scale: number;
  /** Stacking layer */
  zIndex: number;
  /** Entrance delay (seconds) matching the center-out video choreography */
  delay: number;
  /** CSS idle breathing bob class */
  bobClass: string;
  /** Subtle extra dim/border highlight tuning */
  isHero?: boolean;
}

const CARDS: CardSpec[] = [
  {
    id: 'lifestyle',
    title: 'Lifestyle',
    subtitle: 'Live More, Do More',
    tier: 'Signature',
    image: cardLifestyle,
    badgeIcon: <SolidBagIcon className="h-[46%] w-[46%] text-white" />,
    badgeBg: 'bg-[#451da8]/55 border-white/15',
    glowColor: 'rgba(130, 62, 255, 0.36)',
    offsetX: -1.52,
    bottomRatio: -0.12,
    rotate: -9.6,
    scale: 0.87,
    zIndex: 20,
    delay: 1.32,
    bobClass: 'animate-card-bob-outer-left',
  },
  {
    id: 'shopping',
    title: 'Shopping',
    subtitle: 'More Savings Everyday',
    tier: 'Platinum',
    image: cardShopping,
    badgeIcon: <SolidBagIcon className="h-[46%] w-[46%] text-white" />,
    badgeBg: 'bg-[#a82430]/45 border-white/18',
    glowColor: 'rgba(255, 92, 96, 0.34)',
    offsetX: -0.84,
    bottomRatio: -0.08,
    rotate: -6.2,
    scale: 0.935,
    zIndex: 30,
    delay: 1.12,
    bobClass: 'animate-card-bob-inner-left',
  },
  {
    id: 'travel',
    title: 'Travel',
    subtitle: 'Explore the World',
    tier: 'Infinite',
    image: cardTravel,
    badgeIcon: <CardPlaneIcon className="h-[50%] w-[50%] rotate-[40deg] text-white" />,
    badgeBg: 'bg-[#052470]/65 border-white/20',
    glowColor: 'rgba(28, 108, 255, 0.52)',
    offsetX: 0,
    bottomRatio: -0.02,
    rotate: 0.5,
    scale: 1,
    zIndex: 50,
    delay: 0.92,
    bobClass: 'animate-card-bob-center',
    isHero: true,
  },
  {
    id: 'cashback',
    title: 'Cashback',
    subtitle: 'Earn on Everything',
    tier: 'Platinum',
    image: cardCashback,
    badgeIcon: <CardCashbackIcon className="h-[48%] w-[48%] text-white" />,
    badgeBg: 'bg-[#014f3b]/55 border-white/18',
    glowColor: 'rgba(18, 206, 148, 0.34)',
    offsetX: 0.90,
    bottomRatio: -0.08,
    rotate: 6.2,
    scale: 0.935,
    zIndex: 30,
    delay: 1.12,
    bobClass: 'animate-card-bob-inner-right',
  },
  {
    id: 'business',
    title: 'Business',
    subtitle: 'Power Your Growth',
    tier: 'Business',
    image: cardBusiness,
    badgeIcon: <CardBriefcaseIcon className="h-[46%] w-[46%] text-white" />,
    badgeBg: 'bg-[#945a10]/48 border-white/20',
    glowColor: 'rgba(248, 178, 56, 0.36)',
    offsetX: 1.80,
    bottomRatio: -0.12,
    rotate: 9.8,
    scale: 0.87,
    zIndex: 20,
    delay: 1.32,
    bobClass: 'animate-card-bob-outer-right',
  },
];

function CardFace({ card, highlighted }: { card: CardSpec; highlighted: boolean }) {
  return (
    <div
      className={`group relative h-full w-full select-none overflow-hidden rounded-[22px] lg:rounded-[26px] card-glass-rim transition-[box-shadow,filter] duration-300 ${
        highlighted ? 'brightness-110 ring-2 ring-white/45' : 'hover:brightness-[1.06]'
      }`}
      style={{
        boxShadow: card.isHero
          ? `inset 0 1.5px 0 0 rgba(255,255,255,0.58), inset 1px 0 0 0 rgba(255,255,255,0.24), inset -1px 0 0 0 rgba(255,255,255,0.16), 0 0 68px rgba(24,96,255,0.42), 0 28px 65px rgba(0,0,0,0.68)`
          : undefined,
      }}
    >
      {/* Full-bleed generated 3D glassmorphism artwork */}
      <img
        src={card.image}
        alt={`${card.title} credit card artwork`}
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />

      {/* Subtle top readability vignette + bottom card gloss */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/[0.12] via-transparent to-black/[0.16]"
      />
      {/* Dynamic subtle diagonal light sheen on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-tr from-transparent via-white/[0.16] to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />

      {/* Card Inner Content Overlay */}
      <div className="relative z-10 flex h-full w-full flex-col p-[7.5%] pb-[19%]">
        {/* Header row: Title + Subtitle + Top-Right Badge */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[clamp(16px,1.72vw,26px)] font-bold leading-[1.08] tracking-[-0.025em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.22)]">
              {card.title}
            </h2>
            <p className="mt-1 text-[clamp(8.5px,0.82vw,12.5px)] font-medium leading-[1.25] tracking-[-0.005em] text-white/85">
              {card.subtitle}
            </p>
          </div>
          <div
            className={`flex h-[clamp(26px,2.9vw,44px)] w-[clamp(26px,2.9vw,44px)] shrink-0 items-center justify-center rounded-full border backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_16px_rgba(0,0,0,0.22)] ${card.badgeBg}`}
          >
            {card.badgeIcon}
          </div>
        </div>

        {/* Realistic Champagne-Gold EMV Chip */}
        <div className="mt-[9%] mb-auto">
          <EmvChip className="h-[clamp(21px,2.3vw,35px)] w-[clamp(28px,3.0vw,46px)] drop-shadow-[0_3px_6px_rgba(0,0,0,0.28)]" />
        </div>

        {/* Footer: VISA Wordmark + Tier */}
        <div className="flex flex-col items-start gap-0.5">
          <VisaWordmark className="h-[clamp(12px,1.32vw,20px)] w-auto text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]" />
          <span className="pl-[1px] text-[clamp(8.5px,0.86vw,13px)] font-medium tracking-[0.005em] text-white/85">
            {card.tier}
          </span>
        </div>
      </div>
    </div>
  );
}

interface CreditCardShowcaseProps {
  searchQuery: string;
}

export function CreditCardShowcase({ searchQuery }: CreditCardShowcaseProps) {
  const q = searchQuery.trim().toLowerCase();
  const navigate = useNavigate();

  const handleCardClick = (cardId: string) => {
    const slugMap: Record<string, string> = {
      travel: 'platinum',
      business: 'gold',
      cashback: 'visa',
      lifestyle: 'lifestyle',
      shopping: 'business',
    };
    navigate(`/cards#${slugMap[cardId] || ''}`);
  };

  return (
    <section
      id="cards"
      aria-label="Featured credit cards"
      className="relative z-20 mt-14 sm:mt-16 lg:mt-auto w-full pt-2 sm:pt-4"
    >
      {/* Atmospheric ambient royal-blue glow behind center Travel card */}
      <div
        aria-hidden="true"
        className="animate-glow-pulse pointer-events-none absolute left-1/2 bottom-[8%] h-[360px] w-[62%] max-w-[820px] -translate-x-1/2 rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(24, 98, 255, 0.36) 0%, rgba(16, 48, 160, 0.18) 52%, transparent 78%)',
        }}
      />

      {/* Desktop & Tablet Fanned Showcase (matches Dribbble shot composition pixel-for-pixel) */}
      <div
        className="relative mx-auto hidden sm:block w-full max-w-[1440px]"
        style={
          {
            '--card-w': 'clamp(168px, min(21.4vw, 34vh), 322px)',
            '--card-h': 'calc(var(--card-w) * 1.29)',
            height: 'calc(var(--card-h) * 0.96)',
          } as React.CSSProperties
        }
      >
        {CARDS.map((card) => {
          const isMatch =
            q.length > 0 &&
            (card.title.toLowerCase().includes(q) ||
              card.subtitle.toLowerCase().includes(q) ||
              card.tier.toLowerCase().includes(q));
          const isDimmed = q.length > 0 && !isMatch;

          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 380 }}
              animate={{
                opacity: isDimmed ? 0.35 : 1,
                y: 0,
              }}
              transition={{
                y: { delay: card.delay, duration: 0.92, ease: [0.16, 1, 0.3, 1] },
                opacity: { delay: q.length > 0 ? 0 : card.delay, duration: 0.42 },
              }}
              style={{
                width: 'var(--card-w)',
                height: 'var(--card-h)',
                left: `calc(50% + var(--card-w) * ${card.offsetX})`,
                bottom: `calc(var(--card-w) * ${card.bottomRatio})`,
                marginLeft: 'calc(var(--card-w) * -0.5)',
                rotate: `${card.rotate}deg`,
                scale: card.scale,
                zIndex: isMatch ? 60 : card.zIndex,
                transformOrigin: 'center bottom',
              }}
              whileHover={{
                y: -22,
                scale: card.scale * 1.03,
                transition: { type: 'spring', stiffness: 320, damping: 24 },
              }}
              onClick={() => handleCardClick(card.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCardClick(card.id);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Explore ${card.title} card`}
              className="absolute cursor-pointer will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-[26px]"
            >
              {/* Subtle card-specific colored back glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 rounded-[34px] blur-2xl opacity-75"
                style={{
                  background: `radial-gradient(ellipse at 50% 42%, ${card.glowColor}, transparent 72%)`,
                }}
              />
              {/* Continuous gentle floating bob (inner layer so it never conflicts with Framer Motion transforms) */}
              <div className={`h-full w-full ${card.bobClass}`}>
                <CardFace card={card} highlighted={isMatch} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Mobile Showcase (< 640px): Smooth horizontal snap carousel starting on Travel */}
      <div className="sm:hidden w-full pb-8 pt-4">
        <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[11vw] pb-2">
          {/* Put Travel centered visually via order or initial arrangement */}
          {[CARDS[2], CARDS[1], CARDS[3], CARDS[0], CARDS[4]].map((card, i) => {
            const isMatch =
              q.length > 0 &&
              (card.title.toLowerCase().includes(q) ||
                card.subtitle.toLowerCase().includes(q) ||
                card.tier.toLowerCase().includes(q));
            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: q.length > 0 && !isMatch ? 0.35 : 1, y: 0 }}
                transition={{ delay: 0.75 + i * 0.08, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => handleCardClick(card.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(card.id);
                  }
                }}
                aria-label={`Explore ${card.title} card`}
                className="relative h-[340px] w-[76vw] max-w-[290px] shrink-0 snap-center cursor-pointer"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 -z-10 rounded-[28px] blur-2xl opacity-75"
                  style={{
                    background: `radial-gradient(ellipse at 50% 42%, ${card.glowColor}, transparent 72%)`,
                  }}
                />
                <div className="h-full w-full">
                  <div className="relative h-full w-full overflow-hidden rounded-[22px] card-glass-rim">
                    <img
                      src={card.image}
                      alt={`${card.title} credit card artwork`}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="relative z-10 flex h-full w-full flex-col justify-between p-6">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-white">
                            {card.title}
                          </h2>
                          <p className="mt-0.5 text-[12.5px] font-medium text-white/85">
                            {card.subtitle}
                          </p>
                        </div>
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md ${card.badgeBg}`}
                        >
                          {card.badgeIcon}
                        </div>
                      </div>
                      <div className="-mt-4 mb-auto pt-6">
                        <EmvChip className="h-[32px] w-[42px]" />
                      </div>
                      <div className="flex flex-col items-start gap-0.5">
                        <VisaWordmark className="h-[18px] w-auto text-white" />
                        <span className="text-[12.5px] font-medium text-white/85">{card.tier}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
        <p className="mt-3 text-center text-[11.5px] font-medium tracking-wide text-[#7d8494]">
          Swipe to explore all 5 cards
        </p>
      </div>
    </section>
  );
}
