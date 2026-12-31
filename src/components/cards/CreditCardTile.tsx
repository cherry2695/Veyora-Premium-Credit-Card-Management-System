import cardBusiness from '../../assets/card-business.jpg';
import cardCashback from '../../assets/card-cashback.jpg';
import cardLifestyle from '../../assets/card-lifestyle.jpg';
import cardShopping from '../../assets/card-shopping.jpg';
import cardTravel from '../../assets/card-travel.jpg';
import {
  CardBriefcaseIcon,
  CardCashbackIcon,
  CardPlaneIcon,
  EmvChip,
  SolidBagIcon,
  VisaWordmark,
} from '../Icons';

const ARTWORK_MAP = {
  travel: cardTravel,
  shopping: cardShopping,
  cashback: cardCashback,
  lifestyle: cardLifestyle,
  business: cardBusiness,
};

interface CreditCardTileProps {
  title: string;
  subtitle: string;
  tierText: string;
  artworkKey: keyof typeof ARTWORK_MAP;
  badgeIcon: 'plane' | 'bag' | 'cashback' | 'lifestyle' | 'briefcase';
  badgeClass?: string;
  maskedNumber?: string;
  cardholderName?: string;
  expiry?: string;
  glowColor?: string;
  orientation?: 'portrait' | 'landscape';
  className?: string;
}

export function CreditCardTile({
  title,
  subtitle,
  tierText,
  artworkKey,
  badgeIcon,
  badgeClass = 'bg-black/35 border-white/20',
  maskedNumber,
  cardholderName,
  expiry,
  glowColor,
  orientation = 'portrait',
  className = '',
}: CreditCardTileProps) {
  const iconEl =
    badgeIcon === 'plane' ? (
      <CardPlaneIcon className="h-[50%] w-[50%] rotate-[40deg] text-white" />
    ) : badgeIcon === 'cashback' ? (
      <CardCashbackIcon className="h-[48%] w-[48%] text-white" />
    ) : badgeIcon === 'briefcase' ? (
      <CardBriefcaseIcon className="h-[46%] w-[46%] text-white" />
    ) : (
      <SolidBagIcon className="h-[46%] w-[46%] text-white" />
    );

  const aspect = orientation === 'landscape' ? 'aspect-[1.586/1]' : 'aspect-[1/1.26]';

  return (
    <div
      className={`group relative overflow-hidden rounded-[22px] card-glass-rim ${aspect} ${className}`}
      style={
        glowColor
          ? {
              boxShadow: `inset 0 1.25px 0 rgba(255,255,255,0.5), inset 1px 0 0 rgba(255,255,255,0.2), 0 0 54px ${glowColor}, 0 24px 55px rgba(0,0,0,0.55)`,
            }
          : undefined
      }
    >
      <img
        src={ARTWORK_MAP[artworkKey]}
        alt={`${title} credit card illustration`}
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/[0.16] via-black/[0.12] to-black/[0.48]"
      />
      <div className="relative z-10 flex h-full w-full flex-col justify-between p-[7%]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[clamp(18px,1.5vw,24px)] font-bold leading-tight tracking-[-0.025em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.38)]">
              {title}
            </h3>
            <p className="mt-0.5 text-[12px] font-medium text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]">{subtitle}</p>
          </div>
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border backdrop-blur-md ${badgeClass}`}
          >
            {iconEl}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <EmvChip className="h-[30px] w-[40px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.28)]" />
          {maskedNumber && (
            <span className="rounded-full border border-white/[0.12] bg-[#061028]/55 px-3 py-1 font-mono text-[12.5px] sm:text-[14px] font-semibold tracking-[0.12em] text-white shadow-[0_4px_14px_rgba(0,0,0,0.3)] backdrop-blur-md">
              {maskedNumber}
            </span>
          )}
        </div>

        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            {cardholderName ? (
              <>
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-white/70">
                  Cardholder
                </p>
                <p className="truncate text-[13px] font-bold tracking-wide text-white">
                  {cardholderName}
                </p>
              </>
            ) : (
              <>
                <VisaWordmark className="h-[17px] w-auto text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]" />
                <p className="mt-0.5 text-[12px] font-medium text-white/85">{tierText}</p>
              </>
            )}
          </div>
          <div className="text-right shrink-0">
            {cardholderName ? (
              <div className="flex flex-col items-end gap-0.5">
                {expiry && (
                  <p className="font-mono text-[11px] font-semibold text-white/85">EXP {expiry}</p>
                )}
                <VisaWordmark className="h-[16px] w-auto text-white" />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
