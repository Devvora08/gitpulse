"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export interface GlobeConfig {
  showActivityMetrics: boolean;
  showLanguageDistribution: boolean;
  showStarDistribution: boolean;
  showDailyActivity: boolean;
  showTopRepo: boolean;
  rotationSpeed: number; // seconds per rotation
  dotDensity: "low" | "medium" | "high";
}

interface GlobeConfigPanelProps {
  config: GlobeConfig;
  onConfigChange: (config: GlobeConfig) => void;
}

export const defaultGlobeConfig: GlobeConfig = {
  showActivityMetrics: true,
  showLanguageDistribution: true,
  showStarDistribution: true,
  showDailyActivity: true,
  showTopRepo: true,
  rotationSpeed: 90,
  dotDensity: "high",
};

export function GlobeConfigPanel({
  config,
  onConfigChange,
}: GlobeConfigPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleConfig = (key: keyof GlobeConfig) => {
    onConfigChange({
      ...config,
      [key]: !config[key],
    });
  };

  const updateRotationSpeed = (speed: number) => {
    onConfigChange({
      ...config,
      rotationSpeed: speed,
    });
  };

  const updateDotDensity = (density: "low" | "medium" | "high") => {
    onConfigChange({
      ...config,
      dotDensity: density,
    });
  };

  return (
    <div className="relative z-50">
      {/* Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-transparent text-white px-5 py-2.5 border-2 border-white/30 rounded-full text-xs font-semibold shadow-lg hover:bg-white/10 hover:border-white/50 transition-all flex items-center gap-2 backdrop-blur-sm"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
        Configure Display
      </motion.button>

      {/* Config Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-black/95 backdrop-blur-md border-2 border-white/20 rounded-2xl shadow-2xl p-4 min-w-[320px]"
          >
            <div className="space-y-4">
              {/* Panel Toggles */}
              <div>
                <div className="text-xs font-semibold text-white/60 mb-2">
                  VISIBLE PANELS
                </div>
                <div className="space-y-2">
                  <ConfigToggle
                    label="Activity Metrics"
                    checked={config.showActivityMetrics}
                    onChange={() => toggleConfig("showActivityMetrics")}
                  />
                  <ConfigToggle
                    label="Language Distribution"
                    checked={config.showLanguageDistribution}
                    onChange={() => toggleConfig("showLanguageDistribution")}
                  />
                  <ConfigToggle
                    label="Star Distribution"
                    checked={config.showStarDistribution}
                    onChange={() => toggleConfig("showStarDistribution")}
                  />
                  <ConfigToggle
                    label="Daily Activity"
                    checked={config.showDailyActivity}
                    onChange={() => toggleConfig("showDailyActivity")}
                  />
                  <ConfigToggle
                    label="Top Starred Repo"
                    checked={config.showTopRepo}
                    onChange={() => toggleConfig("showTopRepo")}
                  />
                </div>
              </div>

              {/* Rotation Speed */}
              <div>
                <div className="text-xs font-semibold text-white/60 mb-2">
                  ROTATION SPEED
                </div>
                <div className="flex gap-2">
                  {[
                    { label: "Fast", value: 45 },
                    { label: "Medium", value: 90 },
                    { label: "Slow", value: 180 },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => updateRotationSpeed(option.value)}
                      className={`flex-1 px-3 py-1.5 text-xs transition-colors rounded-lg ${
                        config.rotationSpeed === option.value
                          ? "bg-white text-black border border-white"
                          : "bg-transparent text-white/70 hover:bg-white/10 border border-white/20"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dot Density */}
              <div>
                <div className="text-xs font-semibold text-white/60 mb-2">
                  DOT DENSITY
                </div>
                <div className="flex gap-2">
                  {(["low", "medium", "high"] as const).map((density) => (
                    <button
                      key={density}
                      onClick={() => updateDotDensity(density)}
                      className={`flex-1 px-3 py-1.5 text-xs transition-colors capitalize rounded-lg ${
                        config.dotDensity === density
                          ? "bg-white text-black border border-white"
                          : "bg-transparent text-white/70 hover:bg-white/10 border border-white/20"
                      }`}
                    >
                      {density}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reset Button */}
              <button
                onClick={() => onConfigChange(defaultGlobeConfig)}
                className="w-full px-3 py-2 text-xs bg-transparent hover:bg-white/10 border border-white/20 text-white transition-colors font-medium rounded-lg"
              >
                Reset to Defaults
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ConfigToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer group">
      <span className="text-xs text-white/70 group-hover:text-white transition-colors">
        {label}
      </span>
      <button
        onClick={onChange}
        className={`relative w-9 h-5 rounded-full transition-colors ${
          checked ? "bg-white" : "bg-white/20"
        }`}
      >
        <motion.div
          className="absolute top-0.5 left-0.5 w-4 h-4 bg-black rounded-full shadow-sm"
          animate={{ x: checked ? 16 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </label>
  );
}
