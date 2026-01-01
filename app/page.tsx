import Link from "next/link";
import { GlobeContainer } from "@/components/globe/globe-container";
import { getGlobalSnapshot } from "@/lib/github";

export default async function HomePage() {
  const snapshot = await getGlobalSnapshot();

  return (
    <div className="w-full bg-white">
      {/* Hero Section with Title - Ink on Page Theme */}
      <section className="border-b border-black/10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-3 md:mb-4">
              Global GitHub Trends
            </h1>
            <p className="text-base md:text-lg text-black/60 max-w-3xl mx-auto">
              Real-time insights into open-source development patterns, programming
              language trends, and technology adoption signals.
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width Globe Section - Black Background */}
      <section className="w-full bg-black relative overflow-hidden">
        <GlobeContainer data={snapshot} />
      </section>

      {/* CTA Section - Clean White */}
      <section className="bg-white border-t border-black/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div className="text-center">
            <h3 className="text-2xl md:text-3xl font-semibold mb-3 md:mb-4">
              Explore Deeper Insights
            </h3>
            <p className="text-black/60 mb-8 max-w-2xl mx-auto text-sm md:text-base">
              Dive into programming language trends, technology stack signals, and
              curated insights for developers.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link
                href="/languages"
                className="w-full sm:w-auto px-6 py-3 border-2 border-black text-black hover:bg-black hover:text-white transition-all duration-200 font-medium"
              >
                View Language Trends
              </Link>
              <Link
                href="/stacks"
                className="w-full sm:w-auto px-6 py-3 border-2 border-black text-black hover:bg-black hover:text-white transition-all duration-200 font-medium"
              >
                Explore Tech Stacks
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
