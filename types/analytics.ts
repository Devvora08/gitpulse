export interface LanguageBreakdown {
  language: string;
  count: number;
  percentage: number;
  avgStars: number;
  color: string;
}

export interface ActivityMetrics {
  totalRepos: number;
  totalStars: number;
  totalForks: number;
  avgStars: number;
  avgForks: number;
  topStarredRepo: {
    name: string;
    stars: number;
    language: string;
  } | null;
}

export interface TimeSeriesData {
  date: string;
  repos: number;
  stars: number;
}

export interface GlobalSnapshot {
  totalRepos: number;
  activityDelta: number;
  topLanguage: string;
  intensity: number; // 0-1 scale for animation strength
  lastUpdated: Date;
  // Enhanced metrics
  languageBreakdown: LanguageBreakdown[];
  activityMetrics: ActivityMetrics;
  timeSeriesData: TimeSeriesData[];
  reposByStarRange: {
    range: string;
    count: number;
  }[];
}

// GitHub API response types (server-side only)
export interface GitHubRepository {
  name: string;
  full_name: string;
  language: string | null;
  created_at: string;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
}

export interface LanguageTrend {
  name: string;
  repos: number;
  growth: number;
  percentage: number;
}

export interface StackData {
  stack: string;
  popularity: number;
  trend: 'rising' | 'stable' | 'declining';
  repos: number;
}

export interface WeeklyInsight {
  title: string;
  description: string;
  category: 'trending' | 'learning' | 'ecosystem';
}

export interface ChartDataPoint {
  name: string;
  value: number;
  label?: string;
}
