"use client";

import { useState } from "react";
import type { GlobalSnapshot } from "@/types/analytics";
import { EnhancedGlobe } from "./enhanced-globe";
import {
  GlobeConfigPanel,
  defaultGlobeConfig,
  type GlobeConfig,
} from "./globe-config";

interface GlobeContainerProps {
  data: GlobalSnapshot;
}

export function GlobeContainer({ data }: GlobeContainerProps) {
  const [config, setConfig] = useState<GlobeConfig>(defaultGlobeConfig);

  return (
    <div className="relative w-full">
      {/* Config panel positioned above globe */}
      <div className="flex justify-center mt-4 mb-4 relative z-10">
        <GlobeConfigPanel config={config} onConfigChange={setConfig} />
      </div>

      {/* Globe container - flexible height on mobile, fixed on desktop */}
      <div className="w-full min-h-[700px] md:h-[700px] lg:h-[800px]">
        <EnhancedGlobe {...data} config={config} />
      </div>
    </div>
  );
}
