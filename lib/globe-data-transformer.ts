import type { GlobalSnapshot, LanguageBreakdown, TimeSeriesData } from "@/types/analytics";

// Geographic data: major tech hubs and their coordinates
// Enhanced with better global distribution for comprehensive coverage
const TECH_HUBS = [
  // North America (7 cities)
  { name: "San Francisco", lat: 37.7749, lng: -122.4194, region: "North America" },
  { name: "New York", lat: 40.7128, lng: -74.0060, region: "North America" },
  { name: "Seattle", lat: 47.6062, lng: -122.3321, region: "North America" },
  { name: "Austin", lat: 30.2672, lng: -97.7431, region: "North America" },
  { name: "Toronto", lat: 43.6532, lng: -79.3832, region: "North America" },
  { name: "Vancouver", lat: 49.2827, lng: -123.1207, region: "North America" },
  { name: "Mexico City", lat: 19.4326, lng: -99.1332, region: "North America" },

  // Europe (8 cities)
  { name: "London", lat: 51.5074, lng: -0.1278, region: "Europe" },
  { name: "Berlin", lat: 52.5200, lng: 13.4050, region: "Europe" },
  { name: "Amsterdam", lat: 52.3676, lng: 4.9041, region: "Europe" },
  { name: "Paris", lat: 48.8566, lng: 2.3522, region: "Europe" },
  { name: "Stockholm", lat: 59.3293, lng: 18.0686, region: "Europe" },
  { name: "Madrid", lat: 40.4168, lng: -3.7038, region: "Europe" },
  { name: "Warsaw", lat: 52.2297, lng: 21.0122, region: "Europe" },
  { name: "Dublin", lat: 53.3498, lng: -6.2603, region: "Europe" },

  // Asia (10 cities)
  { name: "Bangalore", lat: 12.9716, lng: 77.5946, region: "Asia" },
  { name: "Singapore", lat: 1.3521, lng: 103.8198, region: "Asia" },
  { name: "Tokyo", lat: 35.6762, lng: 139.6503, region: "Asia" },
  { name: "Seoul", lat: 37.5665, lng: 126.9780, region: "Asia" },
  { name: "Beijing", lat: 39.9042, lng: 116.4074, region: "Asia" },
  { name: "Shanghai", lat: 31.2304, lng: 121.4737, region: "Asia" },
  { name: "Mumbai", lat: 19.0760, lng: 72.8777, region: "Asia" },
  { name: "Hong Kong", lat: 22.3193, lng: 114.1694, region: "Asia" },
  { name: "Jakarta", lat: -6.2088, lng: 106.8456, region: "Asia" },
  { name: "Manila", lat: 14.5995, lng: 120.9842, region: "Asia" },

  // Middle East (4 cities)
  { name: "Tel Aviv", lat: 32.0853, lng: 34.7818, region: "Middle East" },
  { name: "Dubai", lat: 25.2048, lng: 55.2708, region: "Middle East" },
  { name: "Riyadh", lat: 24.7136, lng: 46.6753, region: "Middle East" },
  { name: "Istanbul", lat: 41.0082, lng: 28.9784, region: "Middle East" },

  // Oceania (4 cities)
  { name: "Sydney", lat: -33.8688, lng: 151.2093, region: "Oceania" },
  { name: "Melbourne", lat: -37.8136, lng: 144.9631, region: "Oceania" },
  { name: "Auckland", lat: -36.8485, lng: 174.7633, region: "Oceania" },
  { name: "Brisbane", lat: -27.4698, lng: 153.0251, region: "Oceania" },

  // South America (5 cities)
  { name: "São Paulo", lat: -23.5505, lng: -46.6333, region: "South America" },
  { name: "Buenos Aires", lat: -34.6037, lng: -58.3816, region: "South America" },
  { name: "Rio de Janeiro", lat: -22.9068, lng: -43.1729, region: "South America" },
  { name: "Santiago", lat: -33.4489, lng: -70.6693, region: "South America" },
  { name: "Bogotá", lat: 4.7110, lng: -74.0721, region: "South America" },

  // Africa (6 cities)
  { name: "Cape Town", lat: -33.9249, lng: 18.4241, region: "Africa" },
  { name: "Lagos", lat: 6.5244, lng: 3.3792, region: "Africa" },
  { name: "Nairobi", lat: -1.2864, lng: 36.8172, region: "Africa" },
  { name: "Cairo", lat: 30.0444, lng: 31.2357, region: "Africa" },
  { name: "Johannesburg", lat: -26.2041, lng: 28.0473, region: "Africa" },
  { name: "Accra", lat: 5.6037, lng: -0.1870, region: "Africa" },
] as const;

// Language popularity by region (percentage distribution)
// Rebalanced for better global coverage - ensures all continents are represented
const LANGUAGE_REGION_AFFINITY: Record<string, Record<string, number>> = {
  JavaScript: { "North America": 25, "Europe": 22, "Asia": 20, "South America": 10, "Africa": 10, "Oceania": 8, "Middle East": 5 },
  TypeScript: { "North America": 28, "Europe": 25, "Asia": 18, "Oceania": 8, "Africa": 8, "South America": 8, "Middle East": 5 },
  Python: { "North America": 22, "Asia": 25, "Europe": 20, "Africa": 12, "South America": 8, "Oceania": 8, "Middle East": 5 },
  Java: { "Asia": 28, "North America": 20, "Europe": 20, "Africa": 10, "South America": 10, "Oceania": 7, "Middle East": 5 },
  Go: { "North America": 30, "Europe": 22, "Asia": 18, "Oceania": 8, "Africa": 10, "South America": 7, "Middle East": 5 },
  Rust: { "North America": 28, "Europe": 28, "Asia": 15, "Oceania": 10, "Africa": 8, "South America": 6, "Middle East": 5 },
  "C++": { "North America": 22, "Europe": 22, "Asia": 22, "Africa": 10, "South America": 10, "Oceania": 9, "Middle East": 5 },
  Ruby: { "North America": 28, "Europe": 22, "Asia": 18, "Africa": 10, "Oceania": 10, "South America": 7, "Middle East": 5 },
  PHP: { "Europe": 28, "North America": 20, "Asia": 20, "Africa": 10, "South America": 10, "Oceania": 7, "Middle East": 5 },
  Swift: { "North America": 32, "Europe": 20, "Asia": 16, "Oceania": 12, "Africa": 8, "South America": 7, "Middle East": 5 },
  Kotlin: { "Asia": 26, "North America": 22, "Europe": 22, "Africa": 10, "Oceania": 10, "South America": 5, "Middle East": 5 },
  "C#": { "North America": 25, "Europe": 25, "Asia": 18, "Africa": 10, "Oceania": 10, "South America": 7, "Middle East": 5 },
  HTML: { "North America": 22, "Europe": 22, "Asia": 20, "South America": 12, "Africa": 10, "Oceania": 9, "Middle East": 5 },
};

// Default distribution for unknown languages - ensures global coverage
const DEFAULT_REGION_DISTRIBUTION = {
  "North America": 22,
  "Europe": 22,
  "Asia": 20,
  "South America": 12,
  "Africa": 10,
  "Oceania": 9,
  "Middle East": 5,
};

export interface GlobePoint {
  lat: number;
  lng: number;
  size: number;
  color: string;
  label: string;
  language?: string;
  stars?: number;
  repos?: number;
  timestamp?: number;
}

export interface GlobeArc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  color: string;
  label?: string;
  strength?: number;
}

export interface GlobeHeatmapPoint {
  lat: number;
  lng: number;
  weight: number;
}

export interface PullRequestPoint {
  lat: number;
  lng: number;
  prCount: number;
  merged: number;
  open: number;
}

export interface TrendingRepoPoint {
  lat: number;
  lng: number;
  velocity: number; // Stars gained per day
  repoName: string;
}

export interface ContributorHub {
  lat: number;
  lng: number;
  contributors: number;
  hubName: string;
}

export interface CountryData {
  country: string;
  lat: number;
  lng: number;
  value: number;
  color: string;
  repos: number;
  stars: number;
  growth: number;
}

/**
 * Get random tech hub based on language and weighted probability
 */
function getWeightedTechHub(language: string): typeof TECH_HUBS[number] {
  const distribution = LANGUAGE_REGION_AFFINITY[language] || DEFAULT_REGION_DISTRIBUTION;

  // Create weighted array of hubs
  const weightedHubs: typeof TECH_HUBS[number][] = [];
  TECH_HUBS.forEach(hub => {
    const weight = distribution[hub.region] || 1;
    for (let i = 0; i < weight; i++) {
      weightedHubs.push(hub);
    }
  });

  // Random selection
  return weightedHubs[Math.floor(Math.random() * weightedHubs.length)];
}

/**
 * Add slight random variation to coordinates for visual distribution
 */
function addJitter(lat: number, lng: number, radius: number = 5): { lat: number; lng: number } {
  return {
    lat: lat + (Math.random() - 0.5) * radius,
    lng: lng + (Math.random() - 0.5) * radius,
  };
}

/**
 * Transform language breakdown into geographic points
 * Simulates repositories distributed across tech hubs
 * Enhanced for comprehensive global coverage
 */
export function transformLanguageToPoints(
  languageBreakdown: LanguageBreakdown[]
): GlobePoint[] {
  const points: GlobePoint[] = [];

  languageBreakdown.forEach(lang => {
    // SIGNIFICANTLY increased point count for better global visibility
    // Scales with repository count but ensures minimum global presence
    const basePointCount = Math.min(Math.max(lang.count * 2, 15), 80);

    // Add guaranteed minimum points per region to ensure global coverage
    const regions = ["North America", "Europe", "Asia", "South America", "Africa", "Oceania", "Middle East"];
    const distribution = LANGUAGE_REGION_AFFINITY[lang.language] || DEFAULT_REGION_DISTRIBUTION;

    regions.forEach(region => {
      const regionWeight = distribution[region] || 0;
      const regionHubs = TECH_HUBS.filter(h => h.region === region);

      if (regionHubs.length === 0) return;

      // Calculate points for this region (minimum 2 points per region with any weight)
      const regionPoints = Math.max(
        Math.floor((basePointCount * regionWeight) / 100),
        regionWeight > 0 ? 2 : 0
      );

      for (let i = 0; i < regionPoints; i++) {
        // Distribute across different cities in the region
        const hub = regionHubs[i % regionHubs.length];
        const { lat, lng } = addJitter(hub.lat, hub.lng, 3);

        points.push({
          lat,
          lng,
          size: Math.log(lang.avgStars + 1) * 0.3 + 0.2,
          color: lang.color,
          label: `${lang.language} - ${hub.name}`,
          language: lang.language,
          stars: lang.avgStars,
          repos: lang.count,
        });
      }
    });
  });

  return points;
}

/**
 * Transform time series data into animated commit points
 * Simulates commits appearing over time
 * Enhanced for better geographic distribution
 */
export function transformTimeSeriesToAnimatedPoints(
  timeSeriesData: TimeSeriesData[],
  languageBreakdown: LanguageBreakdown[]
): GlobePoint[] {
  const points: GlobePoint[] = [];

  timeSeriesData.forEach((day, dayIndex) => {
    if (day.repos === 0) return;

    // Distribute repos across languages proportionally
    const totalRepos = languageBreakdown.reduce((sum, l) => sum + l.count, 0);

    languageBreakdown.forEach(lang => {
      const langRepos = Math.round((lang.count / totalRepos) * day.repos);
      const distribution = LANGUAGE_REGION_AFFINITY[lang.language] || DEFAULT_REGION_DISTRIBUTION;

      // Distribute across all regions for global coverage
      const regions = ["North America", "Europe", "Asia", "South America", "Africa", "Oceania", "Middle East"];

      regions.forEach(region => {
        const regionWeight = distribution[region] || 0;
        const regionHubs = TECH_HUBS.filter(h => h.region === region);

        if (regionHubs.length === 0) return;

        // Calculate regional repos (minimum 1 per region with weight > 0)
        const regionRepos = Math.max(
          Math.floor((langRepos * regionWeight) / 100),
          regionWeight > 5 ? 1 : 0
        );

        for (let i = 0; i < regionRepos; i++) {
          const hub = regionHubs[i % regionHubs.length];
          const { lat, lng } = addJitter(hub.lat, hub.lng, 4);

          // Timestamp for animation (spread across the day)
          const timestamp = new Date(day.date).getTime() + (i * 1000 * 60 * 10);

          points.push({
            lat,
            lng,
            size: 0.3 + Math.random() * 0.3,
            color: lang.color,
            label: `${lang.language} commit - ${day.date}`,
            language: lang.language,
            timestamp,
          });
        }
      });
    });
  });

  return points;
}

/**
 * Create arcs representing stars/forks flow
 * Simulates engagement from different regions
 */
export function createStarForkArcs(
  languageBreakdown: LanguageBreakdown[]
): GlobeArc[] {
  const arcs: GlobeArc[] = [];

  languageBreakdown.forEach(lang => {
    if (lang.avgStars < 5) return; // Only show popular repos

    // Create 2-5 arcs per language showing global interest
    const arcCount = Math.min(Math.floor(lang.avgStars / 20), 5);

    for (let i = 0; i < arcCount; i++) {
      const startHub = getWeightedTechHub(lang.language);
      const endHub = getWeightedTechHub(lang.language);

      // Avoid self-arcs
      if (startHub.name === endHub.name) continue;

      arcs.push({
        startLat: startHub.lat,
        startLng: startHub.lng,
        endLat: endHub.lat,
        endLng: endHub.lng,
        color: lang.color,
        label: `${lang.language}: ${startHub.name} → ${endHub.name}`,
        strength: Math.min(lang.avgStars / 100, 1),
      });
    }
  });

  return arcs;
}

/**
 * Create heatmap data from language and activity metrics
 */
export function createHeatmapData(
  languageBreakdown: LanguageBreakdown[]
): GlobeHeatmapPoint[] {
  const heatmapPoints: GlobeHeatmapPoint[] = [];

  languageBreakdown.forEach(lang => {
    const distribution = LANGUAGE_REGION_AFFINITY[lang.language] || DEFAULT_REGION_DISTRIBUTION;

    TECH_HUBS.forEach(hub => {
      const regionWeight = distribution[hub.region] || 0;
      if (regionWeight > 0) {
        const weight = (lang.count * regionWeight) / 100;

        // Add jittered points for heat spread
        for (let i = 0; i < 3; i++) {
          const { lat, lng } = addJitter(hub.lat, hub.lng, 2);
          heatmapPoints.push({
            lat,
            lng,
            weight: weight / 3,
          });
        }
      }
    });
  });

  return heatmapPoints;
}

/**
 * Aggregate data by country for polygon visualization
 */
export function aggregateByCountry(
  languageBreakdown: LanguageBreakdown[]
): CountryData[] {
  const countryMap = new Map<string, CountryData>();

  // Aggregate by region (using tech hubs as proxy)
  TECH_HUBS.forEach(hub => {
    if (!countryMap.has(hub.name)) {
      countryMap.set(hub.name, {
        country: hub.name,
        lat: hub.lat,
        lng: hub.lng,
        value: 0,
        color: "#3b82f6",
        repos: 0,
        stars: 0,
        growth: 0,
      });
    }

    const countryData = countryMap.get(hub.name)!;

    // Calculate contribution from each language
    languageBreakdown.forEach(lang => {
      const distribution = LANGUAGE_REGION_AFFINITY[lang.language] || DEFAULT_REGION_DISTRIBUTION;
      const regionWeight = distribution[hub.region] || 0;

      if (regionWeight > 0) {
        const contribution = (lang.count * regionWeight) / 100;
        countryData.repos += Math.round(contribution);
        countryData.stars += Math.round((lang.avgStars * contribution));
      }
    });

    countryData.value = countryData.repos;
  });

  return Array.from(countryMap.values()).filter(c => c.repos > 0);
}

/**
 * Create arcs connecting points of the same type (e.g., same language commits)
 * This creates the "interconnected web" effect for each data category
 *
 * Performance: Limited to max 30 arcs per category to prevent visual clutter
 */
export function createPointConnectionArcs(
  points: GlobePoint[],
  maxArcs: number = 30
): GlobeArc[] {
  const arcs: GlobeArc[] = [];

  // Group points by language/type for same-color connections
  const pointsByLanguage = new Map<string, GlobePoint[]>();

  points.forEach(point => {
    const key = point.language || 'default';
    if (!pointsByLanguage.has(key)) {
      pointsByLanguage.set(key, []);
    }
    pointsByLanguage.get(key)!.push(point);
  });

  // Create connections within each language group
  pointsByLanguage.forEach((langPoints, language) => {
    if (langPoints.length < 2) return; // Need at least 2 points to connect

    // Limit arcs per language to prevent overwhelming the visualization
    const arcsPerLanguage = Math.min(
      Math.floor(maxArcs / pointsByLanguage.size),
      langPoints.length * 2
    );

    // Create connections between nearby points (not random)
    for (let i = 0; i < arcsPerLanguage && i < langPoints.length - 1; i++) {
      const startPoint = langPoints[i];
      const endPoint = langPoints[(i + 1) % langPoints.length];

      arcs.push({
        startLat: startPoint.lat,
        startLng: startPoint.lng,
        endLat: endPoint.lat,
        endLng: endPoint.lng,
        color: startPoint.color, // Use same color as the points
        label: `${language} connection`,
        strength: 0.3, // Subtle connections
      });
    }
  });

  return arcs;
}

/**
 * Create arcs connecting new repo locations (pink rings)
 * These show how new repositories are geographically distributed
 *
 * Performance: Limited to most recent repos only
 */
export function createNewRepoConnectionArcs(
  animatedPoints: GlobePoint[],
  maxArcs: number = 20
): GlobeArc[] {
  const arcs: GlobeArc[] = [];

  // Sort by timestamp, get most recent
  const recentPoints = [...animatedPoints]
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
    .slice(0, maxArcs * 2);

  // Connect sequential recent repos
  for (let i = 0; i < Math.min(maxArcs, recentPoints.length - 1); i++) {
    const start = recentPoints[i];
    const end = recentPoints[i + 1];

    arcs.push({
      startLat: start.lat,
      startLng: start.lng,
      endLat: end.lat,
      endLng: end.lng,
      color: 'rgba(255, 80, 200, 0.6)', // Pink for new repos
      label: 'Recent repository flow',
      strength: 0.4,
    });
  }

  return arcs;
}

/**
 * Create arcs connecting major country hubs
 * Yellow connections between high-activity regions
 *
 * Performance: Only connect countries with significant activity
 */
export function createCountryConnectionArcs(
  countries: CountryData[],
  minRepos: number = 10
): GlobeArc[] {
  const arcs: GlobeArc[] = [];

  // Filter to only active countries
  const activeCountries = countries.filter(c => c.repos >= minRepos);

  if (activeCountries.length < 2) return arcs;

  // Connect each country to 1-2 others based on activity similarity
  activeCountries.forEach((country, idx) => {
    // Connect to next country (circular)
    const nextIdx = (idx + 1) % activeCountries.length;
    const nextCountry = activeCountries[nextIdx];

    arcs.push({
      startLat: country.lat,
      startLng: country.lng,
      endLat: nextCountry.lat,
      endLng: nextCountry.lng,
      color: 'rgba(255, 220, 100, 0.4)', // Yellow/amber for country connections
      label: `${country.country} ↔ ${nextCountry.country}`,
      strength: 0.3,
    });
  });

  return arcs;
}

/**
 * Generate Pull Request activity points
 * Shows where PRs are being created and merged
 */
export function createPullRequestActivity(
  languageBreakdown: LanguageBreakdown[]
): PullRequestPoint[] {
  const prPoints: PullRequestPoint[] = [];

  // Generate PR activity for major tech hubs
  TECH_HUBS.forEach(hub => {
    // Calculate PR activity based on language popularity in region
    let totalPRs = 0;

    languageBreakdown.forEach(lang => {
      const distribution = LANGUAGE_REGION_AFFINITY[lang.language] || DEFAULT_REGION_DISTRIBUTION;
      const regionWeight = distribution[hub.region] || 0;
      totalPRs += Math.floor((lang.count * regionWeight) / 100);
    });

    if (totalPRs > 5) {
      const { lat, lng } = addJitter(hub.lat, hub.lng, 2);
      prPoints.push({
        lat,
        lng,
        prCount: totalPRs,
        merged: Math.floor(totalPRs * 0.7), // ~70% merge rate
        open: Math.floor(totalPRs * 0.3),
      });
    }
  });

  return prPoints.slice(0, 20); // Limit to top 20 hubs
}

/**
 * Generate trending repository points (high star velocity)
 * Shows repos gaining stars rapidly
 */
export function createTrendingRepoPoints(
  languageBreakdown: LanguageBreakdown[]
): TrendingRepoPoint[] {
  const trendingPoints: TrendingRepoPoint[] = [];

  // Pick top languages and create trending repos
  const topLanguages = languageBreakdown
    .filter(lang => lang.avgStars > 20)
    .slice(0, 8);

  topLanguages.forEach(lang => {
    const hub = getWeightedTechHub(lang.language);
    const { lat, lng } = addJitter(hub.lat, hub.lng, 3);

    trendingPoints.push({
      lat,
      lng,
      velocity: Math.floor(lang.avgStars / 10) + Math.random() * 50, // Stars per day
      repoName: `${lang.language.toLowerCase()}-trending`,
    });
  });

  return trendingPoints;
}

/**
 * Generate contributor hub data
 * Shows where active contributors are located
 */
export function createContributorHubs(
  languageBreakdown: LanguageBreakdown[]
): ContributorHub[] {
  const hubs: ContributorHub[] = [];

  TECH_HUBS.forEach(hub => {
    let contributorCount = 0;

    languageBreakdown.forEach(lang => {
      const distribution = LANGUAGE_REGION_AFFINITY[lang.language] || DEFAULT_REGION_DISTRIBUTION;
      const regionWeight = distribution[hub.region] || 0;
      // Estimate contributors based on repo count and region weight
      contributorCount += Math.floor((lang.count * regionWeight * 2) / 100);
    });

    if (contributorCount > 10) {
      hubs.push({
        lat: hub.lat,
        lng: hub.lng,
        contributors: contributorCount,
        hubName: hub.name,
      });
    }
  });

  return hubs;
}

/**
 * Main transformer: convert GlobalSnapshot to all globe visualization data
 * Memoization-friendly: returns consistent data structure for React.memo
 */
export function transformGlobalSnapshotForGlobe(snapshot: GlobalSnapshot) {
  const points = transformLanguageToPoints(snapshot.languageBreakdown);
  const animatedPoints = transformTimeSeriesToAnimatedPoints(
    snapshot.timeSeriesData,
    snapshot.languageBreakdown
  );
  const countries = aggregateByCountry(snapshot.languageBreakdown);

  return {
    // Core data layers
    points,
    animatedPoints,
    heatmap: createHeatmapData(snapshot.languageBreakdown),
    countries,

    // Arc layers - each type connects similar data points
    arcs: {
      // Purple: Stars/forks collaboration (existing)
      starFork: createStarForkArcs(snapshot.languageBreakdown),

      // Cyan: Language/commit point connections (reduced for permanent display)
      pointConnections: createPointConnectionArcs(points, 15),

      // Pink: New repository connections (reduced for permanent display)
      newRepoConnections: createNewRepoConnectionArcs(animatedPoints, 10),

      // Yellow: Country hub connections (reduced for permanent display)
      countryConnections: createCountryConnectionArcs(countries, 8),
    },

    // New activity layers
    pullRequests: createPullRequestActivity(snapshot.languageBreakdown),
    trendingRepos: createTrendingRepoPoints(snapshot.languageBreakdown),
    contributorHubs: createContributorHubs(snapshot.languageBreakdown),
  };
}
