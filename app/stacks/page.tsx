"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface Stack {
  stack: string;
  popularity: number;
  repos: number;
  trend: "rising" | "stable" | "declining";
}

export default function StacksPage() {
  const [stacks, setStacks] = useState<Stack[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulating data fetch with mock data
    const mockStacks: Stack[] = [
      { stack: "React + TypeScript + Tailwind", popularity: 94, repos: 456000, trend: "rising" },
      { stack: "Next.js + Vercel", popularity: 89, repos: 234000, trend: "rising" },
      { stack: "Python + FastAPI + Postgres", popularity: 82, repos: 178000, trend: "rising" },
      { stack: "Vue + Vite + Pinia", popularity: 76, repos: 145000, trend: "stable" },
      { stack: "Rust + Actix + Diesel", popularity: 71, repos: 89000, trend: "rising" },
      { stack: "Node.js + Express + MongoDB", popularity: 68, repos: 312000, trend: "declining" },
      { stack: "Django + PostgreSQL", popularity: 65, repos: 198000, trend: "stable" },
      { stack: "Spring Boot + MySQL", popularity: 62, repos: 267000, trend: "declining" },
    ];

    setTimeout(() => {
      setStacks(mockStacks);
      setIsLoading(false);
    }, 100);
  }, []);

  const getTrendIcon = (trend: "rising" | "stable" | "declining") => {
    switch (trend) {
      case "rising":
        return <TrendingUp className="w-5 h-5" />;
      case "declining":
        return <TrendingDown className="w-5 h-5" />;
      default:
        return <Minus className="w-5 h-5" />;
    }
  };

  const getTrendLabel = (trend: "rising" | "stable" | "declining") => {
    switch (trend) {
      case "rising":
        return "Rising";
      case "declining":
        return "Declining";
      default:
        return "Stable";
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="h-screen flex items-center justify-center">
          <div className="text-black/40">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      <motion.header
        className="mb-12 md:mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="mb-4 text-4xl md:text-5xl">Technology Stack Signals</h1>
        <p className="text-base md:text-lg text-black/60 max-w-3xl">
          <span className="hidden md:inline">
            Popular technology combinations and ecosystem trends. These stacks
            represent commonly co-occurring tools and frameworks in public
            repositories.
          </span>
          <span className="md:hidden">
            Popular tech combinations and ecosystem trends across public repositories.
          </span>
        </p>
      </motion.header>

      {/* Stack Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-12 md:mb-16">
        {stacks.map((stack, index) => (
          <motion.div
            key={stack.stack}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            className="transition-shadow hover:shadow-lg"
          >
            <Card className="border-none shadow-md bg-white h-full">
              <CardHeader className="pb-3 md:pb-4">
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-base md:text-lg font-semibold leading-tight">
                    {stack.stack}
                  </CardTitle>
                  <motion.div
                    className={`flex items-center gap-1 text-sm shrink-0 ${
                      stack.trend === "rising"
                        ? "text-black"
                        : stack.trend === "declining"
                          ? "text-black/40"
                          : "text-black/60"
                    }`}
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.2 }}
                  >
                    {getTrendIcon(stack.trend)}
                    <span className="font-medium text-xs md:text-sm">
                      {getTrendLabel(stack.trend)}
                    </span>
                  </motion.div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3 md:space-y-4">
                  <div className="flex items-center justify-between text-sm md:text-base">
                    <span className="text-black/60">Popularity Score</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {stack.popularity}/100
                    </span>
                  </div>
                  <motion.div
                    className="w-full bg-black/10 h-2 rounded-full overflow-hidden"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.6, delay: index * 0.1 + 0.3 }}
                    style={{ transformOrigin: "left" }}
                  >
                    <motion.div
                      className="bg-black h-2"
                      initial={{ width: 0 }}
                      animate={{ width: `${stack.popularity}%` }}
                      transition={{ duration: 0.8, delay: index * 0.1 + 0.4, ease: "easeOut" }}
                    />
                  </motion.div>
                  <div className="flex items-center justify-between text-sm md:text-base">
                    <span className="text-black/60">Repositories</span>
                    <span className="font-mono tabular-nums font-medium">
                      {(stack.repos / 1000).toFixed(0)}K
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </section>

      {/* Analysis Section */}
      <motion.section
        className="border-t border-black/20 pt-12 md:pt-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <h3 className="mb-8 text-2xl md:text-3xl">Stack Analysis</h3>

        <div className="space-y-8 md:space-y-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
          >
            <h4 className="text-lg md:text-xl font-semibold mb-4">Rising Stacks</h4>
            <ul className="space-y-3 text-sm md:text-base text-black/80">
              <li className="flex gap-3">
                <span className="font-mono text-black/40">•</span>
                <span>
                  <strong>React + TypeScript + Tailwind</strong>{" "}
                  <span className="hidden md:inline">dominates frontend development with highest popularity (94).</span>
                  <span className="md:hidden">leads frontend (94).</span>
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-black/40">•</span>
                <span>
                  <strong>Next.js + Vercel</strong>{" "}
                  <span className="hidden md:inline">gaining traction for full-stack React applications.</span>
                  <span className="md:hidden">rising for full-stack apps.</span>
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-black/40">•</span>
                <span>
                  <strong>Rust + Actix + Diesel</strong>{" "}
                  <span className="hidden md:inline">emerging as high-performance backend choice.</span>
                  <span className="md:hidden">emerging backend choice.</span>
                </span>
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <h4 className="text-lg md:text-xl font-semibold mb-4">Declining Stacks</h4>
            <ul className="space-y-3 text-sm md:text-base text-black/80">
              <li className="flex gap-3">
                <span className="font-mono text-black/40">•</span>
                <span>
                  <strong>Node.js + Express + MongoDB</strong>{" "}
                  <span className="hidden md:inline">losing ground to more modern frameworks.</span>
                  <span className="md:hidden">losing to modern frameworks.</span>
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-black/40">•</span>
                <span>
                  <strong>Spring Boot + MySQL</strong>{" "}
                  <span className="hidden md:inline">seeing reduced adoption in new projects.</span>
                  <span className="md:hidden">reduced adoption.</span>
                </span>
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.9 }}
          >
            <h4 className="text-lg md:text-xl font-semibold mb-4">
              <span className="hidden md:inline">What This Means for Developers</span>
              <span className="md:hidden">For Developers</span>
            </h4>
            <ul className="space-y-3 text-sm md:text-base text-black/80">
              <li className="flex gap-3">
                <span className="font-mono text-black/40">•</span>
                <span>
                  <strong>Frontend:</strong>{" "}
                  <span className="hidden md:inline">TypeScript + React + Tailwind is the safe bet for new projects in 2024.</span>
                  <span className="md:hidden">TypeScript + React + Tailwind for new projects.</span>
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-black/40">•</span>
                <span>
                  <strong>Backend:</strong>{" "}
                  <span className="hidden md:inline">FastAPI (Python) and modern Node frameworks gaining over traditional stacks.</span>
                  <span className="md:hidden">FastAPI & modern Node gaining.</span>
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-black/40">•</span>
                <span>
                  <strong>Systems:</strong>{" "}
                  <span className="hidden md:inline">Rust ecosystem maturing rapidly—worth learning for performance-critical work.</span>
                  <span className="md:hidden">Rust worth learning.</span>
                </span>
              </li>
            </ul>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}
