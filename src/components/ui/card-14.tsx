'use client';

import React, { useState } from 'react';
import { cn } from '../../lib/utils';

interface PerspectiveFlipCardProps {
  className?: string;
  front: React.ReactNode;
  back: React.ReactNode;
  h?: string;
  w?: string;
}

/**
 * PerspectiveFlipCard (Card 14) with a matte finish and
 * tap-to-flip support for mobile + hover-to-flip on desktop.
 */
export function PerspectiveFlipCard({
  className,
  front,
  back,
  h = 'h-[290px]',
  w = 'w-full',
}: PerspectiveFlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      onClick={() => setIsFlipped((prev) => !prev)}
      className={cn(
        'group/p-card cursor-pointer select-none [perspective:1400px]',
        h,
        w,
        className
      )}
    >
      <div
        className={cn(
          'relative h-full w-full rounded-2xl transition-transform duration-500 [transform-style:preserve-3d] group-hover/p-card:[transform:rotateY(180deg)]',
          isFlipped && '[transform:rotateY(180deg)]'
        )}
      >
        {/* Front Face (Matte) */}
        <div className="absolute inset-0 size-full rounded-2xl border border-white/10 bg-stone-950/80 text-amber-50 shadow-sm backdrop-blur-md [transform-style:preserve-3d] [backface-visibility:hidden]">
          <div className="size-full p-5 [transform-style:preserve-3d]">
            {front}
          </div>
        </div>

        {/* Back Face (Matte) */}
        <div className="absolute inset-0 size-full rounded-2xl border border-amber-500/20 bg-stone-950/88 text-amber-50 shadow-sm backdrop-blur-md [transform-style:preserve-3d] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div className="flex size-full flex-col items-center justify-center p-5 text-center [transform-style:preserve-3d]">
            {back}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PerspectiveFlipCard;
