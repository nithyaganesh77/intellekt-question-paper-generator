import React from 'react';
import { motion } from 'framer-motion';

export const AmbientBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-[#f4f5ff] via-[#eef2ff] to-[#ecfeff] dark:from-[#060818] dark:via-[#0b0e29] dark:to-[#071526]"
    >
      {/* Top-left Violet/Indigo 3D glow orb */}
      <motion.div
        animate={{
          x: [0, 35, -15, 0],
          y: [0, 25, -20, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-gradient-to-br from-indigo-400/25 via-violet-400/20 to-fuchsia-400/20 blur-3xl dark:from-indigo-600/25 dark:via-violet-600/20 dark:to-fuchsia-600/15"
      />

      {/* Top-right Cyan/Teal 3D glow orb */}
      <motion.div
        animate={{
          x: [0, -30, 20, 0],
          y: [0, 30, -15, 0],
          scale: [1, 0.94, 1.06, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -right-24 top-12 h-[28rem] w-[28rem] rounded-full bg-gradient-to-bl from-cyan-300/30 via-teal-300/20 to-sky-400/20 blur-3xl dark:from-cyan-500/20 dark:via-teal-500/15 dark:to-indigo-600/20"
      />

      {/* Bottom-center Fuchsia/Violet 3D glow orb */}
      <motion.div
        animate={{
          x: [0, 25, -25, 0],
          y: [0, -25, 20, 0],
        }}
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-gradient-to-tr from-fuchsia-300/20 via-violet-300/20 to-indigo-300/20 blur-3xl dark:from-fuchsia-600/15 dark:via-violet-700/20 dark:to-cyan-600/15"
      />
    </div>
  );
};
