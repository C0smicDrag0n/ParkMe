'use client';

import React from 'react';
import { cn } from '../../lib/utils';

interface PerspectiveFlipCardProps {
  className?: string;
  front: React.ReactNode;
  back: React.ReactNode;
  h?: string;
  w?: string;
}

/**
 * PerspectiveFlipCard (Card 14) adapted with translucent glassmorphism
 * so the FluxLines background remains subtly visible behind each card.
 */
export function PerspectiveFlipCard({
  className,
  front,
  back,
  h = 'h-[290px]',
  w = 'w-full',
}: PerspectiveFlipCardProps) {
  return (
    <div className={cn('group/p-card [perspective:1400px]', h, w, className)}>
      <div
        className={cn(
          'relative h-full w-full rounded-2xl transition-transform duration-500 [transform-style:preserve-3d] group-hover/p-card:[transform:rotateY(180deg)]'
        )}
      >
        {/* Front Face */}
        <div className="absolute inset-0 size-full rounded-2xl border border-amber-500/20 bg-stone-950/45 text-amber-50 shadow-xl backdrop-blur-xl [transform-style:preserve-3d] [backface-visibility:hidden]">
          <div className="size-full p-5 [transform-style:preserve-3d]">
            {front}
          </div>
        </div>

        {/* Back Face */}
        <div className="absolute inset-0 size-full rounded-2xl border border-amber-500/30 bg-stone-950/55 text-amber-50 shadow-xl backdrop-blur-xl [transform-style:preserve-3d] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div className="flex size-full flex-col items-center justify-center p-5 text-center [transform-style:preserve-3d]">
            {back}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PerspectiveFlipCard;
