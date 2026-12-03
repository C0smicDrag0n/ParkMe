'use client';

import { motion } from 'framer-motion';
import { Building2, Car, ShieldCheck } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAppState } from '../../context/AppStateContext';
import type { ViewRole } from '../../types/parking';

const navItems: { label: string; role: ViewRole; icon: typeof Car }[] = [
  { label: 'Find', role: 'customer', icon: Car },
  { label: 'Vendor', role: 'vendor', icon: Building2 },
  { label: 'Admin', role: 'admin', icon: ShieldCheck },
];

const MOBILE_LABEL_WIDTH = 72;

type BottomNavBarProps = {
  className?: string;
  stickyBottom?: boolean;
};

export function BottomNavBar({
  className,
  stickyBottom = false,
}: BottomNavBarProps) {
  const { role, setRole } = useAppState();

  return (
    <motion.nav
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      role="navigation"
      aria-label="Bottom Navigation"
      className={cn(
        'flex h-[54px] min-w-[240px] max-w-[95vw] items-center space-x-1 rounded-full border border-amber-500/25 bg-stone-950/60 p-2 shadow-2xl shadow-black/50 backdrop-blur-xl',
        stickyBottom && 'fixed inset-x-0 top-5 z-30 mx-auto w-fit',
        className
      )}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = role === item.role;

        return (
          <motion.button
            key={item.label}
            whileTap={{ scale: 0.97 }}
            className={cn(
              'relative flex h-10 min-h-[40px] max-h-[44px] min-w-[44px] items-center rounded-full px-3.5 py-2 transition-colors duration-200 focus:outline-none focus-visible:ring-0',
              isActive
                ? 'gap-2 bg-amber-500/20 text-amber-400'
                : 'gap-0 bg-transparent text-amber-100/60 hover:bg-amber-500/10 hover:text-amber-50'
            )}
            onClick={() => setRole(item.role)}
            aria-label={item.label}
            type="button"
          >
            <Icon
              size={20}
              strokeWidth={2}
              aria-hidden
              className="shrink-0 transition-colors duration-200"
            />

            <motion.div
              initial={false}
              animate={{
                width: isActive ? `${MOBILE_LABEL_WIDTH}px` : '0px',
                opacity: isActive ? 1 : 0,
                marginLeft: isActive ? '6px' : '0px',
              }}
              transition={{
                width: { type: 'spring', stiffness: 350, damping: 32 },
                opacity: { duration: 0.19 },
                marginLeft: { duration: 0.19 },
              }}
              className="flex max-w-[72px] items-center overflow-hidden"
            >
              <span
                className={cn(
                  'select-none overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold leading-[1.9] transition-opacity duration-200',
                  isActive ? 'text-amber-300' : 'opacity-0'
                )}
                title={item.label}
              >
                {item.label}
              </span>
            </motion.div>
          </motion.button>
        );
      })}
    </motion.nav>
  );
}

export default BottomNavBar;
