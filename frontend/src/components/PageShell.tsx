import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { PerspectiveGridBackground } from './Icons';
import { Navbar } from './Navbar';
import { Footer } from './navigation/Footer';

interface PageShellProps {
  children: ReactNode;
  showFooter?: boolean;
  maxWidthClass?: string;
}

export function PageShell({
  children,
  showFooter = true,
  maxWidthClass = 'max-w-[1280px]',
}: PageShellProps) {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#080a10] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 36% at 50% 0%, rgba(20, 123, 255, 0.14) 0%, transparent 72%), radial-gradient(ellipse 60% 40% at 88% 82%, rgba(116, 71, 255, 0.1) 0%, transparent 74%)',
        }}
      />
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <PerspectiveGridBackground />
      </div>

      <Navbar variant="inner" />

      <motion.main
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-20 mx-auto w-full flex-1 px-5 pt-6 pb-12 sm:px-8 lg:px-10 ${maxWidthClass}`}
      >
        {children}
      </motion.main>

      {showFooter && <Footer />}
    </div>
  );
}
