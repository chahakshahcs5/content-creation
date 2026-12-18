'use client';

import React from 'react';
import type { AspectSpec } from '@/types/studio';

interface SvgCanvasProps {
  svg: string;
  aspect: AspectSpec;
  className?: string;
  onClick?: () => void;
}

export const SvgCanvas: React.FC<SvgCanvasProps> = ({
  svg,
  aspect,
  className = '',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      style={{ aspectRatio: `${aspect.width} / ${aspect.height}` }}
      className={`relative w-full overflow-hidden rounded-xl border border-stone-200/80 dark:border-white/10 bg-stone-100 dark:bg-zinc-950 shadow-sm [&>svg]:w-full [&>svg]:h-full [&>svg]:block ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};
