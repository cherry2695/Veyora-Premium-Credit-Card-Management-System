import { motion } from 'framer-motion';

interface ScoreGaugeProps {
  score: 500 | 300 | 150 | 50;
  maxScore?: number;
}

export function ScoreGauge({ score, maxScore = 500 }: ScoreGaugeProps) {
  const size = 236;
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.max(0.08, score / maxScore));
  const dashOffset = circumference * (1 - progress);

  const color =
    score === 500
      ? { a: '#08B9F5', b: '#7447FF', label: 'Platinum Tier Match', text: 'text-[#64d7ff]' }
      : score === 300
      ? { a: '#F5AD4E', b: '#FFD77A', label: 'Gold Tier Match', text: 'text-[#ffd089]' }
      : score === 150
      ? { a: '#22C58B', b: '#08B9F5', label: 'Visa Tier Match', text: 'text-[#5ae5b1]' }
      : { a: '#F5AD4E', b: '#F06475', label: 'Further Docs Needed', text: 'text-[#ffd089]' };

  return (
    <div className="relative mx-auto flex h-[236px] w-[236px] items-center justify-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full blur-3xl opacity-35"
        style={{ background: `linear-gradient(135deg, ${color.a}, ${color.b})` }}
      />
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={`scoreGrad-${score}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color.a} />
            <stop offset="100%" stopColor={color.b} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#scoreGrad-${score})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8d96ad]">
          Credit Score
        </span>
        <motion.span
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25, duration: 0.55 }}
          className="mt-1 text-[54px] font-extrabold leading-none tracking-[-0.04em] text-white tabular-nums"
        >
          {score}
        </motion.span>
        <span className="mt-1 text-[12px] font-medium text-[#788096]">out of {maxScore}</span>
        <span className={`mt-2 text-[12px] font-semibold ${color.text}`}>{color.label}</span>
      </div>
    </div>
  );
}
