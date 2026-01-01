"use client";

import { motion } from "framer-motion";

export type StatMode = "momentum" | "migration" | "learning-shipping";

interface StatCard {
  id: StatMode;
  title: string;
  subtitle: string;
}

const STAT_CARDS: StatCard[] = [
  {
    id: "momentum",
    title: "Language Momentum Index",
    subtitle: "Acceleration trends right now",
  },
  {
    id: "migration",
    title: "Contributor Skill Migration",
    subtitle: "Developer movement patterns",
  },
  {
    id: "learning-shipping",
    title: "Learning vs Shipping Ratio",
    subtitle: "Education vs production split",
  },
];

interface StatSelectorProps {
  activeMode: StatMode;
  onModeChange: (mode: StatMode) => void;
}

export function StatSelector({ activeMode, onModeChange }: StatSelectorProps) {
  return (
    <div className="w-full mb-8 md:mb-12">
      {/* Horizontal layout for both mobile and desktop */}
      <div className="grid grid-cols-3 gap-3 md:gap-6">
        {STAT_CARDS.map((card) => (
          <StatCard
            key={card.id}
            card={card}
            isActive={activeMode === card.id}
            onClick={() => onModeChange(card.id)}
          />
        ))}
      </div>
    </div>
  );
}

function StatCard({
  card,
  isActive,
  onClick,
}: {
  card: StatCard;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      className={`w-full text-left p-2.5 md:p-6 border transition-all ${
        isActive
          ? "border-black bg-black/5"
          : "border-black/20 bg-transparent hover:border-black/40"
      }`}
      whileHover={{ scale: isActive ? 1 : 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <h3
        className={`text-[10px] md:text-base font-semibold mb-1 md:mb-2 leading-tight md:leading-normal ${
          isActive ? "text-black" : "text-black/60"
        }`}
      >
        {card.title}
      </h3>
      <p
        className={`text-[8px] md:text-sm leading-snug md:leading-normal ${isActive ? "text-black/70" : "text-black/40"}`}
      >
        {card.subtitle}
      </p>
      {isActive && (
        <motion.div
          layoutId="active-indicator"
          className="h-0.5 bg-black mt-2 md:mt-4"
          initial={false}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
    </motion.button>
  );
}
