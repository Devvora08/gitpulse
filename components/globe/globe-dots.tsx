"use client";

import { motion } from "framer-motion";

interface GlobeDotsProps {
  count?: number;
  radius: number;
}

export function GlobeDots({ count = 100, radius }: GlobeDotsProps) {
  // Generate random dots on sphere surface
  const dots = Array.from({ length: count }, (_, i) => {
    // Use Fibonacci sphere algorithm for even distribution
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;

    // Round to 2 decimal places to avoid hydration mismatches
    const x = Math.round(radius * Math.sin(phi) * Math.cos(theta) * 100) / 100;
    const y = Math.round(radius * Math.sin(phi) * Math.sin(theta) * 100) / 100;
    const z = Math.round(radius * Math.cos(phi) * 100) / 100;

    // Calculate opacity based on z-depth (dots further back are dimmer)
    const opacity = Math.round(((z + radius) / (2 * radius)) * 100) / 100;

    return {
      id: i,
      x,
      y,
      opacity,
      delay: (i * 0.017) % 2, // Use deterministic delay based on index
    };
  });

  return (
    <>
      {dots.map((dot) => (
        <motion.circle
          key={dot.id}
          cx={dot.x}
          cy={dot.y}
          r="2"
          fill="#000000"
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, dot.opacity * 0.8, 0],
          }}
          transition={{
            duration: 3,
            delay: dot.delay,
            repeat: Infinity,
            repeatDelay: 1,
          }}
        />
      ))}
    </>
  );
}
