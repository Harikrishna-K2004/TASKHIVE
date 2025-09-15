'use client';

import { motion } from 'framer-motion';

export function ParallaxBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Floating geometric shapes */}
      <motion.div
        className="absolute top-20 left-20 w-32 h-32 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full opacity-20"
        animate={{
          y: [0, -20, 0],
          x: [0, 10, 0],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      
      <motion.div
        className="absolute top-40 right-32 w-24 h-24 bg-gradient-to-r from-purple-400 to-purple-600 rounded-lg opacity-20"
        animate={{
          y: [0, 30, 0],
          x: [0, -15, 0],
          rotate: [0, -180, -360],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear"
        }}
      />

      <motion.div
        className="absolute bottom-32 left-1/3 w-20 h-20 bg-gradient-to-r from-indigo-400 to-indigo-600 rounded-full opacity-20"
        animate={{
          y: [0, -25, 0],
          x: [0, 20, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "linear"
        }}
      />

      <motion.div
        className="absolute top-1/2 right-20 w-16 h-16 bg-gradient-to-r from-cyan-400 to-cyan-600 rounded-lg opacity-20"
        animate={{
          y: [0, 20, 0],
          x: [0, -10, 0],
          rotate: [0, 90, 180, 270, 360],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "linear"
        }}
      />

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="w-full h-full" 
             style={{
               backgroundImage: 'radial-gradient(circle, #3B82F6 1px, transparent 1px)',
               backgroundSize: '50px 50px'
             }} 
        />
      </div>
    </div>
  );
}