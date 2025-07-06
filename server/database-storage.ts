import { pool } from "./db";
import {
  type User, type InsertUser,
  type Organization, type InsertOrganization,
  type Website, type InsertWebsite,
  type Page, type InsertPage,
  type Metric, type InsertMetric,
  type Recommendation, type InsertRecommendation,
  type Simulation, type InsertSimulation,
  type PromptTemplate, type InsertPromptTemplate,
  type PromptExecution, type InsertPromptExecution,
  type PromptFeedback, type InsertPromptFeedback,
  type PromptExperiment, type InsertPromptExperiment,
  type ExperimentVariant, type InsertExperimentVariant,
  type SubscriptionPlan, type InsertSubscriptionPlan,
  type AIVisibilityMetric, type InsertAIVisibilityMetric,
  type CitationTracking, type InsertCitationTracking,
  type HumanEvaluation, type InsertHumanEvaluation
} from "@shared/schema";
import { IStorage } from "./storage";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

export class DatabaseStorage implements IStorage {
  sessionStore: any; // Using any to avoid type errors

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await pool.query(
      'SELECT * FROM users WHERE username ILIKE $1', 
      [username]
    );
    return result.rows[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await pool.query(
      'SELECT * FROM users WHERE email ILIKE $1', 
      [email.toLowerCase()]
    );
    return result.rows[0];
  }

  async getUserByStripeSubscription(stripeSubscriptionId: string): Promise<User | undefined> {
    const result = await pool.query(
      'SELECT * FROM users WHERE stripe_subscription_id = $1', 
      [stripeSubscriptionId]
    );
    return result.rows[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await pool.query(
      `INSERT INTO users (
        username, password, name, email, password_hash, role, subscription_plan_id, 
        subscription_status, created_at, updated_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) 
      RETURNING *`, 
      [
        user.name, // Use name as username
        user.passwordHash, // Use passwordHash as password too
        user.name, 
        user.email, 
        user.passwordHash, 
        user.role || 'user',
        user.subscriptionPlanId || null,
        user.subscriptionStatus || 'inactive'
      ]
    );
    return result.rows[0];
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    // Construct the SET part of the query dynamically based on provided updates
    const fields: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;

    // Add each field that needs to be updated
    if (updates.name !== undefined) {
      fields.push(`name = $${paramCounter++}`);
      values.push(updates.name);
    }
    if (updates.email !== undefined) {
      fields.push(`email = $${paramCounter++}`);
      values.push(updates.email);
    }
    if (updates.passwordHash !== undefined) {
      fields.push(`password_hash = $${paramCounter++}`);
      values.push(updates.passwordHash);
    }
    if (updates.role !== undefined) {
      fields.push(`role = $${paramCounter++}`);
      values.push(updates.role);
    }
    if (updates.avatar !== undefined) {
      fields.push(`avatar = $${paramCounter++}`);
      values.push(updates.avatar);
    }
    if (updates.lastLoginAt !== undefined) {
      fields.push(`last_login_at = $${paramCounter++}`);
      values.push(updates.lastLoginAt);
    }
    
    // Always update the updatedAt timestamp
    fields.push(`updated_at = NOW()`);
    
    // If there are no fields to update, return early
    if (fields.length === 0) {
      const user = await this.getUser(id);
      return user;
    }

    // Add the ID as the last parameter
    values.push(id);

    const query = `
      UPDATE users 
      SET ${fields.join(', ')} 
      WHERE id = $${paramCounter} 
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  async updateUserSubscription(userId: number, subscriptionPlanId: number, status: string): Promise<User | undefined> {
    const result = await pool.query(
      `UPDATE users 
       SET subscription_plan_id = $1, 
           subscription_status = $2, 
           updated_at = NOW() 
       WHERE id = $3 
       RETURNING *`, 
      [subscriptionPlanId, status, userId]
    );
    return result.rows[0];
  }

  async updateStripeCustomerId(userId: number, stripeCustomerId: string): Promise<User | undefined> {
    const result = await pool.query(
      `UPDATE users 
       SET stripe_customer_id = $1, 
           updated_at = NOW() 
       WHERE id = $2 
       RETURNING *`, 
      [stripeCustomerId, userId]
    );
    return result.rows[0];
  }

  async updateStripeInfo(userId: number, stripeData: { stripeCustomerId: string, stripeSubscriptionId: string }): Promise<User | undefined> {
    const result = await pool.query(
      `UPDATE users 
       SET stripe_customer_id = $1, 
           stripe_subscription_id = $2, 
           updated_at = NOW() 
       WHERE id = $3 
       RETURNING *`, 
      [stripeData.stripeCustomerId, stripeData.stripeSubscriptionId, userId]
    );
    return result.rows[0];
  }

  // Subscription Plan methods
  async getSubscriptionPlan(id: number): Promise<SubscriptionPlan | undefined> {
    const result = await pool.query(
      'SELECT * FROM subscription_plans WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async listSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    const result = await pool.query(
      'SELECT * FROM subscription_plans WHERE is_active = true ORDER BY price'
    );
    return result.rows;
  }

  async createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan> {
    const result = await pool.query(
      `INSERT INTO subscription_plans (
        name, description, price, interval, features, monitors, 
        tracked_prompts, responses, refresh_frequency, ai_models, 
        ai_overviews, overview_responses, seats, stripe_price_id, 
        is_active, created_at, updated_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW()) 
      RETURNING *`,
      [
        plan.name,
        plan.description,
        plan.price,
        plan.interval,
        plan.features || [],
        plan.monitors,
        plan.trackedPrompts,
        plan.responses,
        plan.refreshFrequency,
        plan.aiModels,
        plan.aiOverviews || false,
        plan.overviewResponses || 0,
        plan.seats,
        plan.stripePriceId,
        plan.isActive || true
      ]
    );
    return result.rows[0];
  }

  // Organization methods
  async getOrganization(id: number): Promise<Organization | undefined> {
    const result = await pool.query(
      'SELECT * FROM organizations WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async listOrganizations(): Promise<Organization[]> {
    const result = await pool.query('SELECT * FROM organizations');
    return result.rows;
  }

  async createOrganization(org: InsertOrganization): Promise<Organization> {
    const result = await pool.query(
      `INSERT INTO organizations (name, created_at, updated_at) 
       VALUES ($1, NOW(), NOW()) 
       RETURNING *`,
      [org.name]
    );
    return result.rows[0];
  }

  // Website methods
  async getWebsite(id: number): Promise<Website | undefined> {
    const result = await pool.query(
      'SELECT * FROM websites WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async listWebsites(organizationId?: number): Promise<Website[]> {
    if (organizationId) {
      const result = await pool.query(
        'SELECT * FROM websites WHERE organization_id = $1',
        [organizationId]
      );
      return result.rows;
    }
    const result = await pool.query('SELECT * FROM websites');
    return result.rows;
  }

  async createWebsite(website: InsertWebsite): Promise<Website> {
    const result = await pool.query(
      `INSERT INTO websites (url, organization_id, created_at, updated_at) 
       VALUES ($1, $2, NOW(), NOW()) 
       RETURNING *`,
      [website.url, website.organizationId]
    );
    return result.rows[0];
  }

  async countWebsitePages(websiteId: number): Promise<number> {
    const result = await pool.query(
      'SELECT COUNT(*) as count FROM pages WHERE website_id = $1',
      [websiteId]
    );
    return parseInt(result.rows[0].count);
  }

  // Page methods
  async getPage(id: number): Promise<Page | undefined> {
    const result = await pool.query(
      'SELECT * FROM pages WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async getPageByUrl(websiteId: number, url: string): Promise<Page | undefined> {
    const result = await pool.query(
      'SELECT * FROM pages WHERE website_id = $1 AND url = $2',
      [websiteId, url]
    );
    return result.rows[0];
  }

  async listPages(websiteId: number): Promise<Page[]> {
    const result = await pool.query(
      'SELECT * FROM pages WHERE website_id = $1',
      [websiteId]
    );
    return result.rows;
  }

  async createPage(page: InsertPage): Promise<Page> {
    const result = await pool.query(
      `INSERT INTO pages (
        website_id, url, title, content, has_schema, 
        schema_types, eeat_score, created_at, updated_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW()) 
      RETURNING *`,
      [
        page.websiteId,
        page.url,
        page.title,
        page.content,
        page.hasSchema || false,
        page.schemaTypes || [],
        page.eeatScore || null
      ]
    );
    return result.rows[0];
  }

  // Metric methods
  async getWebsiteMetrics(websiteId: number, limit?: number): Promise<Metric[]> {
    let query = 'SELECT * FROM metrics WHERE website_id = $1 ORDER BY date DESC';
    const params = [websiteId];
    
    if (limit) {
      query += ' LIMIT $2';
      params.push(limit);
    }
    
    const result = await pool.query(query, params);
    return result.rows;
  }

  async createMetric(metric: InsertMetric): Promise<Metric> {
    const result = await pool.query(
      `INSERT INTO metrics (
        website_id, date, ai_visibility_score, mentions_count, 
        semantic_coverage, eeat_score, created_at, updated_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW()) 
      RETURNING *`,
      [
        metric.websiteId,
        metric.date,
        metric.aiVisibilityScore,
        metric.mentionsCount,
        metric.semanticCoverage,
        metric.eeatScore
      ]
    );
    return result.rows[0];
  }

  async getLatestMetrics(websiteId: number): Promise<Metric | undefined> {
    const result = await pool.query(
      'SELECT * FROM metrics WHERE website_id = $1 ORDER BY date DESC LIMIT 1',
      [websiteId]
    );
    return result.rows.length > 0 ? result.rows[0] : undefined;
  }

  // Recommendation methods
  async listRecommendations(websiteId: number): Promise<Recommendation[]> {
    const result = await pool.query(
      'SELECT * FROM recommendations WHERE website_id = $1',
      [websiteId]
    );
    return result.rows;
  }

  async createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation> {
    const result = await pool.query(
      `INSERT INTO recommendations (
        website_id, title, description, priority, type, status, created_at, updated_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW()) 
      RETURNING *`,
      [
        recommendation.websiteId,
        recommendation.title,
        recommendation.description,
        recommendation.priority,
        recommendation.type,
        recommendation.status || 'pending'
      ]
    );
    return result.rows[0];
  }

  async updateRecommendationStatus(id: number, status: string): Promise<Recommendation | undefined> {
    const result = await pool.query(
      `UPDATE recommendations 
       SET status = $1, updated_at = NOW() 
       WHERE id = $2 
       RETURNING *`,
      [status, id]
    );
    return result.rows[0];
  }

  // Simulation methods
  async getSimulation(id: number): Promise<Simulation | undefined> {
    const result = await pool.query(
      'SELECT * FROM simulations WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async listSimulations(websiteId: number): Promise<Simulation[]> {
    const result = await pool.query(
      'SELECT * FROM simulations WHERE website_id = $1 ORDER BY created_at DESC',
      [websiteId]
    );
    return result.rows;
  }

  async createSimulation(simulation: InsertSimulation): Promise<Simulation> {
    const result = await pool.query(
      `INSERT INTO simulations (
        website_id, query, platform, result, included, created_at
      ) 
      VALUES ($1, $2, $3, $4, $5, NOW()) 
      RETURNING *`,
      [
        simulation.websiteId,
        simulation.query,
        simulation.platform,
        simulation.result,
        simulation.included || false
      ]
    );
    return result.rows[0];
  }

  // Prompt Template methods
  async getPromptTemplate(id: number): Promise<PromptTemplate | undefined> {
    const result = await pool.query(
      'SELECT * FROM prompt_templates WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async getPromptTemplateByName(organizationId: number, name: string): Promise<PromptTemplate | undefined> {
    const result = await pool.query(
      'SELECT * FROM prompt_templates WHERE organization_id = $1 AND name = $2',
      [organizationId, name]
    );
    return result.rows[0];
  }

  async listPromptTemplates(organizationId: number): Promise<PromptTemplate[]> {
    const result = await pool.query(
      'SELECT * FROM prompt_templates WHERE organization_id = $1',
      [organizationId]
    );
    return result.rows;
  }

  async createPromptTemplate(template: InsertPromptTemplate): Promise<PromptTemplate> {
    const result = await pool.query(
      `INSERT INTO prompt_templates (
        organization_id, name, description, content, tags, 
        version, is_active, created_at, updated_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW()) 
      RETURNING *`,
      [
        template.organizationId,
        template.name,
        template.description,
        template.content,
        template.tags || [],
        template.version || 1,
        template.isActive || true
      ]
    );
    return result.rows[0];
  }

  async updatePromptTemplate(id: number, updates: Partial<PromptTemplate>): Promise<PromptTemplate | undefined> {
    // Construct the SET part of the query dynamically based on provided updates
    const fields: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;

    // Add each field that needs to be updated
    if (updates.name !== undefined) {
      fields.push(`name = $${paramCounter++}`);
      values.push(updates.name);
    }
    if (updates.description !== undefined) {
      fields.push(`description = $${paramCounter++}`);
      values.push(updates.description);
    }
    if (updates.content !== undefined) {
      fields.push(`content = $${paramCounter++}`);
      values.push(updates.content);
    }
    if (updates.tags !== undefined) {
      fields.push(`tags = $${paramCounter++}`);
      values.push(updates.tags);
    }
    if (updates.version !== undefined) {
      fields.push(`version = $${paramCounter++}`);
      values.push(updates.version);
    }
    if (updates.isActive !== undefined) {
      fields.push(`is_active = $${paramCounter++}`);
      values.push(updates.isActive);
    }
    
    // Always update the updatedAt timestamp
    fields.push(`updated_at = NOW()`);
    
    // If there are no fields to update, return early
    if (fields.length === 0) {
      const template = await this.getPromptTemplate(id);
      return template;
    }

    // Add the ID as the last parameter
    values.push(id);

    const query = `
      UPDATE prompt_templates 
      SET ${fields.join(', ')} 
      WHERE id = $${paramCounter} 
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Prompt Execution methods
  async getPromptExecution(id: number): Promise<PromptExecution | undefined> {
    const result = await pool.query(
      'SELECT * FROM prompt_executions WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async listPromptExecutions(params: { 
    promptTemplateId?: number;
    userId?: number; 
    limit?: number;
    offset?: number;
  }): Promise<PromptExecution[]> {
    // Start building the query and parameters
    let query = 'SELECT * FROM prompt_executions WHERE 1=1';
    const queryParams: any[] = [];
    let paramIndex = 1;
    
    // Add conditions as needed
    if (params.promptTemplateId) {
      query += ` AND prompt_template_id = $${paramIndex}`;
      queryParams.push(params.promptTemplateId);
      paramIndex++;
    }
    
    if (params.userId) {
      query += ` AND user_id = $${paramIndex}`;
      queryParams.push(params.userId);
      paramIndex++;
    }
    
    // Add ordering
    query += ' ORDER BY created_at DESC';
    
    // Add limit and offset if specified
    if (params.limit) {
      query += ` LIMIT $${paramIndex}`;
      queryParams.push(params.limit);
      paramIndex++;
    }
    
    if (params.offset) {
      query += ` OFFSET $${paramIndex}`;
      queryParams.push(params.offset);
      paramIndex++;
    }
    
    const result = await pool.query(query, queryParams);
    return result.rows;
  }

  async createPromptExecution(execution: InsertPromptExecution): Promise<PromptExecution> {
    const result = await pool.query(
      `INSERT INTO prompt_executions (
        prompt_template_id, user_id, input, output, 
        token_count, execution_time_ms, model, created_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) 
      RETURNING *`,
      [
        execution.promptTemplateId,
        execution.userId,
        execution.input,
        execution.output || null,
        execution.tokenCount || 0,
        execution.executionTimeMs || 0,
        execution.model
      ]
    );
    return result.rows[0];
  }

  // Prompt Feedback methods
  async getPromptFeedback(id: number): Promise<PromptFeedback | undefined> {
    const result = await pool.query(
      'SELECT * FROM prompt_feedback WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async listPromptFeedback(promptExecutionId: number): Promise<PromptFeedback[]> {
    const result = await pool.query(
      'SELECT * FROM prompt_feedback WHERE prompt_execution_id = $1',
      [promptExecutionId]
    );
    return result.rows;
  }

  async createPromptFeedback(feedback: InsertPromptFeedback): Promise<PromptFeedback> {
    const result = await pool.query(
      `INSERT INTO prompt_feedback (
        prompt_execution_id, user_id, rating, comment, created_at
      ) 
      VALUES ($1, $2, $3, $4, NOW()) 
      RETURNING *`,
      [
        feedback.promptExecutionId,
        feedback.userId,
        feedback.rating,
        feedback.comment
      ]
    );
    return result.rows[0];
  }

  // Prompt Experiment methods
  async getPromptExperiment(id: number): Promise<PromptExperiment | undefined> {
    const result = await pool.query(
      'SELECT * FROM prompt_experiments WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async listPromptExperiments(organizationId: number): Promise<PromptExperiment[]> {
    const result = await pool.query(
      'SELECT * FROM prompt_experiments WHERE organization_id = $1',
      [organizationId]
    );
    return result.rows;
  }

  async createPromptExperiment(experiment: InsertPromptExperiment): Promise<PromptExperiment> {
    const result = await pool.query(
      `INSERT INTO prompt_experiments (
        organization_id, name, description, 
        status, created_at, updated_at
      ) 
      VALUES ($1, $2, $3, $4, NOW(), NOW()) 
      RETURNING *`,
      [
        experiment.organizationId,
        experiment.name,
        experiment.description || null,
        experiment.status || 'draft'
      ]
    );
    return result.rows[0];
  }

  async updatePromptExperimentStatus(id: number, status: string): Promise<PromptExperiment | undefined> {
    const result = await pool.query(
      `UPDATE prompt_experiments 
       SET status = $1, updated_at = NOW() 
       WHERE id = $2 
       RETURNING *`,
      [status, id]
    );
    return result.rows[0];
  }

  // Experiment Variant methods
  async getExperimentVariant(id: number): Promise<ExperimentVariant | undefined> {
    const result = await pool.query(
      'SELECT * FROM experiment_variants WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async listExperimentVariants(experimentId: number): Promise<ExperimentVariant[]> {
    const result = await pool.query(
      'SELECT * FROM experiment_variants WHERE experiment_id = $1',
      [experimentId]
    );
    return result.rows;
  }

  async createExperimentVariant(variant: InsertExperimentVariant): Promise<ExperimentVariant> {
    const result = await pool.query(
      `INSERT INTO experiment_variants (
        experiment_id, name, prompt_template_id, traffic_percentage, 
        created_at
      ) 
      VALUES ($1, $2, $3, $4, NOW()) 
      RETURNING *`,
      [
        variant.experimentId,
        variant.name,
        variant.promptTemplateId,
        variant.trafficPercentage || 0
      ]
    );
    return result.rows[0];
  }

  // AI Visibility Metrics methods
  async getAIVisibilityMetric(id: number): Promise<AIVisibilityMetric | undefined> {
    const result = await pool.query(
      'SELECT * FROM ai_visibility_metrics WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async getLatestAIVisibilityMetric(websiteId: number): Promise<AIVisibilityMetric | undefined> {
    const result = await pool.query(
      'SELECT * FROM ai_visibility_metrics WHERE website_id = $1 ORDER BY evaluation_date DESC LIMIT 1',
      [websiteId]
    );
    return result.rows[0];
  }

  async listAIVisibilityMetrics(websiteId: number, limit?: number): Promise<AIVisibilityMetric[]> {
    const query = limit 
      ? 'SELECT * FROM ai_visibility_metrics WHERE website_id = $1 ORDER BY evaluation_date DESC LIMIT $2'
      : 'SELECT * FROM ai_visibility_metrics WHERE website_id = $1 ORDER BY evaluation_date DESC';
    
    const params = limit ? [websiteId, limit] : [websiteId];
    const result = await pool.query(query, params);
    return result.rows;
  }

  async createAIVisibilityMetric(metric: InsertAIVisibilityMetric): Promise<AIVisibilityMetric> {
    const result = await pool.query(
      `INSERT INTO ai_visibility_metrics (
        website_id, evaluation_date, overall_score,
        ai_citation_total, citation_accuracy_rate, entity_recognition_rate,
        snippet_appearances, ai_traffic_total, content_freshness_score,
        answer_quality_score, user_satisfaction_score, trust_safety_score,
        readability_score, human_evaluation_score,
        platform_breakdown, recommendations, trends, detailed_metrics,
        created_at, updated_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, NOW(), NOW()) 
      RETURNING *`,
      [
        metric.websiteId,
        metric.evaluationDate || new Date(),
        metric.overallScore,
        metric.aiCitationTotal || 0,
        metric.citationAccuracyRate || 0,
        metric.entityRecognitionRate || 0,
        metric.snippetAppearances || 0,
        metric.aiTrafficTotal || 0,
        metric.contentFreshnessScore || 0,
        metric.answerQualityScore || 0,
        metric.userSatisfactionScore || 0,
        metric.trustSafetyScore || 0,
        metric.readabilityScore || 0,
        metric.humanEvaluationScore || 0,
        metric.platformBreakdown ? JSON.stringify(metric.platformBreakdown) : null,
        metric.recommendations ? JSON.stringify(metric.recommendations) : null,
        metric.trends ? JSON.stringify(metric.trends) : null,
        metric.detailedMetrics ? JSON.stringify(metric.detailedMetrics) : null
      ]
    );
    return result.rows[0];
  }

  // Citation Tracking methods
  async getCitationTracking(id: number): Promise<CitationTracking | undefined> {
    const result = await pool.query(
      'SELECT * FROM citation_tracking WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async listCitationTracking(websiteId: number, platform?: string): Promise<CitationTracking[]> {
    let query = 'SELECT * FROM citation_tracking WHERE website_id = $1';
    const params: any[] = [websiteId];
    
    if (platform) {
      query += ' AND platform = $2';
      params.push(platform);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await pool.query(query, params);
    return result.rows;
  }

  async createCitationTracking(citation: InsertCitationTracking): Promise<CitationTracking> {
    const result = await pool.query(
      `INSERT INTO citation_tracking (
        website_id, platform, query, citation_found, citation_accurate,
        citation_text, source_url, position, confidence, response_id,
        created_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW()) 
      RETURNING *`,
      [
        citation.websiteId,
        citation.platform,
        citation.query,
        citation.citationFound || false,
        citation.citationAccurate || false,
        citation.citationText,
        citation.sourceUrl,
        citation.position,
        citation.confidence,
        citation.responseId
      ]
    );
    return result.rows[0];
  }

  // Human Evaluation methods
  async getHumanEvaluation(id: number): Promise<HumanEvaluation | undefined> {
    const result = await pool.query(
      'SELECT * FROM human_evaluations WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async listHumanEvaluations(websiteId: number, evaluationType?: string): Promise<HumanEvaluation[]> {
    let query = 'SELECT * FROM human_evaluations WHERE website_id = $1';
    const params: any[] = [websiteId];
    
    if (evaluationType) {
      query += ' AND evaluation_type = $2';
      params.push(evaluationType);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await pool.query(query, params);
    return result.rows;
  }

  async createHumanEvaluation(evaluation: InsertHumanEvaluation): Promise<HumanEvaluation> {
    const result = await pool.query(
      `INSERT INTO human_evaluations (
        website_id, evaluator_id, evaluation_type,
        accuracy_score, clarity_score, completeness_score, coherence_score,
        bias_score, safety_score, feedback, recommendations,
        flagged_issues, ai_platform, query, ai_response,
        created_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW()) 
      RETURNING *`,
      [
        evaluation.websiteId,
        evaluation.evaluatorId,
        evaluation.evaluationType,
        evaluation.accuracyScore,
        evaluation.clarityScore,
        evaluation.completenessScore,
        evaluation.coherenceScore,
        evaluation.biasScore,
        evaluation.safetyScore,
        evaluation.feedback,
        evaluation.recommendations,
        evaluation.flaggedIssues || [],
        evaluation.aiPlatform,
        evaluation.query,
        evaluation.aiResponse
      ]
    );
    return result.rows[0];
  }
}