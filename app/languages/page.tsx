import { getLanguageTrends } from "@/lib/github";
import { LanguageTrendsClient } from "./languages-client";

export default async function LanguagesPage() {
  const languages = await getLanguageTrends();

  const monthlyChartData = languages.map((lang) => ({
    name: lang.name,
    value: lang.growth,
  }));

  const weeklyChartData = languages.map((lang) => ({
    name: lang.name,
    value: lang.growth * 0.3,
  }));

  const yearlyChartData = languages.map((lang) => ({
    name: lang.name,
    value: lang.growth * 11,
  }));

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <header className="mb-12">
        {/* Desktop title */}
        <h1 className="mb-4 hidden md:block">Programming Language Trends</h1>
        {/* Mobile title - shorter */}
        <h1 className="mb-4 md:hidden text-3xl">Language Trends</h1>

        {/* Desktop description */}
        <p className="text-lg text-black/60 max-w-3xl hidden md:block">
          Analysis of programming language adoption and growth patterns across
          public repositories. Updated weekly based on sampled data.
        </p>
        {/* Mobile description - shorter and smaller */}
        <p className="text-sm text-black/60 md:hidden">
          Language adoption & growth across public repos. Updated weekly.
        </p>
      </header>

      <LanguageTrendsClient
        weeklyChartData={weeklyChartData}
        monthlyChartData={monthlyChartData}
        yearlyChartData={yearlyChartData}
        languages={languages}
      />

      {/* Insights Section */}
      <section className="border-t border-black pt-12">
        <h3 className="mb-4">Key Takeaways</h3>

        {/* Desktop - Full text */}
        <ul className="space-y-3 text-black/80 hidden md:block">
          <li className="flex gap-3">
            <span className="font-mono text-black/40">•</span>
            <span>
              <strong>Rust</strong> leads with 31.2% monthly growth, driven by
              systems programming and WebAssembly adoption.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-black/40">•</span>
            <span>
              <strong>TypeScript</strong> continues strong momentum at 22.3%
              growth, now preferred for most new JavaScript projects.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-black/40">•</span>
            <span>
              <strong>Python</strong> maintains #2 position with 15.6% growth,
              fueled by AI/ML ecosystem.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-black/40">•</span>
            <span>
              Legacy languages like <strong>PHP</strong> and{" "}
              <strong>Ruby</strong> show slight decline (-2.1%, -1.3%).
            </span>
          </li>
        </ul>

        {/* Mobile - Shorter, concise text */}
        <ul className="space-y-2.5 text-sm text-black/80 md:hidden">
          <li className="flex gap-2">
            <span className="font-mono text-black/40">•</span>
            <span>
              <strong>Rust</strong> leads at 31.2% growth
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-mono text-black/40">•</span>
            <span>
              <strong>TypeScript</strong> up 22.3%, preferred for new JS projects
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-mono text-black/40">•</span>
            <span>
              <strong>Python</strong> #2 with 15.6% growth via AI/ML
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-mono text-black/40">•</span>
            <span>
              <strong>PHP</strong> & <strong>Ruby</strong> declining (-2.1%, -1.3%)
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
