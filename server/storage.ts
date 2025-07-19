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
  subscriptionPlans, type SubscriptionPlan, type InsertSubscriptionPlan,
  analysisResults, type AnalysisResult, type InsertAnalysisResult,
  competitors, type Competitor, type InsertCompetitor,
  competitiveAnalyses, type CompetitiveAnalysis, type InsertCompetitiveAnalysis,
  schemaAnalyses, type SchemaAnalysis, type InsertSchemaAnalysis,
  llmsAnalyses, type LlmsAnalysis, type InsertLlmsAnalysis,
  metricSnapshots, type MetricSnapshot, type InsertMetricSnapshot
} from "@shared/schema";

// Storage interface
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByStripeSubscription(stripeSubscriptionId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<User>): Promise<User | undefined>;
  updateUserSubscription(userId: number, subscriptionPlanId: number, status: string): Promise<User | undefined>;
  updateStripeCustomerId(userId: number, stripeCustomerId: string): Promise<User | undefined>;
  updateStripeInfo(userId: number, stripeData: { stripeCustomerId: string, stripeSubscriptionId: string }): Promise<User | undefined>;
  
  // Subscription Plan methods
  getSubscriptionPlan(id: number): Promise<SubscriptionPlan | undefined>; 
  listSubscriptionPlans(): Promise<SubscriptionPlan[]>;
  createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan>;

  // Organization methods
  getOrganization(id: number): Promise<Organization | undefined>;
  listOrganizations(): Promise<Organization[]>;
  createOrganization(org: InsertOrganization): Promise<Organization>;

  // Website methods
  getWebsite(id: number): Promise<Website | undefined>;
  listWebsites(organizationId?: number): Promise<Website[]>;
  createWebsite(website: InsertWebsite): Promise<Website>;
  countWebsitePages(websiteId: number): Promise<number>;

  // Page methods
  getPage(id: number): Promise<Page | undefined>;
  getPageByUrl(websiteId: number, url: string): Promise<Page | undefined>;
  listPages(websiteId: number): Promise<Page[]>;
  createPage(page: InsertPage): Promise<Page>;

  // Metric methods
  getWebsiteMetrics(websiteId: number, limit?: number): Promise<Metric[]>;
  createMetric(metric: InsertMetric): Promise<Metric>;
  getLatestMetrics(websiteId: number): Promise<Metric | undefined>;

  // Recommendation methods
  listRecommendations(websiteId: number): Promise<Recommendation[]>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
  updateRecommendationStatus(id: number, status: string): Promise<Recommendation | undefined>;

  // Simulation methods
  getSimulation(id: number): Promise<Simulation | undefined>;
  listSimulations(websiteId: number): Promise<Simulation[]>;
  createSimulation(simulation: InsertSimulation): Promise<Simulation>;
  
  // Prompt Template methods
  getPromptTemplate(id: number): Promise<PromptTemplate | undefined>;
  getPromptTemplateByName(organizationId: number, name: string): Promise<PromptTemplate | undefined>;
  listPromptTemplates(organizationId: number): Promise<PromptTemplate[]>;
  createPromptTemplate(template: InsertPromptTemplate): Promise<PromptTemplate>;
  updatePromptTemplate(id: number, template: Partial<PromptTemplate>): Promise<PromptTemplate | undefined>;
  
  // Prompt Execution methods
  getPromptExecution(id: number): Promise<PromptExecution | undefined>;
  listPromptExecutions(params: { 
    promptTemplateId?: number;
    userId?: number; 
    limit?: number;
    offset?: number;
  }): Promise<PromptExecution[]>;
  createPromptExecution(execution: InsertPromptExecution): Promise<PromptExecution>;
  
  // Prompt Feedback methods
  getPromptFeedback(id: number): Promise<PromptFeedback | undefined>;
  listPromptFeedback(promptExecutionId: number): Promise<PromptFeedback[]>;
  createPromptFeedback(feedback: InsertPromptFeedback): Promise<PromptFeedback>;
  
  // Prompt Experiment methods
  getPromptExperiment(id: number): Promise<PromptExperiment | undefined>;
  listPromptExperiments(organizationId: number): Promise<PromptExperiment[]>;
  createPromptExperiment(experiment: InsertPromptExperiment): Promise<PromptExperiment>;
  updatePromptExperimentStatus(id: number, status: string): Promise<PromptExperiment | undefined>;
  
  // Experiment Variant methods
  getExperimentVariant(id: number): Promise<ExperimentVariant | undefined>;
  listExperimentVariants(experimentId: number): Promise<ExperimentVariant[]>;
  createExperimentVariant(variant: InsertExperimentVariant): Promise<ExperimentVariant>;

  // Competitor methods
  getCompetitor(id: number): Promise<Competitor | undefined>;
  listCompetitors(organizationId: number): Promise<Competitor[]>;
  createCompetitor(competitor: InsertCompetitor): Promise<Competitor>;
  updateCompetitor(id: number, competitor: Partial<Competitor>): Promise<Competitor | undefined>;
  deleteCompetitor(id: number): Promise<boolean>;

  // Prompt Response methods
  getPromptResponse(id: number): Promise<PromptResponse | undefined>;
  listPromptResponses(promptExecutionId: number): Promise<PromptResponse[]>;
  createPromptResponse(response: InsertPromptResponse): Promise<PromptResponse>;
  
  // Analysis Results methods
  createAnalysisResult(result: InsertAnalysisResult): Promise<AnalysisResult>;
  getLatestAnalysis(websiteId: number, analysisType: string): Promise<AnalysisResult | undefined>;
  getAnalysisHistory(websiteId: number, analysisType: string, limit?: number): Promise<AnalysisResult[]>;
  
  // Schema Analysis methods
  createSchemaAnalysis(analysis: InsertSchemaAnalysis): Promise<SchemaAnalysis>;
  getLatestSchemaAnalysis(websiteId: number): Promise<SchemaAnalysis | undefined>;
  getSchemaHistory(websiteId: number): Promise<SchemaAnalysis[]>;
  
  // LLMs Analysis methods
  createLlmsAnalysis(analysis: InsertLlmsAnalysis): Promise<LlmsAnalysis>;
  getLatestLlmsAnalysis(websiteId: number): Promise<LlmsAnalysis | undefined>;
  getLlmsHistory(websiteId: number): Promise<LlmsAnalysis[]>;
  
  // Historical Metrics methods
  createMetricSnapshot(snapshot: InsertMetricSnapshot): Promise<MetricSnapshot>;
  getMetricTrends(websiteId: number, metricType: string, days: number): Promise<MetricSnapshot[]>;
  
  // Competitive Analysis methods
  getCompetitiveAnalysis(id: number): Promise<CompetitiveAnalysis | undefined>;
  listCompetitiveAnalysis(organizationId: number): Promise<CompetitiveAnalysis[]>;
  createCompetitiveAnalysis(analysis: InsertCompetitiveAnalysis): Promise<CompetitiveAnalysis>;
}

// In-memory implementation
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private organizations: Map<number, Organization>;
  private websites: Map<number, Website>;
  private pages: Map<number, Page>;
  private metrics: Map<number, Metric>;
  private recommendations: Map<number, Recommendation>;
  private simulations: Map<number, Simulation>;
  private promptTemplates: Map<number, PromptTemplate>;
  private promptExecutions: Map<number, PromptExecution>;
  private promptFeedback: Map<number, PromptFeedback>;
  private promptExperiments: Map<number, PromptExperiment>;
  private experimentVariants: Map<number, ExperimentVariant>;
  private subscriptionPlans: Map<number, SubscriptionPlan>;
  private competitors: Map<number, Competitor>;
  private promptResponses: Map<number, PromptResponse>;
  private competitiveAnalysis: Map<number, CompetitiveAnalysis>;
  private analysisResults: Map<number, AnalysisResult>;
  private schemaAnalyses: Map<number, SchemaAnalysis>;
  private llmsAnalyses: Map<number, LlmsAnalysis>;
  private metricSnapshots: Map<number, MetricSnapshot>;

  private userIdCounter: number;
  private orgIdCounter: number;
  private websiteIdCounter: number;
  private pageIdCounter: number;
  private metricIdCounter: number;
  private recIdCounter: number;
  private simIdCounter: number;
  private promptTemplateIdCounter: number;
  private promptExecutionIdCounter: number;
  private promptFeedbackIdCounter: number;
  private promptExperimentIdCounter: number;
  private experimentVariantIdCounter: number;
  private competitorIdCounter: number;
  private promptResponseIdCounter: number;
  private competitiveAnalysisIdCounter: number;
  private subscriptionPlanIdCounter: number;
  private analysisResultIdCounter: number;
  private schemaAnalysisIdCounter: number;
  private llmsAnalysisIdCounter: number;
  private metricSnapshotIdCounter: number;

  constructor() {
    this.users = new Map();
    this.organizations = new Map();
    this.websites = new Map();
    this.pages = new Map();
    this.metrics = new Map();
    this.recommendations = new Map();
    this.simulations = new Map();
    this.promptTemplates = new Map();
    this.promptExecutions = new Map();
    this.promptFeedback = new Map();
    this.promptExperiments = new Map();
    this.experimentVariants = new Map();
    this.subscriptionPlans = new Map();
    this.competitors = new Map();
    this.promptResponses = new Map();
    this.competitiveAnalysis = new Map();
    this.analysisResults = new Map();
    this.schemaAnalyses = new Map();
    this.llmsAnalyses = new Map();
    this.metricSnapshots = new Map();

    this.userIdCounter = 1;
    this.orgIdCounter = 1;
    this.websiteIdCounter = 1;
    this.pageIdCounter = 1;
    this.metricIdCounter = 1;
    this.recIdCounter = 1;
    this.simIdCounter = 1;
    this.promptTemplateIdCounter = 1;
    this.promptExecutionIdCounter = 1;
    this.promptFeedbackIdCounter = 1;
    this.promptExperimentIdCounter = 1;
    this.experimentVariantIdCounter = 1;
    this.competitorIdCounter = 1;
    this.promptResponseIdCounter = 1;
    this.competitiveAnalysisIdCounter = 1;
    this.subscriptionPlanIdCounter = 1;
    this.analysisResultIdCounter = 1;
    this.schemaAnalysisIdCounter = 1;
    this.llmsAnalysisIdCounter = 1;
    this.metricSnapshotIdCounter = 1;

    // Add default organization
    this.createOrganization({ name: "Default Organization" });
    
    // Create subscription plans - need to do this separately to avoid issues in the constructor
    this.initializeSubscriptionPlans();
    
    // Add a test user for login (the password is "password123")
    this.createUser({
      name: "testuser",
      email: "test@example.com",
      passwordHash: "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8.e5e9fa1ba31ecd1ae84f75caaa474f3a663f05f4", // SHA-256 hash of "password123" with salt
      role: "user",
      subscriptionPlanId: null,
      subscriptionStatus: "inactive"
    });
  }
  
  private initializeSubscriptionPlans(): void {
    // Define the default plans
    const defaultPlans = [
      {
        name: "Solo",
        description: "Get started with basic monitoring and analytics",
        price: "8900",  // In cents ($89.00)
        interval: "month",
        features: [
          "2 monitors",
          "50 tracked prompts",
          "500 responses",
          "Monthly refresh",
          "15 AI models",
          "1 seat"
        ],
        monitors: 2,
        trackedPrompts: 50,
        responses: 500,
        refreshFrequency: "monthly",
        aiModels: 15,
        aiOverviews: false,
        overviewResponses: 0,
        seats: 1,
        isActive: true,
        stripePriceId: "price_solo"  // This will be replaced with a real Stripe price ID
      },
      {
        name: "Startup",
        description: "Get started with basic monitoring and analytics",
        price: "19900",  // In cents ($199.00)
        interval: "month",
        features: [
          "5 monitors",
          "150 tracked prompts",
          "1,500 responses",
          "Weekly refresh",
          "20 AI models",
          "Google AI overviews",
          "350 AI overview responses",
          "2 seats"
        ],
        monitors: 5,
        trackedPrompts: 150,
        responses: 1500,
        refreshFrequency: "weekly",
        aiModels: 20,
        aiOverviews: true,
        overviewResponses: 350,
        seats: 2,
        isActive: true,
        stripePriceId: "price_startup"  // This will be replaced with a real Stripe price ID
      },
      {
        name: "Business",
        description: "Advanced features for growing businesses",
        price: "49900",  // In cents ($499.00)
        interval: "month",
        features: [
          "15 monitors",
          "350 tracked prompts",
          "4,500 responses",
          "Weekly refresh",
          "Every AI model",
          "Google AI overviews",
          "750 AI overview responses",
          "5 seats"
        ],
        monitors: 15,
        trackedPrompts: 350,
        responses: 4500,
        refreshFrequency: "weekly",
        aiModels: 100,
        aiOverviews: true,
        overviewResponses: 750,
        seats: 5,
        isActive: true,
        stripePriceId: "price_business"  // This will be replaced with a real Stripe price ID
      }
    ];
    
    // Create each plan manually
    for (const plan of defaultPlans) {
      const id = this.subscriptionPlanIdCounter++;
      const now = new Date();
      
      const newPlan: SubscriptionPlan = {
        ...plan,
        id,
        createdAt: now,
        updatedAt: now
      };
      
      this.subscriptionPlans.set(id, newPlan);
    }
  }
  
  // Subscription Plan methods
  async getSubscriptionPlan(id: number): Promise<SubscriptionPlan | undefined> {
    return this.subscriptionPlans.get(id);
  }
  
  async listSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return Array.from(this.subscriptionPlans.values())
      .filter(plan => plan.isActive)
      .sort((a, b) => Number(a.price) - Number(b.price));
  }
  
  async createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan> {
    const id = this.subscriptionPlanIdCounter++;
    const now = new Date();
    const newPlan: SubscriptionPlan = {
      ...plan,
      id,
      features: plan.features || [],
      monitors: plan.monitors ?? 0,
      trackedPrompts: plan.trackedPrompts ?? 0,
      responses: plan.responses ?? 0,
      refreshFrequency: plan.refreshFrequency ?? "monthly",
      aiModels: plan.aiModels ?? 0,
      aiOverviews: plan.aiOverviews ?? false,
      overviewResponses: plan.overviewResponses ?? 0,
      seats: plan.seats ?? 1,
      isActive: plan.isActive ?? true,
      stripePriceId: plan.stripePriceId || null,
      createdAt: now,
      updatedAt: now
    };
    this.subscriptionPlans.set(id, newPlan);
    return newPlan;
  }



  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.name.toLowerCase() === username.toLowerCase()
    );
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );
  }
  
  async getUserByStripeSubscription(stripeSubscriptionId: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.stripeSubscriptionId === stripeSubscriptionId
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const now = new Date();
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || "user",
      avatar: insertUser.avatar || null,
      subscriptionPlanId: insertUser.subscriptionPlanId || null,
      subscriptionStatus: insertUser.subscriptionStatus || "inactive",
      stripeCustomerId: insertUser.stripeCustomerId || null,
      stripeSubscriptionId: insertUser.stripeSubscriptionId || null,
      trialEndsAt: insertUser.trialEndsAt || null,
      usageData: insertUser.usageData || null,
      lastLoginAt: insertUser.lastLoginAt || null,
      createdAt: now,
      updatedAt: now
    };
    this.users.set(id, user);
    return user;
  }
  
  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser: User = {
      ...user,
      ...updates,
      updatedAt: new Date()
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  async updateUserSubscription(userId: number, subscriptionPlanId: number, status: string): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;
    
    const updatedUser: User = {
      ...user,
      subscriptionPlanId,
      subscriptionStatus: status,
      updatedAt: new Date()
    };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async updateStripeCustomerId(userId: number, stripeCustomerId: string): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;
    
    const updatedUser: User = {
      ...user,
      stripeCustomerId,
      updatedAt: new Date()
    };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async updateStripeInfo(userId: number, stripeData: { stripeCustomerId: string, stripeSubscriptionId: string }): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;
    
    const updatedUser: User = {
      ...user,
      stripeCustomerId: stripeData.stripeCustomerId,
      stripeSubscriptionId: stripeData.stripeSubscriptionId,
      updatedAt: new Date()
    };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  // Organization methods
  async getOrganization(id: number): Promise<Organization | undefined> {
    return this.organizations.get(id);
  }

  async listOrganizations(): Promise<Organization[]> {
    return Array.from(this.organizations.values());
  }

  async createOrganization(org: InsertOrganization): Promise<Organization> {
    const id = this.orgIdCounter++;
    const now = new Date();
    const organization: Organization = {
      ...org,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.organizations.set(id, organization);
    return organization;
  }

  // Website methods
  async getWebsite(id: number): Promise<Website | undefined> {
    return this.websites.get(id);
  }

  async listWebsites(organizationId?: number): Promise<Website[]> {
    const websites = Array.from(this.websites.values());
    if (organizationId !== undefined) {
      return websites.filter(website => website.organizationId === organizationId);
    }
    return websites;
  }

  async createWebsite(website: InsertWebsite): Promise<Website> {
    const id = this.websiteIdCounter++;
    const now = new Date();
    const newWebsite: Website = {
      ...website,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.websites.set(id, newWebsite);
    return newWebsite;
  }

  async countWebsitePages(websiteId: number): Promise<number> {
    return Array.from(this.pages.values()).filter(
      page => page.websiteId === websiteId
    ).length;
  }

  // Page methods
  async getPage(id: number): Promise<Page | undefined> {
    return this.pages.get(id);
  }

  async getPageByUrl(websiteId: number, url: string): Promise<Page | undefined> {
    return Array.from(this.pages.values()).find(
      page => page.websiteId === websiteId && page.url === url
    );
  }

  async listPages(websiteId: number): Promise<Page[]> {
    return Array.from(this.pages.values()).filter(
      page => page.websiteId === websiteId
    );
  }

  async createPage(page: InsertPage): Promise<Page> {
    const id = this.pageIdCounter++;
    const now = new Date();
    const newPage: Page = {
      ...page,
      id,
      hasSchema: page.hasSchema ?? false,
      schemaTypes: page.schemaTypes ?? null,
      eeatScore: page.eeatScore ?? null,
      createdAt: now,
      updatedAt: now
    };
    this.pages.set(id, newPage);
    return newPage;
  }

  // Metric methods
  async getWebsiteMetrics(websiteId: number, limit?: number): Promise<Metric[]> {
    const websiteMetrics = Array.from(this.metrics.values())
      .filter(metric => metric.websiteId === websiteId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return limit ? websiteMetrics.slice(0, limit) : websiteMetrics;
  }

  async createMetric(metric: InsertMetric): Promise<Metric> {
    const id = this.metricIdCounter++;
    const now = new Date();
    const newMetric: Metric = {
      ...metric,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.metrics.set(id, newMetric);
    return newMetric;
  }

  async getLatestMetrics(websiteId: number): Promise<Metric | undefined> {
    const metrics = await this.getWebsiteMetrics(websiteId, 1);
    return metrics.length > 0 ? metrics[0] : undefined;
  }

  // Recommendation methods
  async listRecommendations(websiteId: number): Promise<Recommendation[]> {
    return Array.from(this.recommendations.values())
      .filter(rec => rec.websiteId === websiteId)
      .sort((a, b) => {
        // Sort by priority (high, medium, low)
        const priorityOrder = { "high": 0, "medium": 1, "low": 2 };
        const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 3;
        const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 3;
        return aPriority - bPriority;
      });
  }

  async createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation> {
    const id = this.recIdCounter++;
    const now = new Date();
    const newRec: Recommendation = {
      ...recommendation,
      id,
      status: recommendation.status ?? "pending",
      createdAt: now,
      updatedAt: now
    };
    this.recommendations.set(id, newRec);
    return newRec;
  }

  async updateRecommendationStatus(id: number, status: string): Promise<Recommendation | undefined> {
    const rec = this.recommendations.get(id);
    if (!rec) return undefined;
    
    const updatedRec: Recommendation = {
      ...rec,
      status,
      updatedAt: new Date()
    };
    this.recommendations.set(id, updatedRec);
    return updatedRec;
  }

  // Simulation methods
  async getSimulation(id: number): Promise<Simulation | undefined> {
    return this.simulations.get(id);
  }

  async listSimulations(websiteId: number): Promise<Simulation[]> {
    return Array.from(this.simulations.values())
      .filter(sim => sim.websiteId === websiteId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createSimulation(simulation: InsertSimulation): Promise<Simulation> {
    const id = this.simIdCounter++;
    const now = new Date();
    const newSim: Simulation = {
      ...simulation,
      id,
      included: simulation.included ?? false,
      createdAt: now
    };
    this.simulations.set(id, newSim);
    return newSim;
  }

  // Prompt Template methods
  async getPromptTemplate(id: number): Promise<PromptTemplate | undefined> {
    return this.promptTemplates.get(id);
  }

  async getPromptTemplateByName(organizationId: number, name: string): Promise<PromptTemplate | undefined> {
    return Array.from(this.promptTemplates.values()).find(
      template => template.organizationId === organizationId && template.name === name
    );
  }

  async listPromptTemplates(organizationId: number): Promise<PromptTemplate[]> {
    return Array.from(this.promptTemplates.values())
      .filter(template => template.organizationId === organizationId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async createPromptTemplate(template: InsertPromptTemplate): Promise<PromptTemplate> {
    const id = this.promptTemplateIdCounter++;
    const now = new Date();
    const newTemplate: PromptTemplate = {
      ...template,
      id,
      description: template.description ?? null,
      tags: template.tags ?? null,
      version: template.version ?? 1,
      isActive: template.isActive ?? true,
      createdAt: now,
      updatedAt: now
    };
    this.promptTemplates.set(id, newTemplate);
    return newTemplate;
  }

  async updatePromptTemplate(id: number, updates: Partial<PromptTemplate>): Promise<PromptTemplate | undefined> {
    const template = this.promptTemplates.get(id);
    if (!template) return undefined;
    
    const updatedTemplate: PromptTemplate = {
      ...template,
      ...updates,
      updatedAt: new Date()
    };
    this.promptTemplates.set(id, updatedTemplate);
    return updatedTemplate;
  }

  // Prompt Execution methods
  async getPromptExecution(id: number): Promise<PromptExecution | undefined> {
    return this.promptExecutions.get(id);
  }

  async listPromptExecutions(params: { 
    promptTemplateId?: number;
    userId?: number; 
    limit?: number;
    offset?: number;
  }): Promise<PromptExecution[]> {
    let executions = Array.from(this.promptExecutions.values());
    
    if (params.promptTemplateId !== undefined) {
      executions = executions.filter(exec => exec.promptTemplateId === params.promptTemplateId);
    }
    
    if (params.userId !== undefined) {
      executions = executions.filter(exec => exec.userId === params.userId);
    }
    
    // Sort by most recent first
    executions = executions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    // Apply pagination
    if (params.offset !== undefined || params.limit !== undefined) {
      const offset = params.offset || 0;
      const limit = params.limit || executions.length;
      executions = executions.slice(offset, offset + limit);
    }
    
    return executions;
  }

  async createPromptExecution(execution: InsertPromptExecution): Promise<PromptExecution> {
    const id = this.promptExecutionIdCounter++;
    const now = new Date();
    const newExecution: PromptExecution = {
      ...execution,
      id,
      createdAt: now,
      output: execution.output ?? null,
      tokenCount: execution.tokenCount ?? null,
      executionTimeMs: execution.executionTimeMs ?? null,
      cost: execution.cost ?? null,
      success: execution.success ?? true,
      errorMessage: execution.errorMessage ?? null
    };
    this.promptExecutions.set(id, newExecution);
    return newExecution;
  }

  // Prompt Feedback methods
  async getPromptFeedback(id: number): Promise<PromptFeedback | undefined> {
    return this.promptFeedback.get(id);
  }

  async listPromptFeedback(promptExecutionId: number): Promise<PromptFeedback[]> {
    return Array.from(this.promptFeedback.values())
      .filter(feedback => feedback.promptExecutionId === promptExecutionId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createPromptFeedback(feedback: InsertPromptFeedback): Promise<PromptFeedback> {
    const id = this.promptFeedbackIdCounter++;
    const now = new Date();
    const newFeedback: PromptFeedback = {
      ...feedback,
      id,
      createdAt: now,
      tags: feedback.tags ?? null,
      rating: feedback.rating ?? null,
      comment: feedback.comment ?? null
    };
    this.promptFeedback.set(id, newFeedback);
    return newFeedback;
  }

  // Prompt Experiment methods
  async getPromptExperiment(id: number): Promise<PromptExperiment | undefined> {
    return this.promptExperiments.get(id);
  }

  async listPromptExperiments(organizationId: number): Promise<PromptExperiment[]> {
    return Array.from(this.promptExperiments.values())
      .filter(experiment => experiment.organizationId === organizationId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createPromptExperiment(experiment: InsertPromptExperiment): Promise<PromptExperiment> {
    const id = this.promptExperimentIdCounter++;
    const now = new Date();
    const newExperiment: PromptExperiment = {
      ...experiment,
      id,
      createdAt: now,
      updatedAt: now,
      status: experiment.status ?? "active",
      description: experiment.description ?? null,
      startDate: experiment.startDate ?? now,
      endDate: experiment.endDate ?? null
    };
    this.promptExperiments.set(id, newExperiment);
    return newExperiment;
  }

  async updatePromptExperimentStatus(id: number, status: string): Promise<PromptExperiment | undefined> {
    const experiment = this.promptExperiments.get(id);
    if (!experiment) return undefined;
    
    const updatedExperiment: PromptExperiment = {
      ...experiment,
      status,
      updatedAt: new Date()
    };
    this.promptExperiments.set(id, updatedExperiment);
    return updatedExperiment;
  }

  // Experiment Variant methods
  async getExperimentVariant(id: number): Promise<ExperimentVariant | undefined> {
    return this.experimentVariants.get(id);
  }

  async listExperimentVariants(experimentId: number): Promise<ExperimentVariant[]> {
    return Array.from(this.experimentVariants.values())
      .filter(variant => variant.experimentId === experimentId);
  }

  async createExperimentVariant(variant: InsertExperimentVariant): Promise<ExperimentVariant> {
    const id = this.experimentVariantIdCounter++;
    const now = new Date();
    const newVariant: ExperimentVariant = {
      ...variant,
      id,
      createdAt: now,
      trafficPercentage: variant.trafficPercentage ?? 50
    };
    this.experimentVariants.set(id, newVariant);
    return newVariant;
  }

  // Competitor methods
  async getCompetitor(id: number): Promise<Competitor | undefined> {
    return this.competitors.get(id);
  }

  async listCompetitors(organizationId: number): Promise<Competitor[]> {
    return Array.from(this.competitors.values()).filter(c => c.organizationId === organizationId);
  }

  async createCompetitor(competitor: InsertCompetitor): Promise<Competitor> {
    const id = this.competitorIdCounter++;
    const now = new Date();
    const newCompetitor = {
      id,
      ...competitor,
      createdAt: now,
      updatedAt: now,
      isActive: competitor.isActive ?? true
    };
    this.competitors.set(id, newCompetitor);
    return newCompetitor;
  }

  async updateCompetitor(id: number, competitor: Partial<Competitor>): Promise<Competitor | undefined> {
    const existing = this.competitors.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...competitor, updatedAt: new Date() };
    this.competitors.set(id, updated);
    return updated;
  }

  async deleteCompetitor(id: number): Promise<boolean> {
    return this.competitors.delete(id);
  }

  // Prompt Response methods
  async getPromptResponse(id: number): Promise<PromptResponse | undefined> {
    return this.promptResponses.get(id);
  }

  async listPromptResponses(promptExecutionId: number): Promise<PromptResponse[]> {
    return Array.from(this.promptResponses.values()).filter(r => r.promptExecutionId === promptExecutionId);
  }

  async createPromptResponse(response: InsertPromptResponse): Promise<PromptResponse> {
    const id = this.promptResponseIdCounter++;
    const now = new Date();
    const newResponse = {
      id,
      ...response,
      createdAt: now
    };
    this.promptResponses.set(id, newResponse);
    return newResponse;
  }

  // Competitive Analysis methods
  async getCompetitiveAnalysis(id: number): Promise<CompetitiveAnalysis | undefined> {
    return this.competitiveAnalysis.get(id);
  }

  async listCompetitiveAnalysis(organizationId: number): Promise<CompetitiveAnalysis[]> {
    return Array.from(this.competitiveAnalysis.values()).filter(a => a.organizationId === organizationId);
  }

  async getCompetitiveAnalysisByTemplate(promptTemplateId: number): Promise<CompetitiveAnalysis[]> {
    return Array.from(this.competitiveAnalysis.values()).filter(a => a.promptTemplateId === promptTemplateId);
  }

  async createCompetitiveAnalysis(analysis: InsertCompetitiveAnalysis): Promise<CompetitiveAnalysis> {
    const id = this.competitiveAnalysisIdCounter++;
    const now = new Date().toISOString();
    const newAnalysis = {
      id,
      ...analysis,
      createdAt: now
    };
    this.competitiveAnalysis.set(id, newAnalysis);
    return newAnalysis;
  }

  // Analysis Results methods
  async createAnalysisResult(result: InsertAnalysisResult): Promise<AnalysisResult> {
    const now = new Date().toISOString();
    const analysisResult: AnalysisResult = {
      id: this.analysisResultIdCounter++,
      websiteId: result.websiteId,
      analysisType: result.analysisType,
      overallScore: result.overallScore,
      componentScores: result.componentScores,
      recommendations: result.recommendations || null,
      rawAnalysisData: result.rawAnalysisData || null,
      createdAt: now,
      updatedAt: now,
    };
    this.analysisResults.set(analysisResult.id, analysisResult);
    return analysisResult;
  }

  async getLatestAnalysis(websiteId: number, analysisType: string): Promise<AnalysisResult | undefined> {
    const results = Array.from(this.analysisResults.values())
      .filter(result => result.websiteId === websiteId && result.analysisType === analysisType)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return results[0];
  }

  async getAnalysisHistory(websiteId: number, analysisType: string, limit = 10): Promise<AnalysisResult[]> {
    return Array.from(this.analysisResults.values())
      .filter(result => result.websiteId === websiteId && result.analysisType === analysisType)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  }

  // Schema Analysis methods
  async createSchemaAnalysis(analysis: InsertSchemaAnalysis): Promise<SchemaAnalysis> {
    const now = new Date().toISOString();
    const schemaAnalysis: SchemaAnalysis = {
      id: this.schemaAnalysisIdCounter++,
      websiteId: analysis.websiteId,
      pageUrl: analysis.pageUrl || null,
      schemaTypes: analysis.schemaTypes || null,
      coveragePercentage: analysis.coveragePercentage || null,
      validityScore: analysis.validityScore || null,
      detectedSchemas: analysis.detectedSchemas || null,
      recommendations: analysis.recommendations || null,
      createdAt: now,
    };
    this.schemaAnalyses.set(schemaAnalysis.id, schemaAnalysis);
    return schemaAnalysis;
  }

  async getLatestSchemaAnalysis(websiteId: number): Promise<SchemaAnalysis | undefined> {
    const results = Array.from(this.schemaAnalyses.values())
      .filter(analysis => analysis.websiteId === websiteId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return results[0];
  }

  async getSchemaHistory(websiteId: number): Promise<SchemaAnalysis[]> {
    return Array.from(this.schemaAnalyses.values())
      .filter(analysis => analysis.websiteId === websiteId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // LLMs Analysis methods
  async createLlmsAnalysis(analysis: InsertLlmsAnalysis): Promise<LlmsAnalysis> {
    const now = new Date().toISOString();
    const llmsAnalysis: LlmsAnalysis = {
      id: this.llmsAnalysisIdCounter++,
      websiteId: analysis.websiteId,
      llmsTxtPresent: analysis.llmsTxtPresent || null,
      qualityScore: analysis.qualityScore || null,
      structureAnalysis: analysis.structureAnalysis || null,
      optimizationSuggestions: analysis.optimizationSuggestions || null,
      generatedContent: analysis.generatedContent || null,
      createdAt: now,
    };
    this.llmsAnalyses.set(llmsAnalysis.id, llmsAnalysis);
    return llmsAnalysis;
  }

  async getLatestLlmsAnalysis(websiteId: number): Promise<LlmsAnalysis | undefined> {
    const results = Array.from(this.llmsAnalyses.values())
      .filter(analysis => analysis.websiteId === websiteId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return results[0];
  }

  async getLlmsHistory(websiteId: number): Promise<LlmsAnalysis[]> {
    return Array.from(this.llmsAnalyses.values())
      .filter(analysis => analysis.websiteId === websiteId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Historical Metrics methods
  async createMetricSnapshot(snapshot: InsertMetricSnapshot): Promise<MetricSnapshot> {
    const now = new Date().toISOString();
    const metricSnapshot: MetricSnapshot = {
      id: this.metricSnapshotIdCounter++,
      websiteId: snapshot.websiteId,
      metricType: snapshot.metricType || null,
      score: snapshot.score || null,
      metadata: snapshot.metadata || null,
      snapshotDate: snapshot.snapshotDate || now.split('T')[0],
      createdAt: now,
    };
    this.metricSnapshots.set(metricSnapshot.id, metricSnapshot);
    return metricSnapshot;
  }

  async getMetricTrends(websiteId: number, metricType: string, days: number): Promise<MetricSnapshot[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return Array.from(this.metricSnapshots.values())
      .filter(snapshot => 
        snapshot.websiteId === websiteId && 
        snapshot.metricType === metricType &&
        new Date(snapshot.createdAt) >= cutoffDate
      )
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async getMetricTrends(websiteId: number, metricType: string, days: number): Promise<MetricSnapshot[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return Array.from(this.metricSnapshots.values())
      .filter(snapshot => 
        snapshot.websiteId === websiteId && 
        snapshot.metricType === metricType &&
        new Date(snapshot.createdAt) >= cutoffDate
      )
      .sort((a, b) => new Date(a.snapshotDate || a.createdAt).getTime() - new Date(b.snapshotDate || b.createdAt).getTime());
  }
}

// Create and export a singleton instance  
export const storage = new MemStorage();

// Add some sample data for development
(async () => {
  try {
    // Create organization if none exist
    let orgs = await storage.listOrganizations();
    let defaultOrg = orgs[0];

    // Add some sample websites if none exist
    const websites = await storage.listWebsites();
    if (websites.length === 0 && defaultOrg) {
      const sampleWebsites = [
        { url: "https://techgadgets.com", organizationId: defaultOrg.id },
        { url: "https://healthyrecipes.org", organizationId: defaultOrg.id },
        { url: "https://travelexplorer.com", organizationId: defaultOrg.id },
      ];
      
      for (const websiteData of sampleWebsites) {
        const website = await storage.createWebsite(websiteData);
        
        // Add metrics for each website
        const today = new Date();
        for (let i = 29; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          
          // Generate some variation in the metrics
          const baseVisibility = website.url.includes("techgadgets") ? 76 : 
                               website.url.includes("healthyrecipes") ? 89 : 71;
          const baseMentions = website.url.includes("techgadgets") ? 47 : 
                             website.url.includes("healthyrecipes") ? 65 : 38;
          const baseEeat = website.url.includes("techgadgets") ? 82 : 
                         website.url.includes("healthyrecipes") ? 92 : 75;
          
          // Add some random variance
          const variance = (Math.random() * 6) - 3; // Between -3 and +3
          
          await storage.createMetric({
            websiteId: website.id,
            date: date.toISOString().split('T')[0], // Convert to YYYY-MM-DD format
            aiVisibilityScore: Math.max(0, Math.min(100, baseVisibility + variance)),
            mentionsCount: Math.round(Math.max(0, baseMentions + variance * 2)),
            semanticCoverage: Math.max(0, Math.min(100, (website.url.includes("healthyrecipes") ? 78 : 63) + variance)),
            eeatScore: Math.max(0, Math.min(100, baseEeat + variance)),
          });
        }
        
        // Add sample recommendations
        if (website.url.includes("techgadgets")) {
          await storage.createRecommendation({
            websiteId: website.id,
            title: "Implement Article Schema",
            description: "Missing schema on 12 blog pages",
            priority: "high",
            type: "schema",
            status: "pending"
          });
          
          await storage.createRecommendation({
            websiteId: website.id,
            title: "Add Author Information",
            description: "Missing author details on 8 pages",
            priority: "medium",
            type: "eeat",
            status: "pending"
          });
        }
        
        if (website.url.includes("healthyrecipes")) {
          await storage.createRecommendation({
            websiteId: website.id,
            title: "Enhance FAQ Content",
            description: "Add FAQ schema to 5 support pages",
            priority: "medium",
            type: "schema",
            status: "pending"
          });
        }
        
        if (website.url.includes("travelexplorer")) {
          await storage.createRecommendation({
            websiteId: website.id,
            title: "Add Citation Links",
            description: "Missing citations on 3 technical pages",
            priority: "low",
            type: "eeat",
            status: "pending"
          });
        }
        
        // Add sample simulations
        const simulations = [
          {
            websiteId: website.id,
            query: "Best gadgets for home office setup",
            platform: "Google SGE",
            result: "Your content was featured prominently in the AI-generated response, with a direct quote and link to your article on ergonomic keyboards.",
            included: true
          },
          {
            websiteId: website.id,
            query: "How to choose the right laptop for programming?",
            platform: "Bing Chat",
            result: "Your content was not referenced in the AI response. The system cited competitor sources with more comprehensive schema markup.",
            included: false
          }
        ];
        
        for (const sim of simulations) {
          await storage.createSimulation(sim);
        }
      }
      
      // Add sample prompt templates
      const samplePromptTemplates = [
        {
          organizationId: defaultOrg.id,
          name: "Schema Analysis",
          description: "Evaluates website schema markup against schema.org standards",
          content: `You are a schema markup expert. Analyze the webpage content and existing schema markup.
Identify missing or incomplete schema types that would benefit this content.
Evaluate the schema structure against schema.org standards.
Return a JSON response with these fields:
{
  "hasSchema": boolean,
  "schemaTypes": string[],
  "completeness": number,
  "recommendations": string[]
}`,
          tags: ["schema", "analysis", "webpage"],
          version: 1,
          isActive: true
        },
        {
          organizationId: defaultOrg.id,
          name: "E-E-A-T Assessment",
          description: "Analyzes content for Experience, Expertise, Authoritativeness, and Trustworthiness signals",
          content: `You are an expert in SEO and content quality, specializing in E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) principles.
Analyze the following webpage content and evaluate its E-E-A-T signals.
Consider author credentials, citations, factual accuracy, and overall quality.
Provide a JSON response with these fields:
{
  "experience": number,
  "expertise": number,
  "authoritativeness": number,
  "trustworthiness": number,
  "overallScore": number,
  "authorIdentified": boolean,
  "citationsPresent": boolean,
  "credentialsDisplayed": boolean,
  "factualAccuracy": string,
  "recommendations": string[]
}`,
          tags: ["eeat", "content", "assessment"],
          version: 1,
          isActive: true
        },
        {
          organizationId: defaultOrg.id,
          name: "AI Search Simulator",
          description: "Simulates how AI search engines would process a query",
          content: `You are simulating how AI search engines like Google SGE or Bing Chat would respond to a query.
For the given query, evaluate if the website content would be included in an AI-generated response.
Consider factors like content relevance, E-E-A-T signals, schema markup, and factual accuracy.
Return a JSON response with these fields:
{
  "included": boolean,
  "confidence": number,
  "reasoning": string,
  "suggestedResponse": string,
  "improvements": string[]
}`,
          tags: ["simulation", "ai", "search"],
          version: 1,
          isActive: true
        }
      ];
      
      for (const templateData of samplePromptTemplates) {
        const template = await storage.createPromptTemplate(templateData);
        
        // Add some sample prompt executions for each template
        if (template.name === "Schema Analysis") {
          const execution = await storage.createPromptExecution({
            promptTemplateId: template.id,
            userId: 1, // Placeholder since we don't have real users yet
            input: {
              url: "https://techgadgets.com/reviews/best-ergonomic-keyboards-2023",
              content: "Sample content about ergonomic keyboards..."
            },
            output: {
              hasSchema: true,
              schemaTypes: ["Product", "Review"],
              completeness: 0.72,
              recommendations: [
                "Add aggregate rating schema",
                "Include price information in Product schema",
                "Add author information to Review schema"
              ]
            },
            model: "gpt-4o",
            tokenCount: 843,
            executionTimeMs: 2156,
            cost: "0.0243",
            success: true
          });
          
          // Add feedback for this execution
          await storage.createPromptFeedback({
            promptExecutionId: execution.id,
            userId: 1,
            rating: 4,
            comment: "Good analysis but missed some schema details",
            tags: ["accurate", "helpful"]
          });
        }
        
        if (template.name === "E-E-A-T Assessment") {
          await storage.createPromptExecution({
            promptTemplateId: template.id,
            userId: 1,
            input: {
              url: "https://healthyrecipes.org/nutrition/mediterranean-diet-benefits",
              content: "Sample content about Mediterranean diet benefits..."
            },
            output: {
              experience: 85,
              expertise: 92,
              authoritativeness: 78,
              trustworthiness: 88,
              overallScore: 86,
              authorIdentified: true,
              citationsPresent: true,
              credentialsDisplayed: true,
              factualAccuracy: "high",
              recommendations: [
                "Add more recent studies and citations",
                "Include expert quotes from nutritionists",
                "Expand the section on cardiovascular benefits"
              ]
            },
            model: "gpt-4o",
            tokenCount: 1247,
            executionTimeMs: 3102,
            cost: "0.0356",
            success: true
          });
        }
        
        if (template.name === "AI Search Simulator") {
          await storage.createPromptExecution({
            promptTemplateId: template.id,
            userId: 1,
            input: {
              query: "How to choose ergonomic keyboards for wrist pain?",
              websiteUrl: "https://techgadgets.com/ergonomic-keyboards",
              competitorUrls: ["https://othersite.com/ergonomic-solutions"]
            },
            output: {
              included: true,
              confidence: 0.82,
              reasoning: "The content provides comprehensive information on ergonomic keyboards with specific recommendations for wrist pain, backed by research and user testimonials.",
              suggestedResponse: "When choosing an ergonomic keyboard for wrist pain, look for split designs that allow a natural wrist position...",
              improvements: [
                "Add more medical citations on repetitive strain injuries",
                "Include expert quotes from ergonomics specialists",
                "Provide clearer product comparisons with pros/cons"
              ]
            },
            model: "gpt-4o",
            tokenCount: 1532,
            executionTimeMs: 2856,
            cost: "0.0421",
            success: true
          });
        }
      }
      
      // Add a sample A/B test experiment
      const experiment = await storage.createPromptExperiment({
        organizationId: defaultOrg.id,
        name: "Product Description Optimization",
        description: "Testing different prompt structures for product descriptions",
        status: "active",
        startDate: new Date(),
        endDate: new Date(new Date().setDate(new Date().getDate() + 30))
      });
      
      // Find template IDs
      const templates = await storage.listPromptTemplates(defaultOrg.id);
      if (templates.length >= 2) {
        // Add experiment variants
        await storage.createExperimentVariant({
          experimentId: experiment.id,
          promptTemplateId: templates[0].id,
          name: "Control",
          trafficPercentage: 50
        });
        
        await storage.createExperimentVariant({
          experimentId: experiment.id,
          promptTemplateId: templates[1].id,
          name: "Test Variant",
          trafficPercentage: 50
        });
      }
    }
  } catch (error) {
    console.error("Error setting up sample data:", error);
  }
})();

// End of MemStorage class
