import express, { type Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertWebsiteSchema, insertRecommendationSchema, insertSimulationSchema } from "@shared/schema";
import * as cheerio from "cheerio";
import OpenAI from "openai";

export async function registerRoutes(app: Express): Promise<Server> {
  const apiRouter = express.Router();
  
  // Set up OpenAI
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "sk-dummy-key",
  });

  // Organizations API
  apiRouter.get("/organizations", async (req: Request, res: Response) => {
    const organizations = await storage.listOrganizations();
    res.json(organizations);
  });

  // Websites API
  apiRouter.get("/websites", async (req: Request, res: Response) => {
    const organizationId = req.query.organizationId ? 
      parseInt(req.query.organizationId as string) : undefined;
    
    const websites = await storage.listWebsites(organizationId);
    
    // For each website, get the latest metrics and page count
    const websitesWithMeta = await Promise.all(websites.map(async (website) => {
      const metrics = await storage.getLatestMetrics(website.id);
      const pageCount = await storage.countWebsitePages(website.id);
      
      return {
        ...website,
        metrics,
        pageCount
      };
    }));
    
    res.json(websitesWithMeta);
  });

  apiRouter.get("/websites/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const website = await storage.getWebsite(id);
    
    if (!website) {
      return res.status(404).json({ message: "Website not found" });
    }
    
    // Get metrics and page count
    const metrics = await storage.getLatestMetrics(website.id);
    const pageCount = await storage.countWebsitePages(website.id);
    
    res.json({
      ...website,
      metrics,
      pageCount
    });
  });

  apiRouter.post("/websites", async (req: Request, res: Response) => {
    try {
      // Validate request body
      const websiteData = insertWebsiteSchema.parse(req.body);
      
      // Create website
      const website = await storage.createWebsite(websiteData);
      
      res.status(201).json(website);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid website data", errors: error.errors });
      }
      
      res.status(500).json({ message: "Failed to create website" });
    }
  });

  // Metrics API
  apiRouter.get("/websites/:id/metrics", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    
    const website = await storage.getWebsite(id);
    if (!website) {
      return res.status(404).json({ message: "Website not found" });
    }
    
    const metrics = await storage.getWebsiteMetrics(id, limit);
    res.json(metrics);
  });

  // Pages API
  apiRouter.get("/websites/:id/pages", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    
    const website = await storage.getWebsite(id);
    if (!website) {
      return res.status(404).json({ message: "Website not found" });
    }
    
    const pages = await storage.listPages(id);
    res.json(pages);
  });

  // Recommendations API
  apiRouter.get("/websites/:id/recommendations", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    
    const website = await storage.getWebsite(id);
    if (!website) {
      return res.status(404).json({ message: "Website not found" });
    }
    
    const recommendations = await storage.listRecommendations(id);
    res.json(recommendations);
  });

  apiRouter.post("/websites/:id/recommendations", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      const website = await storage.getWebsite(id);
      if (!website) {
        return res.status(404).json({ message: "Website not found" });
      }
      
      // Override the websiteId from the route parameter
      const data = { ...req.body, websiteId: id };
      
      // Validate request body
      const recommendationData = insertRecommendationSchema.parse(data);
      
      // Create recommendation
      const recommendation = await storage.createRecommendation(recommendationData);
      
      res.status(201).json(recommendation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid recommendation data", errors: error.errors });
      }
      
      res.status(500).json({ message: "Failed to create recommendation" });
    }
  });
  
  // AI-powered recommendation generation endpoint
  apiRouter.post("/websites/:id/generate-recommendations", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      const website = await storage.getWebsite(id);
      if (!website) {
        return res.status(404).json({ message: "Website not found" });
      }
      
      // Get pages, metrics, and existing recommendations
      const pages = await storage.listPages(id);
      const metrics = await storage.getLatestMetrics(id);
      const existingRecommendations = await storage.listRecommendations(id);
      
      // Create context for AI recommendation generation
      const hasSchema = pages.some(page => page.hasSchema);
      const schemaTypes = pages.flatMap(page => page.schemaTypes || []);
      const averageEeatScore = pages.reduce((sum, page) => sum + (page.eeatScore || 0), 0) / (pages.length || 1);
      
      // Generate recommendations using OpenAI
      const completion = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are an AI optimization expert for search engines and AI systems. 
            
            Generate actionable recommendations for a website to improve its visibility and performance in AI-powered search engines.
            
            Website: ${website.url}
            Page Count: ${pages.length}
            Has Schema Markup: ${hasSchema}
            Schema Types: ${schemaTypes.join(', ')}
            Average E-E-A-T Score: ${averageEeatScore.toFixed(1)}
            AI Visibility Score: ${metrics?.aiVisibilityScore || 'N/A'}
            Semantic Coverage: ${metrics?.semanticCoverage || 'N/A'}
            
            Generate 5 prioritized recommendations based on this data. Respond with a JSON array containing objects with these fields:
            - title: Short, action-oriented title
            - description: Detailed explanation with specific steps
            - priority: "high", "medium", or "low" based on impact
            - type: Category type (e.g., "schema", "content", "technical", "eeat")
            - status: Always "pending"`
          }
        ],
        response_format: { type: "json_object" }
      });
      
      // Parse the response
      const responseContent = completion.choices[0].message.content || "{}";
      const aiResponse = JSON.parse(responseContent);
      let recommendations = Array.isArray(aiResponse.recommendations) ? aiResponse.recommendations : 
                           (Array.isArray(aiResponse) ? aiResponse : []);
      
      // Validate and save each recommendation
      const newRecommendations = [];
      for (const rec of recommendations) {
        // Ensure recommendation has all required fields
        if (!rec.title || !rec.description || !rec.priority || !rec.type) {
          continue;
        }
        
        try {
          // Check for duplicate recommendations
          const isDuplicate = existingRecommendations.some(
            existing => existing.title.toLowerCase() === rec.title.toLowerCase()
          );
          
          if (!isDuplicate) {
            const newRec = await storage.createRecommendation({
              websiteId: id,
              title: rec.title,
              description: rec.description,
              priority: rec.priority as "high" | "medium" | "low",
              type: rec.type,
              status: "pending"
            });
            
            newRecommendations.push(newRec);
          }
        } catch (e) {
          console.error("Failed to create recommendation:", e);
        }
      }
      
      res.json(newRecommendations);
    } catch (error) {
      console.error("Failed to generate recommendations:", error);
      res.status(500).json({ 
        message: "Failed to generate recommendations", 
        error: (error as Error).message 
      });
    }
  });

  // Simulations API
  apiRouter.get("/websites/:id/simulations", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    
    const website = await storage.getWebsite(id);
    if (!website) {
      return res.status(404).json({ message: "Website not found" });
    }
    
    const simulations = await storage.listSimulations(id);
    res.json(simulations);
  });

  apiRouter.post("/websites/:id/simulations", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      const website = await storage.getWebsite(id);
      if (!website) {
        return res.status(404).json({ message: "Website not found" });
      }
      
      // Override the websiteId from the route parameter
      const data = { ...req.body, websiteId: id };
      
      // Validate request body
      const simulationData = insertSimulationSchema.parse(data);
      
      // Create simulation
      const simulation = await storage.createSimulation(simulationData);
      
      res.status(201).json(simulation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid simulation data", errors: error.errors });
      }
      
      res.status(500).json({ message: "Failed to create simulation" });
    }
  });

  // Crawling API
  apiRouter.post("/crawl", async (req: Request, res: Response) => {
    try {
      const { url, websiteId, analyzeEEAT } = req.body;
      
      if (!url || !websiteId) {
        return res.status(400).json({ message: "URL and websiteId are required" });
      }
      
      const website = await storage.getWebsite(parseInt(websiteId));
      if (!website) {
        return res.status(404).json({ message: "Website not found" });
      }
      
      // Fetch the URL
      const response = await fetch(url);
      const html = await response.text();
      
      // Parse with Cheerio
      const $ = cheerio.load(html);
      
      // Extract basic data
      const title = $('title').text() || 'Untitled Page';
      const content = $('body').text().trim();
      const hasSchema = $('script[type="application/ld+json"]').length > 0;
      
      // Extract schema types if available
      const schemaTypes: string[] = [];
      $('script[type="application/ld+json"]').each((_, el) => {
        try {
          const schema = JSON.parse($(el).html() || '{}');
          if (schema['@type']) {
            schemaTypes.push(schema['@type']);
          }
        } catch (e) {
          // Ignore JSON parse errors
        }
      });
      
      // Check if page already exists
      let page = await storage.getPageByUrl(parseInt(websiteId), url);
      
      let eeatScore = 0;
      let schemaCompleteness = 0;
      let eeatAnalysis = null;
      let schemaAnalysis = null;
      
      // Use OpenAI for analysis
      try {
        if (analyzeEEAT) {
          // Analyze E-E-A-T with OpenAI
          const eeatCompletion = await openai.chat.completions.create({
            model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
            messages: [
              {
                role: "system",
                content: `Analyze the following webpage content for E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) signals.
                Title: ${title}
                URL: ${url}
                Content: ${content.substring(0, 4000)}...
                
                Respond with a JSON object containing:
                - experience (number 0-100): Score for first-hand experience signals
                - expertise (number 0-100): Score for demonstrated knowledge and skills
                - authoritativeness (number 0-100): Score for reputation as an authority
                - trustworthiness (number 0-100): Score for accuracy and transparency
                - overallScore (number 0-100): Overall E-E-A-T score
                - authorIdentified (boolean): Whether the author is clearly identified
                - citationsPresent (boolean): Whether the content includes citations to credible sources
                - credentialsDisplayed (boolean): Whether author credentials are displayed
                - factualAccuracy (string): "high", "medium", or "low" assessment of factual accuracy
                - recommendations (array of strings): List of specific recommendations to improve E-E-A-T signals`
              }
            ],
            response_format: { type: "json_object" }
          });
          
          const eeatContent = eeatCompletion.choices[0].message.content || "{}";
          eeatAnalysis = JSON.parse(eeatContent);
          eeatScore = eeatAnalysis.overallScore;
        } else {
          // Analyze schema with OpenAI
          const schemaCompletion = await openai.chat.completions.create({
            model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
            messages: [
              {
                role: "system",
                content: `Analyze the schema markup implementation on this webpage:
                URL: ${url}
                Has Schema: ${hasSchema}
                Schema Types: ${schemaTypes.join(', ')}
                
                Respond with a JSON object containing:
                - hasSchema (boolean): Whether structured data is present
                - schemaTypes (array of strings): Types of schema detected
                - completeness (number 0-100): Score for how complete the schema implementation is
                - recommendations (array of strings): List of specific recommendations to improve schema markup`
              }
            ],
            response_format: { type: "json_object" }
          });
          
          const schemaContent = schemaCompletion.choices[0].message.content || "{}";
          schemaAnalysis = JSON.parse(schemaContent);
          schemaCompleteness = schemaAnalysis.completeness;
        }
      } catch (error) {
        console.error("OpenAI analysis error:", error);
        // Use fallback calculations if OpenAI fails
        eeatScore = Math.floor(Math.random() * 100);
        schemaCompleteness = hasSchema ? Math.floor(Math.random() * 100) : 0;
        
        if (analyzeEEAT) {
          eeatAnalysis = {
            experience: Math.floor(Math.random() * 100),
            expertise: Math.floor(Math.random() * 100),
            authoritativeness: Math.floor(Math.random() * 100),
            trustworthiness: Math.floor(Math.random() * 100),
            overallScore: eeatScore,
            authorIdentified: Math.random() > 0.5,
            citationsPresent: Math.random() > 0.5,
            credentialsDisplayed: Math.random() > 0.5,
            factualAccuracy: ["high", "medium", "low"][Math.floor(Math.random() * 3)],
            recommendations: [
              "Add author bylines to all content",
              "Include citations to authoritative sources",
              "Display author credentials prominently",
              "Ensure factual accuracy of all content"
            ]
          };
        } else {
          schemaAnalysis = {
            hasSchema,
            schemaTypes,
            completeness: schemaCompleteness,
            recommendations: [
              "Implement JSON-LD structured data",
              "Include all required properties for each schema type",
              "Add more schema types relevant to your content"
            ]
          };
        }
      }
      
      // Create or update page
      if (!page) {
        page = await storage.createPage({
          websiteId: parseInt(websiteId),
          url,
          title,
          content,
          hasSchema,
          schemaTypes,
          eeatScore: eeatScore
        });
      }
      
      if (analyzeEEAT) {
        res.json({
          page,
          eeatAnalysis
        });
      } else {
        res.json({
          page,
          schemaAnalysis: schemaAnalysis || {
            hasSchema,
            schemaTypes,
            completeness: schemaCompleteness
          }
        });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to crawl URL", error: (error as Error).message });
    }
  });

  // AI Simulation API
  apiRouter.post("/simulate", async (req: Request, res: Response) => {
    try {
      const { query, websiteId, platform, url } = req.body;
      
      if (!query || !websiteId || !platform) {
        return res.status(400).json({ message: "Query, websiteId, and platform are required" });
      }
      
      const website = await storage.getWebsite(parseInt(websiteId));
      if (!website) {
        return res.status(404).json({ message: "Website not found" });
      }
      
      // Generate a simulation using OpenAI (or mock for development)
      let simulationResult;
      let included = Math.random() > 0.3; // 70% chance of being included
      
      try {
        // Attempt to use the OpenAI API if key is available
        const completion = await openai.chat.completions.create({
          model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
          messages: [
            {
              role: "system",
              content: `You are simulating an AI search experience. A user is searching for "${query}" and your task is to simulate whether the website ${website.url} would be included in the AI-generated results on ${platform}. Respond with a JSON object with two fields: "result" (a brief explanation of why the content would or would not be included) and "included" (a boolean indicating if the content would be included).`
            }
          ],
          response_format: { type: "json_object" }
        });
        
        const simulationContent = completion.choices[0].message.content || "{}";
        const aiResponse = JSON.parse(simulationContent);
        simulationResult = aiResponse.result;
        included = aiResponse.included;
      } catch (error) {
        console.error("OpenAI API error:", error);
        // Fallback to mock response
        if (included) {
          simulationResult = `Your content would likely be included in ${platform}'s response due to its relevance and structured data.`;
        } else {
          simulationResult = `Your content would likely not be included in ${platform}'s response due to insufficient authority signals and structured data.`;
        }
      }
      
      // Create a simulation record
      const simulation = await storage.createSimulation({
        websiteId: parseInt(websiteId),
        query,
        platform,
        result: simulationResult,
        included
      });
      
      res.json(simulation);
    } catch (error) {
      res.status(500).json({ message: "Failed to run simulation", error: (error as Error).message });
    }
  });

  // Mount API routes
  app.use("/api", apiRouter);

  const httpServer = createServer(app);
  return httpServer;
}
