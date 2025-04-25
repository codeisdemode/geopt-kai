import {
  users, type User, type InsertUser,
  organizations, type Organization, type InsertOrganization,
  websites, type Website, type InsertWebsite,
  pages, type Page, type InsertPage,
  metrics, type Metric, type InsertMetric,
  recommendations, type Recommendation, type InsertRecommendation,
  simulations, type Simulation, type InsertSimulation
} from "@shared/schema";

// Storage interface
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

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

  private userIdCounter: number;
  private orgIdCounter: number;
  private websiteIdCounter: number;
  private pageIdCounter: number;
  private metricIdCounter: number;
  private recIdCounter: number;
  private simIdCounter: number;

  constructor() {
    this.users = new Map();
    this.organizations = new Map();
    this.websites = new Map();
    this.pages = new Map();
    this.metrics = new Map();
    this.recommendations = new Map();
    this.simulations = new Map();

    this.userIdCounter = 1;
    this.orgIdCounter = 1;
    this.websiteIdCounter = 1;
    this.pageIdCounter = 1;
    this.metricIdCounter = 1;
    this.recIdCounter = 1;
    this.simIdCounter = 1;

    // Add default organization
    this.createOrganization({ name: "Default Organization" });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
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
      createdAt: now
    };
    this.simulations.set(id, newSim);
    return newSim;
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
            date: date,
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
    }
  } catch (error) {
    console.error("Error setting up sample data:", error);
  }
})();
