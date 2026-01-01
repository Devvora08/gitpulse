"use client";

import { motion } from "framer-motion";
import { GlobeDots } from "./globe-dots";

interface GlobeProps {
  totalRepos: number;
  activityDelta: number;
  topLanguage: string;
  intensity?: number; // 0-1 scale for animation strength
}

export function Globe({
  totalRepos,
  activityDelta,
  topLanguage,
  intensity = 0.5,
}: GlobeProps) {
  const radius = 200;
  const viewBoxSize = 800;
  const center = viewBoxSize / 2;

  // Calculate dot count based on intensity (60-180 dots)
  const dotCount = Math.round(60 + intensity * 120);

  // Generate latitude lines
  const latitudes = [-60, -30, 0, 30, 60];

  // Generate longitude lines
  const longitudes = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div className="relative w-full max-w-2xl mx-auto aspect-square">
      <svg
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        className="w-full h-full"
      >
        <motion.g
          animate={{ rotate: 360 }}
          transition={{
            duration: 60,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{ transformOrigin: `${center}px ${center}px` }}
        >
          {/* Latitude circles */}
          {latitudes.map((lat) => {
            const r = radius * Math.cos((lat * Math.PI) / 180);
            const y = radius * Math.sin((lat * Math.PI) / 180);
            return (
              <ellipse
                key={`lat-${lat}`}
                cx={center}
                cy={center + y}
                rx={r}
                ry={r * 0.3}
                fill="none"
                stroke="#000000"
                strokeWidth="1"
                opacity="0.3"
              />
            );
          })}

          {/* Longitude circles */}
          {longitudes.map((lon) => (
            <ellipse
              key={`lon-${lon}`}
              cx={center}
              cy={center}
              rx={radius}
              ry={radius}
              fill="none"
              stroke="#000000"
              strokeWidth="1"
              opacity="0.3"
              transform={`rotate(${lon} ${center} ${center})`}
            />
          ))}

          {/* Main equator circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#000000"
            strokeWidth="2"
          />

          {/* Activity dots */}
          <g transform={`translate(${center}, ${center})`}>
            <GlobeDots count={dotCount} radius={radius} />
          </g>
        </motion.g>

        {/* Central metrics overlay */}
        <g>
          <text
            x={center}
            y={center - 20}
            textAnchor="middle"
            fill="#000000"
            fontSize="24"
            fontWeight="600"
            fontFamily="monospace"
          >
            {totalRepos}
          </text>
          <text
            x={center}
            y={center + 10}
            textAnchor="middle"
            fill="#000000"
            opacity="0.6"
            fontSize="12"
          >
            repos (7 days)
          </text>
        </g>
      </svg>

      {/* Floating stats */}
      <div className="absolute top-8 left-8 text-sm">
        <div className="font-mono">
          {activityDelta > 0 ? "+" : ""}
          {activityDelta}%
        </div>
        <div className="text-xs text-black/60">weekly activity</div>
      </div>

      <div className="absolute top-8 right-8 text-sm text-right">
        <div className="font-semibold">{topLanguage}</div>
        <div className="text-xs text-black/60">trending language</div>
      </div>
    </div>
  );
}
