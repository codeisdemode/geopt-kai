import { eq, and, desc, count } from "drizzle-orm";
import { db } from "./db";
import {
  users, type User, type InsertUser,
  organizations, type Organization, type InsertOrganization,
  websites, type Website, type InsertWebsite,
  pages, type Page, type InsertPage,
  metrics, type Metric, type InsertMetric,
  recommendations, type Recommendation, type InsertRecommendation,
  simulations, type Simulation, type InsertSimulation,
  promptTemplates, type PromptTemplate, type InsertPromptTemplate,
  promptExecutions, type PromptExecution, type InsertPromptExecution,
  promptFeedback, type PromptFeedback, type InsertPromptFeedback,
  promptExperiments, type PromptExperiment, type InsertPromptExperiment,
  experimentVariants, type ExperimentVariant, type InsertExperimentVariant,
  subscriptionPlans, type SubscriptionPlan, type InsertSubscriptionPlan
} from "@shared/schema";
import { IStorage } from "./storage";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool: db.getPgPool(), 
      createTableIfMissing: true 
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.name, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()));
    return user;
  }

  async getUserByStripeSubscription(stripeSubscriptionId: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.stripeSubscriptionId, stripeSubscriptionId));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  async updateUserSubscription(userId: number, subscriptionPlanId: number, status: string): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({
        subscriptionPlanId,
        subscriptionStatus: status,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async updateStripeCustomerId(userId: number, stripeCustomerId: string): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({
        stripeCustomerId,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async updateStripeInfo(userId: number, stripeData: { stripeCustomerId: string, stripeSubscriptionId: string }): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({
        stripeCustomerId: stripeData.stripeCustomerId,
        stripeSubscriptionId: stripeData.stripeSubscriptionId,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  // Subscription Plan methods
  async getSubscriptionPlan(id: number): Promise<SubscriptionPlan | undefined> {
    const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, id));
    return plan;
  }

  async listSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true));
  }

  async createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan> {
    const [newPlan] = await db.insert(subscriptionPlans).values(plan).returning();
    return newPlan;
  }

  // Organization methods
  async getOrganization(id: number): Promise<Organization | undefined> {
    const [org] = await db.select().from(organizations).where(eq(organizations.id, id));
    return org;
  }

  async listOrganizations(): Promise<Organization[]> {
    return await db.select().from(organizations);
  }

  async createOrganization(org: InsertOrganization): Promise<Organization> {
    const [newOrg] = await db.insert(organizations).values(org).returning();
    return newOrg;
  }

  // Website methods
  async getWebsite(id: number): Promise<Website | undefined> {
    const [website] = await db.select().from(websites).where(eq(websites.id, id));
    return website;
  }

  async listWebsites(organizationId?: number): Promise<Website[]> {
    if (organizationId) {
      return await db
        .select()
        .from(websites)
        .where(eq(websites.organizationId, organizationId));
    }
    return await db.select().from(websites);
  }

  async createWebsite(website: InsertWebsite): Promise<Website> {
    const [newWebsite] = await db.insert(websites).values(website).returning();
    return newWebsite;
  }

  async countWebsitePages(websiteId: number): Promise<number> {
    const result = await db
      .select({ count: count() })
      .from(pages)
      .where(eq(pages.websiteId, websiteId));
    return result[0].count;
  }

  // Page methods
  async getPage(id: number): Promise<Page | undefined> {
    const [page] = await db.select().from(pages).where(eq(pages.id, id));
    return page;
  }

  async getPageByUrl(websiteId: number, url: string): Promise<Page | undefined> {
    const [page] = await db
      .select()
      .from(pages)
      .where(
        and(
          eq(pages.websiteId, websiteId),
          eq(pages.url, url)
        )
      );
    return page;
  }

  async listPages(websiteId: number): Promise<Page[]> {
    return await db
      .select()
      .from(pages)
      .where(eq(pages.websiteId, websiteId));
  }

  async createPage(page: InsertPage): Promise<Page> {
    const [newPage] = await db.insert(pages).values(page).returning();
    return newPage;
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