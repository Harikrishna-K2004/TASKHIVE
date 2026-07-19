'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  message?: string; // dynamic message
}

export default function LoadingSpinner({
  message = 'Loading...',
}: LoadingSpinnerProps): JSX.Element {
  const sequence = [0, 1, 2, 3, 4, 3, 2, 1, 0];
  const steps = sequence.length;
  const times = sequence.map((_, i) => i / (steps - 1));

  // Slower animation
  const cycle = 2;

  return (
    <div
      role="status"
      aria-live="polite"
      tabIndex={-1}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-4 bg-white/40 backdrop-blur-sm"
    >
      {/* Dots */}
      <div className="flex items-end gap-3">
        {Array.from({ length: 5 }).map((_, i) => {
          const yFrames = sequence.map((pos) => (pos === i ? -16 : 0));
          const scaleFrames = sequence.map((pos) => (pos === i ? 1.3 : 1));
          const opacityFrames = sequence.map((pos) => (pos === i ? 1 : 0.6));

          return (
            <motion.div
              key={i}
              aria-hidden
              className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
              animate={{
                y: yFrames,
                scale: scaleFrames,
                opacity: opacityFrames,
              }}
              transition={{
                duration: cycle,
                times,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          );
        })}
      </div>

      {/* Dynamic text */}
      <div className="text-center">
        <h3 className="text-sm font-semibold text-slate-800">{message}</h3>
        <p className="mt-1 text-xs text-slate-600">Please wait…</p>
      </div>

      {/* Screen reader only */}
      <span className="sr-only">{message}, please wait</span>
    </div>
  );
}
