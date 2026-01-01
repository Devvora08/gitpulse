// Data types for language visualizations

export interface MomentumData {
  language: string;
  momentumScore: number; // 0-100
  contributorGrowth: number; // 0-100
  commitDelta: number;
  repoDelta: number;
  contributorDelta: number;
}

export interface MigrationFlow {
  from: string;
  to: string;
  contributorCount: number;
  strength: number; // normalized 0-1
}

export interface LearningShippingData {
  language: string;
  learningScore: number; // 0-100
  shippingScore: number; // 0-100
  totalRepos: number;
}
