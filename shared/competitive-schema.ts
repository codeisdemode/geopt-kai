import { pgTable, serial, text, integer, timestamp, jsonb, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Competitor tracking table
export const competitors = pgTable("competitors", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull(),
  name: text("name").notNull(),
  website: text("website").notNull(),
  industry: text("industry"),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Response tracking for each prompt execution
export const promptResponses = pgTable("prompt_responses", {
  id: serial("id").primaryKey(),
  promptExecutionId: integer("prompt_execution_id").notNull(),
  platform: text("platform").notNull(), // 'chatgpt', 'claude', 'perplexity', etc.
  fullResponse: text("full_response").notNull(),
  
  // Mention tracking
  userBusinessMentioned: boolean("user_business_mentioned").default(false),
  userBusinessPosition: integer("user_business_position"), // 1-10 ranking if mentioned
  userBusinessContext: text("user_business_context"), // How business was mentioned
  
  // Competitor tracking
  competitorMentions: jsonb("competitor_mentions").$type<{
    competitorId: number;
    name: string;
    position: number;
    context: string;
    sentiment: 'positive' | 'neutral' | 'negative';
  }[]>().default([]),
  
  // Response quality metrics
  responseQuality: decimal("response_quality", { precision: 5, scale: 2 }), // 0-100 score
  accuracy: decimal("accuracy", { precision: 5, scale: 2 }), // 0-100 score
  completeness: decimal("completeness", { precision: 5, scale: 2 }), // 0-100 score
  relevance: decimal("relevance", { precision: 5, scale: 2 }), // 0-100 score
  
  // Analysis metadata
  totalMentions: integer("total_mentions").default(0),
  analysisVersion: text("analysis_version").default("1.0"),
  processingTime: integer("processing_time"), // milliseconds
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Competitive analysis summaries
export const competitiveAnalysis = pgTable("competitive_analysis", {
  id: serial("id").primaryKey(),
  promptTemplateId: integer("prompt_template_id").notNull(),
  organizationId: integer("organization_id").notNull(),
  
  // Analysis period
  analysisDate: timestamp("analysis_date").defaultNow(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  
  // Overall metrics
  totalExecutions: integer("total_executions").default(0),
  userVisibilityRate: decimal("user_visibility_rate", { precision: 5, scale: 2 }), // % of responses mentioning user
  averagePosition: decimal("average_position", { precision: 5, scale: 2 }), // Average ranking when mentioned
  
  // Competitive landscape
  competitorPerformance: jsonb("competitor_performance").$type<{
    competitorId: number;
    name: string;
    mentionRate: number; // % of responses
    averagePosition: number;
    sentiment: number; // -100 to 100
    trendDirection: 'up' | 'down' | 'stable';
  }[]>().default([]),
  
  // Platform breakdown
  platformBreakdown: jsonb("platform_breakdown").$type<{
    platform: string;
    userMentionRate: number;
    userAveragePosition: number;
    topCompetitors: string[];
  }[]>().default([]),
  
  // Insights and recommendations
  insights: jsonb("insights").$type<{
    type: 'opportunity' | 'threat' | 'trend' | 'recommendation';
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    actionable: boolean;
  }[]>().default([]),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Response comparison tracking
export const responseComparisons = pgTable("response_comparisons", {
  id: serial("id").primaryKey(),
  promptTemplateId: integer("prompt_template_id").notNull(),
  organizationId: integer("organization_id").notNull(),
  
  // Comparison metadata
  comparisonDate: timestamp("comparison_date").defaultNow(),
  baselineDate: timestamp("baseline_date"), // Date of comparison baseline
  
  // Change tracking
  visibilityChange: decimal("visibility_change", { precision: 5, scale: 2 }), // % change
  positionChange: decimal("position_change", { precision: 5, scale: 2 }), // Position change
  competitorChanges: jsonb("competitor_changes").$type<{
    competitorId: number;
    name: string;
    visibilityChange: number;
    positionChange: number;
    significance: 'major' | 'moderate' | 'minor';
  }[]>().default([]),
  
  // Notable changes
  newMentions: jsonb("new_mentions").$type<string[]>().default([]),
  lostMentions: jsonb("lost_mentions").$type<string[]>().default([]),
  contentChanges: jsonb("content_changes").$type<{
    type: 'improved' | 'degraded' | 'different';
    description: string;
    platform: string;
  }[]>().default([]),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema exports
export const insertCompetitorSchema = createInsertSchema(competitors);
export type InsertCompetitor = z.infer<typeof insertCompetitorSchema>;
export type Competitor = typeof competitors.$inferSelect;

export const insertPromptResponseSchema = createInsertSchema(promptResponses);
export type InsertPromptResponse = z.infer<typeof insertPromptResponseSchema>;
export type PromptResponse = typeof promptResponses.$inferSelect;

export const insertCompetitiveAnalysisSchema = createInsertSchema(competitiveAnalysis);
export type InsertCompetitiveAnalysis = z.infer<typeof insertCompetitiveAnalysisSchema>;
export type CompetitiveAnalysis = typeof competitiveAnalysis.$inferSelect;

export const insertResponseComparisonSchema = createInsertSchema(responseComparisons);
export type InsertResponseComparison = z.infer<typeof insertResponseComparisonSchema>;
export type ResponseComparison = typeof responseComparisons.$inferSelect;