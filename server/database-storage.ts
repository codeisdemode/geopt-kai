import { pool } from "./db-init";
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
  type SubscriptionPlan, type InsertSubscriptionPlan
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
      'SELECT * FROM users WHERE name ILIKE $1', 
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
        name, email, password_hash, role, subscription_plan_id, 
        subscription_status, created_at, updated_at
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW()) 
      RETURNING *`, 
      [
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
    let query = db
      .select()
      .from(metrics)
      .where(eq(metrics.websiteId, websiteId))
      .orderBy(desc(metrics.date));
    
    if (limit) {
      query = query.limit(limit);
    }
    
    return await query;
  }

  async createMetric(metric: InsertMetric): Promise<Metric> {
    const [newMetric] = await db.insert(metrics).values(metric).returning();
    return newMetric;
  }

  async getLatestMetrics(websiteId: number): Promise<Metric | undefined> {
    const [metric] = await db
      .select()
      .from(metrics)
      .where(eq(metrics.websiteId, websiteId))
      .orderBy(desc(metrics.date))
      .limit(1);
    return metric;
  }

  // Recommendation methods
  async listRecommendations(websiteId: number): Promise<Recommendation[]> {
    return await db
      .select()
      .from(recommendations)
      .where(eq(recommendations.websiteId, websiteId));
  }

  async createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation> {
    const [newRec] = await db.insert(recommendations).values(recommendation).returning();
    return newRec;
  }

  async updateRecommendationStatus(id: number, status: string): Promise<Recommendation | undefined> {
    const [updatedRec] = await db
      .update(recommendations)
      .set({
        status,
        updatedAt: new Date()
      })
      .where(eq(recommendations.id, id))
      .returning();
    return updatedRec;
  }

  // Simulation methods
  async getSimulation(id: number): Promise<Simulation | undefined> {
    const [simulation] = await db.select().from(simulations).where(eq(simulations.id, id));
    return simulation;
  }

  async listSimulations(websiteId: number): Promise<Simulation[]> {
    return await db
      .select()
      .from(simulations)
      .where(eq(simulations.websiteId, websiteId))
      .orderBy(desc(simulations.createdAt));
  }

  async createSimulation(simulation: InsertSimulation): Promise<Simulation> {
    const [newSim] = await db.insert(simulations).values(simulation).returning();
    return newSim;
  }

  // Prompt Template methods
  async getPromptTemplate(id: number): Promise<PromptTemplate | undefined> {
    const [template] = await db.select().from(promptTemplates).where(eq(promptTemplates.id, id));
    return template;
  }

  async getPromptTemplateByName(organizationId: number, name: string): Promise<PromptTemplate | undefined> {
    const [template] = await db
      .select()
      .from(promptTemplates)
      .where(
        and(
          eq(promptTemplates.organizationId, organizationId),
          eq(promptTemplates.name, name)
        )
      );
    return template;
  }

  async listPromptTemplates(organizationId: number): Promise<PromptTemplate[]> {
    return await db
      .select()
      .from(promptTemplates)
      .where(eq(promptTemplates.organizationId, organizationId));
  }

  async createPromptTemplate(template: InsertPromptTemplate): Promise<PromptTemplate> {
    const [newTemplate] = await db.insert(promptTemplates).values(template).returning();
    return newTemplate;
  }

  async updatePromptTemplate(id: number, updates: Partial<PromptTemplate>): Promise<PromptTemplate | undefined> {
    const [updatedTemplate] = await db
      .update(promptTemplates)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(promptTemplates.id, id))
      .returning();
    return updatedTemplate;
  }

  // Prompt Execution methods
  async getPromptExecution(id: number): Promise<PromptExecution | undefined> {
    const [execution] = await db.select().from(promptExecutions).where(eq(promptExecutions.id, id));
    return execution;
  }

  async listPromptExecutions(params: { 
    promptTemplateId?: number;
    userId?: number; 
    limit?: number;
    offset?: number;
  }): Promise<PromptExecution[]> {
    let query = db.select().from(promptExecutions);
    
    if (params.promptTemplateId) {
      query = query.where(eq(promptExecutions.promptTemplateId, params.promptTemplateId));
    }
    
    if (params.userId) {
      query = query.where(eq(promptExecutions.userId, params.userId));
    }
    
    query = query.orderBy(desc(promptExecutions.createdAt));
    
    if (params.limit) {
      query = query.limit(params.limit);
    }
    
    if (params.offset) {
      query = query.offset(params.offset);
    }
    
    return await query;
  }

  async createPromptExecution(execution: InsertPromptExecution): Promise<PromptExecution> {
    const [newExecution] = await db.insert(promptExecutions).values(execution).returning();
    return newExecution;
  }

  // Prompt Feedback methods
  async getPromptFeedback(id: number): Promise<PromptFeedback | undefined> {
    const [feedback] = await db.select().from(promptFeedback).where(eq(promptFeedback.id, id));
    return feedback;
  }

  async listPromptFeedback(promptExecutionId: number): Promise<PromptFeedback[]> {
    return await db
      .select()
      .from(promptFeedback)
      .where(eq(promptFeedback.promptExecutionId, promptExecutionId));
  }

  async createPromptFeedback(feedback: InsertPromptFeedback): Promise<PromptFeedback> {
    const [newFeedback] = await db.insert(promptFeedback).values(feedback).returning();
    return newFeedback;
  }

  // Prompt Experiment methods
  async getPromptExperiment(id: number): Promise<PromptExperiment | undefined> {
    const [experiment] = await db.select().from(promptExperiments).where(eq(promptExperiments.id, id));
    return experiment;
  }

  async listPromptExperiments(organizationId: number): Promise<PromptExperiment[]> {
    return await db
      .select()
      .from(promptExperiments)
      .where(eq(promptExperiments.organizationId, organizationId));
  }

  async createPromptExperiment(experiment: InsertPromptExperiment): Promise<PromptExperiment> {
    const [newExperiment] = await db.insert(promptExperiments).values(experiment).returning();
    return newExperiment;
  }

  async updatePromptExperimentStatus(id: number, status: string): Promise<PromptExperiment | undefined> {
    const [updatedExperiment] = await db
      .update(promptExperiments)
      .set({
        status,
        updatedAt: new Date()
      })
      .where(eq(promptExperiments.id, id))
      .returning();
    return updatedExperiment;
  }

  // Experiment Variant methods
  async getExperimentVariant(id: number): Promise<ExperimentVariant | undefined> {
    const [variant] = await db.select().from(experimentVariants).where(eq(experimentVariants.id, id));
    return variant;
  }

  async listExperimentVariants(experimentId: number): Promise<ExperimentVariant[]> {
    return await db
      .select()
      .from(experimentVariants)
      .where(eq(experimentVariants.experimentId, experimentId));
  }

  async createExperimentVariant(variant: InsertExperimentVariant): Promise<ExperimentVariant> {
    const [newVariant] = await db.insert(experimentVariants).values(variant).returning();
    return newVariant;
  }
}