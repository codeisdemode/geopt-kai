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