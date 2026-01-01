"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, BookOpen, Network } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { LearningFlowchart } from "@/components/insights/learning-flowchart";

interface Insight {
  category: string;
  title: string;
  description: string;
}

export default function InsightsPage() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulating data fetch with mock data
    const mockInsights: Insight[] = [
      {
        category: "trending",
        title: "TypeScript Adoption Hits All-Time High",
        description:
          "87% of new JavaScript projects now use TypeScript from the start. The era of optional typing is over—TypeScript is now the default for professional web development.",
      },
      {
        category: "learning",
        title: "Rust Enters Top 10 Most Learned Languages",
        description:
          "Rust has officially broken into the top 10 most-learned languages among students and junior developers, driven by WebAssembly, systems programming, and blockchain applications.",
      },
      {
        category: "ecosystem",
        title: "AI-Assisted Coding Tools See 300% Growth",
        description:
          "GitHub Copilot, Cursor, and similar tools now account for 35% of all code written in open-source projects. Developers report 40% faster prototyping when using AI pair programming.",
      },
    ];

    setTimeout(() => {
      setInsights(mockInsights);
      setIsLoading(false);
    }, 100);
  }, []);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "trending":
        return <TrendingUp className="w-full h-full" />;
      case "learning":
        return <BookOpen className="w-full h-full" />;
      case "ecosystem":
        return <Network className="w-full h-full" />;
      default:
        return null;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "trending":
        return "Trending";
      case "learning":
        return "Learning";
      case "ecosystem":
        return "Ecosystem";
      default:
        return category;
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="h-screen flex items-center justify-center">
          <div className="text-black/40">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 md:py-16">
      <motion.header
        className="mb-12 md:mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="mb-4 text-4xl md:text-5xl">Weekly Insights</h1>
        <p className="text-base md:text-lg text-black/60">
          <span className="hidden md:inline">
            Curated observations and learning signals from the global open-source
            ecosystem. Updated every Monday.
          </span>
          <span className="md:hidden">
            Curated signals from the open-source ecosystem. Updated Monday.
          </span>
        </p>
      </motion.header>

      {/* Insights Grid */}
      <section className="space-y-4 md:space-y-6 mb-12 md:mb-16">
        {insights.map((insight, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Card className="border-none shadow-md bg-white hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2 md:pb-4 pt-4 md:pt-6 px-4 md:px-6">
                <div className="flex items-start gap-2 md:gap-3">
                  <motion.div
                    className="mt-0.5 md:mt-1 flex-shrink-0"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.2 }}
                  >
                    <div className="w-4 h-4 md:w-5 md:h-5">
                      {getCategoryIcon(insight.category)}
                    </div>
                  </motion.div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] md:text-xs font-medium mb-1 md:mb-2 uppercase tracking-wide text-black/60">
                      {getCategoryLabel(insight.category)}
                    </div>
                    <CardTitle className="text-sm md:text-xl font-semibold leading-tight">
                      {insight.title}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0 px-4 md:px-6 pb-4 md:pb-6">
                <p className="text-xs md:text-base text-black/80 leading-relaxed">
                  {insight.description}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </section>

      {/* What to Learn Section with Flowchart */}
      <motion.section
        className="border-t-2 border-black pt-12 md:pt-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <h2 className="mb-6 md:mb-8 text-2xl md:text-3xl font-bold">
          <span className="hidden md:inline">What to Learn: Student Edition</span>
          <span className="md:hidden">What to Learn</span>
        </h2>
        <LearningFlowchart />
      </motion.section>
    </div>
  );
}
