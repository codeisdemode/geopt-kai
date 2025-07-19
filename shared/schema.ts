import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { 
  pgTable, 
  serial, 
  varchar, 
  timestamp, 
  text, 
  integer, 
  boolean, 
  date, 
  jsonb,
  numeric,
  real
} from "drizzle-orm/pg-core";

// Subscription Plans
export const subscriptionPlans = pgTable("subscription_plans", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  price: numeric("price").notNull(),
  interval: varchar("interval", { length: 50 }).notNull(), // 'month', 'year'
  features: text("features").array(),
  monitors: integer("monitors").notNull(),
  trackedPrompts: integer("tracked_prompts").notNull(),
  responses: integer("responses").notNull(),
  refreshFrequency: varchar("refresh_frequency", { length: 50 }).notNull(),
  aiModels: integer("ai_models").notNull(),
  aiOverviews: boolean("ai_overviews").default(false),
  overviewResponses: integer("overview_responses").default(0),
  seats: integer("seats").notNull(),
  stripePriceId: varchar("stripe_price_id", { length: 255 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({ id: true });
export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;

// Users
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).default("user").notNull(), // 'admin', 'user'
  avatar: varchar("avatar", { length: 255 }),
  subscriptionPlanId: integer("subscription_plan_id"),
  subscriptionStatus: varchar("subscription_status", { length: 50 }).default("inactive"), // 'active', 'inactive', 'past_due', 'canceled'
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 255 }),
  trialEndsAt: timestamp("trial_ends_at"),
  usageData: jsonb("usage_data"),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type InsertUser = z.infer<typeof insertUserSchema>;

// Organizations
export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Organization = typeof organizations.$inferSelect;
export const insertOrganizationSchema = createInsertSchema(organizations).omit({ id: true });
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;

// Websites
export const websites = pgTable("websites", {
  id: serial("id").primaryKey(),
  url: varchar("url", { length: 255 }).notNull(),
  organizationId: integer("organization_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Website = typeof websites.$inferSelect;
export const insertWebsiteSchema = createInsertSchema(websites).omit({ id: true });
export type InsertWebsite = z.infer<typeof insertWebsiteSchema>;

// Pages
export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  url: varchar("url", { length: 255 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  hasSchema: boolean("has_schema").default(false).notNull(),
  schemaTypes: text("schema_types").array(),
  eeatScore: real("eeat_score"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Page = typeof pages.$inferSelect;
export const insertPageSchema = createInsertSchema(pages).omit({ id: true });
export type InsertPage = z.infer<typeof insertPageSchema>;

// Metrics
export const metrics = pgTable("metrics", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  date: date("date").notNull(),
  aiVisibilityScore: real("ai_visibility_score").notNull(),
  mentionsCount: integer("mentions_count").notNull(),
  semanticCoverage: real("semantic_coverage").notNull(),
  eeatScore: real("eeat_score").notNull(),
  // Mathematical modeling fields
  relevanceDecayRate: real("relevance_decay_rate"),
  currentRelevance: real("current_relevance"),
  predictedDecayDate: timestamp("predicted_decay_date"),
  networkCentralityScore: real("network_centrality_score"),
  retrievalProbability: real("retrieval_probability"),
  visibilityState: text("visibility_state"), // visible, latent, forgotten
  lastRefreshSignal: timestamp("last_refresh_signal"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Metric = typeof metrics.$inferSelect;
export const insertMetricSchema = createInsertSchema(metrics).omit({ id: true });
export type InsertMetric = z.infer<typeof insertMetricSchema>;

// Recommendations
export const recommendations = pgTable("recommendations", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  priority: varchar("priority", { length: 50 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Recommendation = typeof recommendations.$inferSelect;
export const insertRecommendationSchema = createInsertSchema(recommendations).omit({ id: true });
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;

// Simulations
export const simulations = pgTable("simulations", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  query: text("query").notNull(),
  platform: varchar("platform", { length: 100 }).notNull(),
  result: text("result").notNull(),
  included: boolean("included").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Simulation = typeof simulations.$inferSelect;
export const insertSimulationSchema = createInsertSchema(simulations).omit({ id: true });
export type InsertSimulation = z.infer<typeof insertSimulationSchema>;

// Prompt Templates
export const promptTemplates = pgTable("prompt_templates", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  content: text("content").notNull(),
  tags: text("tags").array(),
  version: integer("version").default(1).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type PromptTemplate = typeof promptTemplates.$inferSelect;
export const insertPromptTemplateSchema = createInsertSchema(promptTemplates).omit({ id: true });
export type InsertPromptTemplate = z.infer<typeof insertPromptTemplateSchema>;

// Prompt Executions
export const promptExecutions = pgTable("prompt_executions", {
  id: serial("id").primaryKey(),
  promptTemplateId: integer("prompt_template_id").notNull(),
  userId: integer("user_id").notNull(),
  input: jsonb("input").notNull(),
  output: jsonb("output"),
  model: varchar("model", { length: 100 }).notNull(),
  tokenCount: integer("token_count"),
  executionTimeMs: integer("execution_time_ms"),
  cost: numeric("cost", { precision: 10, scale: 6 }),
  success: boolean("success").default(true).notNull(),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PromptExecution = typeof promptExecutions.$inferSelect;

// Re-export competitive schema types
export * from './competitive-schema';
export const insertPromptExecutionSchema = createInsertSchema(promptExecutions).omit({ id: true });
export type InsertPromptExecution = z.infer<typeof insertPromptExecutionSchema>;

// Prompt Feedback
export const promptFeedback = pgTable("prompt_feedback", {
  id: serial("id").primaryKey(),
  promptExecutionId: integer("prompt_execution_id").notNull(),
  userId: integer("user_id").notNull(),
  rating: integer("rating"), // 1-5 star rating
  comment: text("comment"),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PromptFeedback = typeof promptFeedback.$inferSelect;
export const insertPromptFeedbackSchema = createInsertSchema(promptFeedback).omit({ id: true });
export type InsertPromptFeedback = z.infer<typeof insertPromptFeedbackSchema>;

// Prompt Experiments (A/B Testing)
export const promptExperiments = pgTable("prompt_experiments", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).default("active").notNull(), // active, paused, completed
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type PromptExperiment = typeof promptExperiments.$inferSelect;
export const insertPromptExperimentSchema = createInsertSchema(promptExperiments).omit({ id: true });
export type InsertPromptExperiment = z.infer<typeof insertPromptExperimentSchema>;

// Experiment Variants
export const experimentVariants = pgTable("experiment_variants", {
  id: serial("id").primaryKey(),
  experimentId: integer("experiment_id").notNull(),
  promptTemplateId: integer("prompt_template_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  trafficPercentage: integer("traffic_percentage").default(50).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ExperimentVariant = typeof experimentVariants.$inferSelect;
export const insertExperimentVariantSchema = createInsertSchema(experimentVariants).omit({ id: true });
export type InsertExperimentVariant = z.infer<typeof insertExperimentVariantSchema>;

// Analysis Results
export const analysisResults = pgTable("analysis_results", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  analysisType: varchar("analysis_type", { length: 50 }).notNull(), // 'ai_visibility', 'eeat', 'schema', 'geo', 'heatmap', 'unified'
  overallScore: real("overall_score").notNull(),
  componentScores: jsonb("component_scores").notNull(),
  recommendations: jsonb("recommendations"),
  rawAnalysisData: jsonb("raw_analysis_data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type AnalysisResult = typeof analysisResults.$inferSelect;
export const insertAnalysisResultSchema = createInsertSchema(analysisResults).omit({ id: true });
export type InsertAnalysisResult = z.infer<typeof insertAnalysisResultSchema>;

// Competitors
export const competitors = pgTable("competitors", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  url: varchar("url", { length: 255 }).notNull(),
  industry: varchar("industry", { length: 100 }),
  monitoringEnabled: boolean("monitoring_enabled").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Competitor = typeof competitors.$inferSelect;
export const insertCompetitorSchema = createInsertSchema(competitors).omit({ id: true });
export type InsertCompetitor = z.infer<typeof insertCompetitorSchema>;

// Competitive Analysis
export const competitiveAnalyses = pgTable("competitive_analyses", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  competitorId: integer("competitor_id").notNull(),
  analysisType: varchar("analysis_type", { length: 50 }),
  websiteScore: real("website_score"),
  competitorScore: real("competitor_score"),
  gapAnalysis: jsonb("gap_analysis"),
  opportunities: jsonb("opportunities"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type CompetitiveAnalysis = typeof competitiveAnalyses.$inferSelect;
export const insertCompetitiveAnalysisSchema = createInsertSchema(competitiveAnalyses).omit({ id: true });
export type InsertCompetitiveAnalysis = z.infer<typeof insertCompetitiveAnalysisSchema>;

// Schema Analysis
export const schemaAnalyses = pgTable("schema_analyses", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  pageUrl: varchar("page_url", { length: 500 }),
  schemaTypes: text("schema_types").array(),
  coveragePercentage: real("coverage_percentage"),
  validityScore: real("validity_score"),
  detectedSchemas: jsonb("detected_schemas"),
  recommendations: jsonb("recommendations"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type SchemaAnalysis = typeof schemaAnalyses.$inferSelect;
export const insertSchemaAnalysisSchema = createInsertSchema(schemaAnalyses).omit({ id: true });
export type InsertSchemaAnalysis = z.infer<typeof insertSchemaAnalysisSchema>;

// LLMs.txt Analysis
export const llmsAnalyses = pgTable("llms_analyses", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  llmsTxtPresent: boolean("llms_txt_present"),
  qualityScore: real("quality_score"),
  structureAnalysis: jsonb("structure_analysis"),
  optimizationSuggestions: jsonb("optimization_suggestions"),
  generatedContent: text("generated_content"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type LlmsAnalysis = typeof llmsAnalyses.$inferSelect;
export const insertLlmsAnalysisSchema = createInsertSchema(llmsAnalyses).omit({ id: true });
export type InsertLlmsAnalysis = z.infer<typeof insertLlmsAnalysisSchema>;

// Historical Metrics Snapshots
export const metricSnapshots = pgTable("metric_snapshots", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  metricType: varchar("metric_type", { length: 50 }),
  score: real("score"),
  metadata: jsonb("metadata"),
  snapshotDate: date("snapshot_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type MetricSnapshot = typeof metricSnapshots.$inferSelect;
export const insertMetricSnapshotSchema = createInsertSchema(metricSnapshots).omit({ id: true });
export type InsertMetricSnapshot = z.infer<typeof insertMetricSnapshotSchema>;

// AI Visibility Metrics
export const aiVisibilityMetrics = pgTable("ai_visibility_metrics", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  evaluationDate: timestamp("evaluation_date").defaultNow().notNull(),
  overallScore: integer("overall_score").notNull(), // 0-100
  
  // Quantitative metrics
  aiCitationTotal: integer("ai_citation_total").default(0).notNull(),
  citationAccuracyRate: numeric("citation_accuracy_rate", { precision: 5, scale: 2 }).default("0").notNull(),
  entityRecognitionRate: numeric("entity_recognition_rate", { precision: 5, scale: 2 }).default("0").notNull(),
  snippetAppearances: integer("snippet_appearances").default(0).notNull(),
  aiTrafficTotal: integer("ai_traffic_total").default(0).notNull(),
  contentFreshnessScore: integer("content_freshness_score").default(0).notNull(),
  
  // Qualitative metrics
  answerQualityScore: numeric("answer_quality_score", { precision: 5, scale: 2 }).default("0").notNull(),
  userSatisfactionScore: numeric("user_satisfaction_score", { precision: 5, scale: 2 }).default("0").notNull(),
  trustSafetyScore: numeric("trust_safety_score", { precision: 5, scale: 2 }).default("0").notNull(),
  readabilityScore: numeric("readability_score", { precision: 5, scale: 2 }).default("0").notNull(),
  humanEvaluationScore: numeric("human_evaluation_score", { precision: 5, scale: 2 }).default("0").notNull(),
  
  // Additional data
  platformBreakdown: jsonb("platform_breakdown"), // Citation breakdown by platform
  recommendations: jsonb("recommendations"), // Generated recommendations
  trends: jsonb("trends"), // Trend analysis data
  detailedMetrics: jsonb("detailed_metrics"), // Full metrics object
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type AIVisibilityMetric = typeof aiVisibilityMetrics.$inferSelect;
export const insertAIVisibilityMetricSchema = createInsertSchema(aiVisibilityMetrics).omit({ id: true });
export type InsertAIVisibilityMetric = z.infer<typeof insertAIVisibilityMetricSchema>;

// Citation Tracking
export const citationTracking = pgTable("citation_tracking", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  platform: varchar("platform", { length: 100 }).notNull(), // ChatGPT, Gemini, etc.
  query: text("query").notNull(),
  citationFound: boolean("citation_found").default(false).notNull(),
  citationAccurate: boolean("citation_accurate").default(false).notNull(),
  citationText: text("citation_text"),
  sourceUrl: text("source_url"),
  position: integer("position"), // Position in AI response
  confidence: numeric("confidence", { precision: 5, scale: 2 }), // AI confidence score
  responseId: varchar("response_id", { length: 255 }), // Platform-specific response ID
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type CitationTracking = typeof citationTracking.$inferSelect;
export const insertCitationTrackingSchema = createInsertSchema(citationTracking).omit({ id: true });
export type InsertCitationTracking = z.infer<typeof insertCitationTrackingSchema>;

// Human Evaluations
export const humanEvaluations = pgTable("human_evaluations", {
  id: serial("id").primaryKey(),
  websiteId: integer("website_id").notNull(),
  evaluatorId: integer("evaluator_id"), // Could link to users table
  evaluationType: varchar("evaluation_type", { length: 100 }).notNull(), // expert, crowdsourced, internal
  
  // Evaluation scores (0-100)
  accuracyScore: integer("accuracy_score").notNull(),
  clarityScore: integer("clarity_score").notNull(),
  completenessScore: integer("completeness_score").notNull(),
  coherenceScore: integer("coherence_score").notNull(),
  biasScore: integer("bias_score").notNull(), // Lower is better
  safetyScore: integer("safety_score").notNull(),
  
  // Feedback
  feedback: text("feedback"),
  recommendations: text("recommendations"),
  flaggedIssues: text("flagged_issues").array(),
  
  // Context
  aiPlatform: varchar("ai_platform", { length: 100 }), // Which AI system was evaluated
  query: text("query"), // Original query used
  aiResponse: text("ai_response"), // AI's response being evaluated
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type HumanEvaluation = typeof humanEvaluations.$inferSelect;
export const insertHumanEvaluationSchema = createInsertSchema(humanEvaluations).omit({ id: true });
export type InsertHumanEvaluation = z.infer<typeof insertHumanEvaluationSchema>;