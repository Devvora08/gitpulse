"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendChart } from "@/components/analytics/trend-chart";
import { StatSelector, type StatMode } from "@/components/languages/stat-selector";
import { VisualizationCanvas } from "@/components/languages/visualization-canvas";
import {
  generateMomentumData,
  generateMigrationData,
  generateLearningShippingData,
} from "@/lib/mock-language-stats";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUp, ArrowDown, Minus } from "lucide-react";

interface LanguageTrendsClientProps {
  weeklyChartData: Array<{ name: string; value: number }>;
  monthlyChartData: Array<{ name: string; value: number }>;
  yearlyChartData: Array<{ name: string; value: number }>;
  languages: Array<{
    name: string;
    repos: number;
    percentage: number;
    growth: number;
  }>;
}

export function LanguageTrendsClient({
  weeklyChartData,
  monthlyChartData,
  yearlyChartData,
  languages,
}: LanguageTrendsClientProps) {
  const [visualMode, setVisualMode] = useState<StatMode>("momentum");

  // Generate visualization data
  const momentumData = generateMomentumData();
  const migrationData = generateMigrationData();
  const learningShippingData = generateLearningShippingData();

  const getGrowthIcon = (growth: number) => {
    if (growth > 5) return <ArrowUp className="w-4 h-4 inline" />;
    if (growth < -5) return <ArrowDown className="w-4 h-4 inline" />;
    return <Minus className="w-4 h-4 inline" />;
  };

  return (
    <Tabs defaultValue="this-month" className="mb-12">
      <TabsList>
        <TabsTrigger value="this-week">This Week</TabsTrigger>
        <TabsTrigger value="this-month">This Month</TabsTrigger>
        <TabsTrigger value="this-year">This Year</TabsTrigger>
      </TabsList>

      {/* This Week Tab */}
      <TabsContent value="this-week" className="mt-8">
        <section className="mb-12">
          <h3 className="mb-6">Weekly Growth Rate (%)</h3>
          <div className="hidden md:block border border-black p-6">
            <TrendChart data={weeklyChartData} type="bar" />
          </div>
          <div className="md:hidden flex justify-center">
            <div className="w-full max-w-sm">
              <TrendChart data={weeklyChartData} type="bar" />
            </div>
          </div>
        </section>

        {/* NEW: Visualization Canvas */}
        <section className="mb-12">
          <h3 className="mb-6">Language Insights</h3>
          <StatSelector activeMode={visualMode} onModeChange={setVisualMode} />
          <VisualizationCanvas
            mode={visualMode}
            momentumData={momentumData}
            migrationData={migrationData}
            learningShippingData={learningShippingData}
          />
        </section>

        <section>
          <h3 className="mb-6">Language Breakdown</h3>

          {/* Mobile: Card Layout */}
          <div className="md:hidden space-y-3">
            {languages.map((lang, index) => (
              <div key={lang.name} className="border border-black p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-black/40">
                      #{index + 1}
                    </span>
                    <span className="font-semibold text-sm">{lang.name}</span>
                  </div>
                  <div className="flex items-center font-mono text-sm">
                    {getGrowthIcon(lang.growth * 0.3)}
                    <span className="ml-1 font-semibold">
                      {lang.growth * 0.3 > 0 ? "+" : ""}
                      {(lang.growth * 0.3).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-black/50 mb-1">Repositories</div>
                    <div className="font-mono font-semibold">
                      {(lang.repos / 1_000_000).toFixed(2)}M
                    </div>
                  </div>
                  <div>
                    <div className="text-black/50 mb-1">Market Share</div>
                    <div className="font-mono font-semibold">
                      {lang.percentage.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: Table Layout */}
          <div className="hidden md:block border border-black">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold">Language</TableHead>
                  <TableHead className="font-semibold">Repositories</TableHead>
                  <TableHead className="font-semibold">Market Share</TableHead>
                  <TableHead className="font-semibold text-right">
                    Growth
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {languages.map((lang, index) => (
                  <TableRow key={lang.name}>
                    <TableCell className="font-medium">
                      <span className="font-mono text-sm mr-2 text-black/40">
                        #{index + 1}
                      </span>
                      {lang.name}
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {(lang.repos / 1_000_000).toFixed(2)}M
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {lang.percentage.toFixed(1)}%
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {getGrowthIcon(lang.growth * 0.3)}
                      <span className="ml-2">
                        {lang.growth * 0.3 > 0 ? "+" : ""}
                        {(lang.growth * 0.3).toFixed(1)}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </TabsContent>

      {/* This Month Tab */}
      <TabsContent value="this-month" className="mt-8">
        <section className="mb-12">
          <h3 className="mb-6">Monthly Growth Rate (%)</h3>
          <div className="hidden md:block border border-black p-6">
            <TrendChart data={monthlyChartData} type="bar" />
          </div>
          <div className="md:hidden flex justify-center">
            <div className="w-full max-w-sm">
              <TrendChart data={monthlyChartData} type="bar" />
            </div>
          </div>
        </section>

        {/* NEW: Visualization Canvas */}
        <section className="mb-12">
          <h3 className="mb-6">Language Insights</h3>
          <StatSelector activeMode={visualMode} onModeChange={setVisualMode} />
          <VisualizationCanvas
            mode={visualMode}
            momentumData={momentumData}
            migrationData={migrationData}
            learningShippingData={learningShippingData}
          />
        </section>

        <section>
          <h3 className="mb-6">Language Breakdown</h3>

          {/* Mobile: Card Layout */}
          <div className="md:hidden space-y-3">
            {languages.map((lang, index) => (
              <div key={lang.name} className="border border-black p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-black/40">
                      #{index + 1}
                    </span>
                    <span className="font-semibold text-sm">{lang.name}</span>
                  </div>
                  <div className="flex items-center font-mono text-sm">
                    {getGrowthIcon(lang.growth)}
                    <span className="ml-1 font-semibold">
                      {lang.growth > 0 ? "+" : ""}
                      {lang.growth.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-black/50 mb-1">Repositories</div>
                    <div className="font-mono font-semibold">
                      {(lang.repos / 1_000_000).toFixed(2)}M
                    </div>
                  </div>
                  <div>
                    <div className="text-black/50 mb-1">Market Share</div>
                    <div className="font-mono font-semibold">
                      {lang.percentage.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: Table Layout */}
          <div className="hidden md:block border border-black">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold">Language</TableHead>
                  <TableHead className="font-semibold">Repositories</TableHead>
                  <TableHead className="font-semibold">Market Share</TableHead>
                  <TableHead className="font-semibold text-right">
                    Growth
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {languages.map((lang, index) => (
                  <TableRow key={lang.name}>
                    <TableCell className="font-medium">
                      <span className="font-mono text-sm mr-2 text-black/40">
                        #{index + 1}
                      </span>
                      {lang.name}
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {(lang.repos / 1_000_000).toFixed(2)}M
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {lang.percentage.toFixed(1)}%
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {getGrowthIcon(lang.growth)}
                      <span className="ml-2">
                        {lang.growth > 0 ? "+" : ""}
                        {lang.growth.toFixed(1)}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </TabsContent>

      {/* This Year Tab */}
      <TabsContent value="this-year" className="mt-8">
        <section className="mb-12">
          <h3 className="mb-6">Yearly Growth Rate (%)</h3>
          <div className="hidden md:block border border-black p-6">
            <TrendChart data={yearlyChartData} type="bar" />
          </div>
          <div className="md:hidden flex justify-center">
            <div className="w-full max-w-sm">
              <TrendChart data={yearlyChartData} type="bar" />
            </div>
          </div>
        </section>

        {/* NEW: Visualization Canvas */}
        <section className="mb-12">
          <h3 className="mb-6">Language Insights</h3>
          <StatSelector activeMode={visualMode} onModeChange={setVisualMode} />
          <VisualizationCanvas
            mode={visualMode}
            momentumData={momentumData}
            migrationData={migrationData}
            learningShippingData={learningShippingData}
          />
        </section>

        <section>
          <h3 className="mb-6">Language Breakdown</h3>

          {/* Mobile: Card Layout */}
          <div className="md:hidden space-y-3">
            {languages.map((lang, index) => (
              <div key={lang.name} className="border border-black p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-black/40">
                      #{index + 1}
                    </span>
                    <span className="font-semibold text-sm">{lang.name}</span>
                  </div>
                  <div className="flex items-center font-mono text-sm">
                    {getGrowthIcon(lang.growth * 11)}
                    <span className="ml-1 font-semibold">
                      {lang.growth * 11 > 0 ? "+" : ""}
                      {(lang.growth * 11).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-black/50 mb-1">Repositories</div>
                    <div className="font-mono font-semibold">
                      {(lang.repos / 1_000_000).toFixed(2)}M
                    </div>
                  </div>
                  <div>
                    <div className="text-black/50 mb-1">Market Share</div>
                    <div className="font-mono font-semibold">
                      {lang.percentage.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: Table Layout */}
          <div className="hidden md:block border border-black">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold">Language</TableHead>
                  <TableHead className="font-semibold">Repositories</TableHead>
                  <TableHead className="font-semibold">Market Share</TableHead>
                  <TableHead className="font-semibold text-right">
                    Growth
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {languages.map((lang, index) => (
                  <TableRow key={lang.name}>
                    <TableCell className="font-medium">
                      <span className="font-mono text-sm mr-2 text-black/40">
                        #{index + 1}
                      </span>
                      {lang.name}
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {(lang.repos / 1_000_000).toFixed(2)}M
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {lang.percentage.toFixed(1)}%
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {getGrowthIcon(lang.growth * 11)}
                      <span className="ml-2">
                        {lang.growth * 11 > 0 ? "+" : ""}
                        {(lang.growth * 11).toFixed(1)}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </TabsContent>
    </Tabs>
  );
}
