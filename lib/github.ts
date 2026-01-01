import type {
  GlobalSnapshot,
  GitHubRepository,
  LanguageTrend,
  StackData,
  WeeklyInsight,
  LanguageBreakdown,
  ActivityMetrics,
  TimeSeriesData,
} from "@/types/analytics";

// GitHub API configuration
const GITHUB_API_BASE = "https://api.github.com";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

// Ensure token is only accessed on server
if (typeof window !== "undefined") {
  throw new Error("GitHub API can only be called from the server");
}

/**
 * Fetch repositories from GitHub Search API
 * @param query - Search query string
 * @param perPage - Results per page (max 100)
 */
async function fetchGitHubRepositories(
  query: string,
  perPage: number = 100
): Promise<GitHubRepository[]> {
  if (!GITHUB_TOKEN) {
    throw new Error("GITHUB_TOKEN environment variable is not set");
  }

  const url = `${GITHUB_API_BASE}/search/repositories?q=${encodeURIComponent(query)}&per_page=${perPage}&sort=updated`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    next: {
      revalidate: 86400, // Cache for 24 hours (daily refresh)
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`GitHub API error: ${response.status} - ${error}`);
  }

  const data = await response.json();

  // Extract only the fields we need
  return data.items.map((repo: any) => ({
    name: repo.name,
    full_name: repo.full_name,
    language: repo.language,
    created_at: repo.created_at,
    stargazers_count: repo.stargazers_count,
    forks_count: repo.forks_count || 0,
    updated_at: repo.updated_at,
  }));
}

/**
 * Calculate date range for queries
 */
function getDateRange(daysAgo: number) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split("T")[0];
}

/**
 * Get color for programming language
 */
function getLanguageColor(language: string): string {
  const colors: Record<string, string> = {
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    Python: "#3572A5",
    Java: "#b07219",
    "C++": "#f34b7d",
    "C#": "#178600",
    Go: "#00ADD8",
    Rust: "#dea584",
    PHP: "#4F5D95",
    Ruby: "#701516",
    Swift: "#F05138",
    Kotlin: "#A97BFF",
    Dart: "#00B4AB",
    Scala: "#c22d40",
    Shell: "#89e051",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Vue: "#41b883",
    Svelte: "#ff3e00",
  };
  return colors[language] || "#6e7781";
}

/**
 * Aggregate Globe metrics from repository data
 */
async function aggregateGlobeMetrics(): Promise<GlobalSnapshot> {
  try {
    // Fetch repos from last 7 days
    const currentWeekStart = getDateRange(7);
    const currentWeekQuery = `created:>=${currentWeekStart} stars:>0`;

    // Fetch repos from previous 7 days (for delta calculation)
    const previousWeekStart = getDateRange(14);
    const previousWeekEnd = getDateRange(7);
    const previousWeekQuery = `created:${previousWeekStart}..${previousWeekEnd} stars:>0`;

    // Fetch both datasets
    const [currentWeekRepos, previousWeekRepos] = await Promise.all([
      fetchGitHubRepositories(currentWeekQuery, 100),
      fetchGitHubRepositories(previousWeekQuery, 100),
    ]);

    // 1. Total repos
    const totalRepos = currentWeekRepos.length;

    // 2. Activity delta (percentage change)
    const previousTotal = previousWeekRepos.length;
    const activityDelta =
      previousTotal > 0
        ? Math.round(((totalRepos - previousTotal) / previousTotal) * 100 * 10) / 10
        : 0;

    // 3. Activity Metrics
    const totalStars = currentWeekRepos.reduce(
      (sum, repo) => sum + repo.stargazers_count,
      0
    );
    const totalForks = currentWeekRepos.reduce(
      (sum, repo) => sum + repo.forks_count,
      0
    );
    const avgStars = totalRepos > 0 ? Math.round(totalStars / totalRepos) : 0;
    const avgForks = totalRepos > 0 ? Math.round(totalForks / totalRepos) : 0;

    // Find top starred repo
    const topStarredRepo = currentWeekRepos.reduce((top, repo) => {
      if (!top || repo.stargazers_count > top.stargazers_count) {
        return repo;
      }
      return top;
    }, currentWeekRepos[0] || null);

    const activityMetrics: ActivityMetrics = {
      totalRepos,
      totalStars,
      totalForks,
      avgStars,
      avgForks,
      topStarredRepo: topStarredRepo
        ? {
            name: topStarredRepo.name,
            stars: topStarredRepo.stargazers_count,
            language: topStarredRepo.language || "Unknown",
          }
        : null,
    };

    // 4. Language breakdown
    const languageStats: Record<
      string,
      { count: number; totalStars: number }
    > = {};
    currentWeekRepos.forEach((repo) => {
      const lang = repo.language || "Other";
      if (!languageStats[lang]) {
        languageStats[lang] = { count: 0, totalStars: 0 };
      }
      languageStats[lang].count++;
      languageStats[lang].totalStars += repo.stargazers_count;
    });

    const languageBreakdown: LanguageBreakdown[] = Object.entries(languageStats)
      .map(([language, stats]) => ({
        language,
        count: stats.count,
        percentage: Math.round((stats.count / totalRepos) * 100 * 10) / 10,
        avgStars: Math.round(stats.totalStars / stats.count),
        color: getLanguageColor(language),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Top 10 languages

    const topLanguage = languageBreakdown[0]?.language || "JavaScript";

    // 5. Intensity (normalized activity score 0-1)
    const intensity = Math.min(
      Math.round((totalRepos / 100 + avgStars / 50) * 50) / 100,
      1
    );

    // 6. Time series data (daily breakdown)
    const timeSeriesData: TimeSeriesData[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      const dayRepos = currentWeekRepos.filter((repo) => {
        const repoDate = repo.created_at.split("T")[0];
        return repoDate === dateStr;
      });

      timeSeriesData.push({
        date: dateStr,
        repos: dayRepos.length,
        stars: dayRepos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
      });
    }

    // 7. Repos by star range
    const starRanges = [
      { range: "0-10", min: 0, max: 10 },
      { range: "11-50", min: 11, max: 50 },
      { range: "51-100", min: 51, max: 100 },
      { range: "101-500", min: 101, max: 500 },
      { range: "500+", min: 501, max: Infinity },
    ];

    const reposByStarRange = starRanges.map(({ range, min, max }) => ({
      range,
      count: currentWeekRepos.filter(
        (repo) => repo.stargazers_count >= min && repo.stargazers_count <= max
      ).length,
    }));

    return {
      totalRepos,
      activityDelta,
      intensity,
      topLanguage,
      lastUpdated: new Date(),
      languageBreakdown,
      activityMetrics,
      timeSeriesData,
      reposByStarRange,
    };
  } catch (error) {
    console.error("Error fetching GitHub data:", error);

    // Return fallback data if API fails
    return {
      totalRepos: 0,
      activityDelta: 0,
      intensity: 0.5,
      topLanguage: "Unknown",
      lastUpdated: new Date(),
      languageBreakdown: [],
      activityMetrics: {
        totalRepos: 0,
        totalStars: 0,
        totalForks: 0,
        avgStars: 0,
        avgForks: 0,
        topStarredRepo: null,
      },
      timeSeriesData: [],
      reposByStarRange: [],
    };
  }
}

/**
 * Get global snapshot for Globe component
 * This is the main function called by the homepage
 */
export async function getGlobalSnapshot(): Promise<GlobalSnapshot> {
  return await aggregateGlobeMetrics();
}

// Mock data for other pages (unchanged)
export async function getLanguageTrends(): Promise<LanguageTrend[]> {
  return [
    { name: "JavaScript", repos: 5_240_000, growth: 8.2, percentage: 18.4 },
    { name: "Python", repos: 4_890_000, growth: 15.6, percentage: 17.2 },
    { name: "TypeScript", repos: 3_120_000, growth: 22.3, percentage: 11.0 },
    { name: "Java", repos: 2_450_000, growth: 2.1, percentage: 8.6 },
    { name: "C++", repos: 1_890_000, growth: 4.5, percentage: 6.6 },
    { name: "Go", repos: 1_560_000, growth: 18.9, percentage: 5.5 },
    { name: "Rust", repos: 980_000, growth: 31.2, percentage: 3.4 },
    { name: "PHP", repos: 1_230_000, growth: -2.1, percentage: 4.3 },
    { name: "C#", repos: 1_120_000, growth: 5.7, percentage: 3.9 },
    { name: "Ruby", repos: 890_000, growth: -1.3, percentage: 3.1 },
  ];
}

export async function getStackTrends(): Promise<StackData[]> {
  return [
    {
      stack: "React + TypeScript + Tailwind",
      popularity: 94,
      trend: "rising",
      repos: 456_000,
    },
    {
      stack: "Next.js + Vercel",
      popularity: 89,
      trend: "rising",
      repos: 234_000,
    },
    {
      stack: "Python + FastAPI + Postgres",
      popularity: 82,
      trend: "rising",
      repos: 178_000,
    },
    {
      stack: "Vue + Vite + Pinia",
      popularity: 76,
      trend: "stable",
      repos: 145_000,
    },
    {
      stack: "Rust + Actix + Diesel",
      popularity: 71,
      trend: "rising",
      repos: 89_000,
    },
    {
      stack: "Node.js + Express + MongoDB",
      popularity: 68,
      trend: "declining",
      repos: 312_000,
    },
    {
      stack: "Django + PostgreSQL",
      popularity: 65,
      trend: "stable",
      repos: 198_000,
    },
    {
      stack: "Spring Boot + MySQL",
      popularity: 62,
      trend: "declining",
      repos: 267_000,
    },
  ];
}

export async function getWeeklyInsights(): Promise<WeeklyInsight[]> {
  return [
    {
      title: "TypeScript adoption accelerating across all frameworks",
      description:
        "TypeScript usage has grown 22% this month, now present in over 40% of new JavaScript projects.",
      category: "trending",
    },
    {
      title: "Rust emerging as systems programming default",
      description:
        "Rust repositories growing faster than any other systems language, with 31% monthly growth.",
      category: "learning",
    },
    {
      title: "AI/ML tools dominating Python ecosystem",
      description:
        "Python growth driven primarily by machine learning libraries and AI frameworks.",
      category: "ecosystem",
    },
    {
      title: "Monorepo tools gaining mainstream adoption",
      description:
        "Turborepo and Nx seeing significant uptake in enterprise codebases.",
      category: "trending",
    },
  ];
}
