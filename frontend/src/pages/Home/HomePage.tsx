import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCardShowcase } from '../../components/CreditCardShowcase';
import { FloatingTiles } from '../../components/FloatingTiles';
import { LightningIcon, PerspectiveGridBackground } from '../../components/Icons';
import { Navbar } from '../../components/Navbar';

/**
 * Preserved VEYORA Landing Page.
 * Only minimal wiring was added: nav links route cleanly and a sleek "Apply for a Card"
 * primary CTA sits directly beneath the subtitle, preserving the exact visual identity.
 */
export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <main
      id="top"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#07080d] text-white"
    >
      {/* Subtle dark vertical ambient depth gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 42% at 50% 0%, rgba(28, 34, 52, 0.34) 0%, transparent 72%), radial-gradient(ellipse 80% 50% at 50% 100%, rgba(12, 34, 98, 0.28) 0%, transparent 75%)',
        }}
      />

      {/* Subtle side perspective grid walls matching the design reference */}
      <PerspectiveGridBackground />

      {/* Navigation Bar */}
      <Navbar variant="home" searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Floating 3D dark-glass icon tiles (Gift, Airplane, Shopping Bag) */}
      <FloatingTiles />

      {/* Hero Copy Stack */}
      <section
        aria-label="Hero"
        className="relative z-30 mx-auto mt-6 mb-auto sm:mt-14 lg:my-0 flex w-full max-w-[960px] flex-col items-center px-5 pt-1 sm:pt-3 lg:pt-1 [@media(min-height:820px)]:pt-6 text-center"
      >
        {/* Lifetime Free Cards Pill Badge */}
        <motion.div
          id="rewards"
          initial={{ opacity: 0, y: 12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.22, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#131620]/90 px-4 py-1.5 sm:px-[18px] sm:py-[6px] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_28px_rgba(0,0,0,0.35)] backdrop-blur-md"
        >
          <LightningIcon className="h-[14px] w-[14px] sm:h-[15px] sm:w-[15px] text-[#ffd428]" />
          <span className="text-[12px] sm:text-[13px] font-medium tracking-[-0.005em] text-[#e4e7ee]">
            Lifetime Free Cards
          </span>
        </motion.div>

        {/* Main Display Headline */}
        <h1 className="mt-2.5 sm:mt-3.5 [@media(min-height:820px)]:mt-4 text-[clamp(34px,5.0vw,68px)] [@media(max-height:780px)]:text-[clamp(32px,4.4vw,58px)] font-extrabold leading-[1.06] tracking-[-0.032em] text-white">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="block"
          >
            Find the Right
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.54, duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
            className="block"
          >
            Credit Card{' '}
            <span
              className="inline-block bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, #00c2ff 0%, #1c7eff 42%, #6d58ff 72%, #b056ff 100%)',
              }}
            >
              for You
            </span>
          </motion.span>
        </h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.72, duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 sm:mt-3.5 max-w-[540px] text-[clamp(13px,1.12vw,16.5px)] font-normal leading-[1.5] tracking-[-0.005em] text-[#8f96a6]"
        >
          Compare multiple credit cards with exclusive rewards,
          <br className="hidden sm:block" /> cashback and benefits designed around your lifestyle.
        </motion.p>

        {/* Primary CTA wired to the multi-step credit card application */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.84, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            to="/apply"
            className="group inline-flex h-[44px] sm:h-[46px] items-center gap-2 rounded-full px-6 sm:px-7 text-[14px] sm:text-[14.5px] font-semibold tracking-[-0.01em] text-white transition-all duration-200 hover:brightness-110 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            style={{
              background: 'linear-gradient(95deg, #147BFF 0%, #3F63FF 52%, #7447FF 100%)',
              boxShadow: '0 10px 30px rgba(20, 123, 255, 0.38), inset 0 1px 0 rgba(255,255,255,0.24)',
            }}
          >
            Apply for a Card
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </section>

      {/* Five Overlapping Fanned Credit Cards Showcase */}
      <CreditCardShowcase searchQuery={searchQuery} />
    </main>
  );
}
