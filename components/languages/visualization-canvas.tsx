"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { StatMode } from "./stat-selector";
import { MomentumIndex } from "./visualizations/momentum-index";
import { SkillMigration } from "./visualizations/skill-migration";
import { LearningShipping } from "./visualizations/learning-shipping";
import type {
  MomentumData,
  MigrationFlow,
  LearningShippingData,
} from "@/types/language-stats";

interface VisualizationCanvasProps {
  mode: StatMode;
  momentumData: MomentumData[];
  migrationData: MigrationFlow[];
  learningShippingData: LearningShippingData[];
}

export function VisualizationCanvas({
  mode,
  momentumData,
  migrationData,
  learningShippingData,
}: VisualizationCanvasProps) {
  return (
    <div className="relative w-full bg-white border border-black p-6 md:p-8">
      <AnimatePresence mode="wait">
        {mode === "momentum" && (
          <motion.div
            key="momentum"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <MomentumIndex data={momentumData} />
          </motion.div>
        )}

        {mode === "migration" && (
          <motion.div
            key="migration"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <SkillMigration data={migrationData} />
          </motion.div>
        )}

        {mode === "learning-shipping" && (
          <motion.div
            key="learning-shipping"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <LearningShipping data={learningShippingData} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
