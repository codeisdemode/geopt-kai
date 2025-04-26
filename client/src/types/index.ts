// Core data types
export interface Organization {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Website {
  id: number;
  url: string;
  organizationId: number;
  createdAt: Date;
  updatedAt: Date;
  // Joined data
  metrics?: Metric;
  pageCount?: number;
  recommendations?: Recommendation[];
  simulations?: Simulation[];
}

export interface Page {
  id: number;
  websiteId: number;
  url: string;
  title: string;
  content: string;
  hasSchema: boolean;
  schemaTypes?: string[];
  eeatScore?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Metric {
  id: number;
  websiteId: number;
  date: Date;
  aiVisibilityScore: number;
  mentionsCount: number;
  semanticCoverage: number;
  eeatScore: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Recommendation {
  id: number;
  websiteId: number;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  type: string;
  status: "pending" | "in_progress" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

export interface Simulation {
  id: number;
  websiteId: number;
  query: string;
  platform: string;
  result: string;
  included: boolean;
  createdAt: Date;
}

// Form types
export interface AddWebsiteFormData {
  url: string;
  organizationId: number;
}

export interface RunSimulationFormData {
  query: string;
  websiteId: number;
  platform: "Google SGE" | "Bing Chat" | "Perplexity" | string;
  url?: string;
}

// Chart types
export interface ChartDataPoint {
  date: string;
  value: number;
}

export interface EEATChartData {
  name: string;
  value: number;
  color: string;
}
