import type {
  MomentumData,
  MigrationFlow,
  LearningShippingData,
} from "@/types/language-stats";

const LANGUAGES = [
  "JavaScript",
  "Python",
  "TypeScript",
  "Java",
  "Go",
  "Rust",
  "C++",
  "PHP",
  "C#",
  "Ruby",
];

export function generateMomentumData(): MomentumData[] {
  return LANGUAGES.map((lang) => ({
    language: lang,
    momentumScore: Math.random() * 80 + 20, // 20-100
    contributorGrowth: Math.random() * 100,
    commitDelta: Math.floor(Math.random() * 10000),
    repoDelta: Math.floor(Math.random() * 5000),
    contributorDelta: Math.floor(Math.random() * 2000),
  }));
}

export function generateMigrationData(): MigrationFlow[] {
  const flows: MigrationFlow[] = [];

  // Generate top migration paths
  const pairs = [
    ["JavaScript", "TypeScript"],
    ["Python", "Go"],
    ["Java", "Kotlin"],
    ["JavaScript", "Python"],
    ["Ruby", "Go"],
    ["PHP", "JavaScript"],
    ["C++", "Rust"],
    ["Java", "Go"],
    ["TypeScript", "Python"],
    ["C#", "Go"],
    ["Python", "Rust"],
    ["JavaScript", "Rust"],
  ];

  pairs.forEach(([from, to]) => {
    const contributorCount = Math.floor(Math.random() * 800) + 200;
    flows.push({
      from,
      to,
      contributorCount,
      strength: Math.min(contributorCount / 1000, 1),
    });
  });

  return flows.sort((a, b) => b.contributorCount - a.contributorCount).slice(0, 12);
}

export function generateLearningShippingData(): LearningShippingData[] {
  return LANGUAGES.map((lang) => {
    // Some languages are more learning-heavy (Python, JavaScript)
    // Others are more shipping-heavy (Go, Rust, TypeScript)
    const learningBias =
      lang === "Python" || lang === "JavaScript"
        ? 0.6
        : lang === "Go" || lang === "Rust" || lang === "TypeScript"
        ? 0.3
        : 0.5;

    const learning = 30 + Math.random() * 40;
    const shipping = 30 + Math.random() * 40;

    const total = learning + shipping;
    const learningScore = (learning / total) * 100 * (learningBias + 0.3);
    const shippingScore = 100 - learningScore;

    return {
      language: lang,
      learningScore,
      shippingScore,
      totalRepos: Math.floor(Math.random() * 50000) + 10000,
    };
  });
}
