import OpenAI from "openai";
import * as cheerio from "cheerio";
import { 
  MathematicalGEOAnalyzer, 
  RelevanceDecayCalculator,
  VisibilityMarkovChain,
  NetworkCentralityCalculator,
  RetrievalProbabilityCalculator 
} from "./mathematical-models";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface GEOAnalysisRequest {
  websiteId: number;
  websiteUrl: string;
  targetQuery?: string;
}

export interface GEOAnalysisResult {
  overallScore: number;
  contentStructure: {
    hasQAFormat: boolean;
    directAnswers: number;
    statisticalData: number;
    citations: number;
    freshness: string;
  };
  authoritySignals: {
    backlinks: number;
    brandMentions: number;
    knowledgeGraph: boolean;
    thirdPartyFeatures: number;
  };
  recommendations: {
    title: string;
    description: string;
    impact: "high" | "medium" | "low";
    category: "content" | "technical" | "authority";
  }[];
  technicalOptimization: {
    score: number;
    issues: string[];
    improvements: string[];
  };
  mathematicalAnalysis?: {
    relevanceDecay: {
      currentRelevance: number;
      decayRate: number;
      daysToThreshold: number;
      recommendedRefreshFrequency: number;
    };
    visibilityRisk: {
      currentState: 'visible' | 'latent' | 'forgotten';
      riskLevel: 'low' | 'medium' | 'high';
      timeToDecay: number;
      transitionProbability: number;
    };
    retrievalProbability: {
      averageScore: number;
      confidenceRange: [number, number];
      optimizationPotential: number;
    };
    controlRecommendations: {
      contentUpdateFrequency: number;
      prCampaignIntensity: number;
      expectedImprovement: number;
      timeToTarget: number;
    };
  };
}

export async function analyzeGEO(request: GEOAnalysisRequest): Promise<GEOAnalysisResult> {
  const { websiteUrl, targetQuery } = request;
  
  try {
    // Fetch website content directly
    const fetchResponse = await fetch(websiteUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GEOAnalyzer/1.0)'
      }
    });
    
    if (!fetchResponse.ok) {
      throw new Error(`Failed to fetch website: ${fetchResponse.statusText}`);
    }
    
    const html = await fetchResponse.text();
    const $ = cheerio.load(html);
    
    // Extract content and title
    const title = $('title').text() || $('h1').first().text() || "Untitled";
    $('script, style, nav, footer, .nav, .footer').remove();
    const content = $('body').text().replace(/\s+/g, ' ').trim();

    const prompt = `You are a Generative Engine Optimization (GEO) expert analyzing website content for AI search engine optimization. 

Website URL: ${websiteUrl}
Title: ${title}
${targetQuery ? `Target Query: ${targetQuery}` : ''}

Content (first 3000 chars):
${content.substring(0, 3000)}

Analyze this website content and provide a comprehensive GEO assessment in JSON format:

{
  "overallScore": number, // 0-100 overall GEO score
  "contentStructure": {
    "hasQAFormat": boolean, // Whether content uses Q&A format
    "directAnswers": number, // Count of direct answer snippets
    "statisticalData": number, // Count of statistical/numerical data points
    "citations": number, // Count of citations or references
    "freshness": string // Assessment of content freshness
  },
  "authoritySignals": {
    "backlinks": number, // Estimated backlink potential based on content quality
    "brandMentions": number, // Estimated brand mention potential
    "knowledgeGraph": boolean, // Whether content supports knowledge graph inclusion
    "thirdPartyFeatures": number // Count of third-party authoritative features
  },
  "recommendations": [
    {
      "title": "string",
      "description": "string", 
      "impact": "high|medium|low",
      "category": "content|technical|authority"
    }
  ],
  "technicalOptimization": {
    "score": number, // 0-100 technical optimization score
    "issues": ["string"], // Technical issues found
    "improvements": ["string"] // Specific technical improvements
  }
}

Focus on:
- Content structure that AI models prefer (Q&A format, direct answers, statistical data)
- Authority indicators that increase citation likelihood
- Technical factors that improve AI crawlability
- Specific, actionable recommendations for GEO improvement

Base your assessment on actual content analysis, not generic recommendations.`;

    const aiResponse = await openai.chat.completions.create({
      model: "o3", // Use o3 for advanced GEO analysis reasoning
      messages: [
        {
          role: "system",
          content: "You are a Generative Engine Optimization expert using advanced reasoning to analyze web content. Use step-by-step analysis to provide the most accurate GEO assessment possible, considering multiple factors and complex interactions between content quality, authority signals, and AI ranking factors."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      // o3 only supports default temperature (1), removed custom temperature
      max_completion_tokens: 3000 // o3 uses max_completion_tokens instead of max_tokens
    });

    const result = JSON.parse(aiResponse.choices[0].message.content || '{}');
    
    // Calculate mathematical analysis
    const overallScore = Math.min(Math.max(result.overallScore || 0, 0), 100);
    const freshnessScore = result.contentStructure?.freshness === "Recent" ? 0.9 :
                          result.contentStructure?.freshness === "Moderate" ? 0.6 : 0.3;
    
    // Mock historical data for demonstration (in production, would come from database)
    const mockHistoricalData = [
      { date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), relevance: 0.8 },
      { date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), relevance: overallScore / 100 },
      { date: new Date(), relevance: overallScore / 100 }
    ];

    let mathematicalAnalysis = null;
    
    try {
      // 1. Relevance Decay Analysis
      const decayAnalysis = RelevanceDecayCalculator.analyzeDecayPattern(mockHistoricalData);
      const currentRelevance = decayAnalysis.prediction.currentRelevance;
      const optimalRefreshFreq = RelevanceDecayCalculator.getOptimalRefreshFrequency(
        decayAnalysis.estimatedDecayRate, 0.5, 1.0
      );

      // 2. Visibility Risk Analysis
      const visibilityRisk = VisibilityMarkovChain.analyzeVisibilityRisk({
        aiVisibilityScore: overallScore / 100,
        mentionsCount: result.authoritySignals?.brandMentions || 0,
        daysSinceUpdate: 7 // Assume 7 days since last update
      });

      // 3. Retrieval Probability (simplified)
      const retrievalProb = RetrievalProbabilityCalculator.calculateRetrievalProbability(
        request.targetQuery || "default query",
        {
          content: content.substring(0, 1000),
          authority: (result.authoritySignals?.backlinks || 0) / 100,
          freshness: 7
        }
      );

      mathematicalAnalysis = {
        relevanceDecay: {
          currentRelevance: Math.round(currentRelevance * 100) / 100,
          decayRate: Math.round(decayAnalysis.estimatedDecayRate * 1000) / 1000,
          daysToThreshold: Math.round(RelevanceDecayCalculator.calculateDecayDate(currentRelevance, decayAnalysis.estimatedDecayRate, 0.5)),
          recommendedRefreshFrequency: Math.round(optimalRefreshFreq)
        },
        visibilityRisk: {
          currentState: visibilityRisk.state,
          riskLevel: visibilityRisk.state === 'forgotten' ? 'high' as const : 
                    visibilityRisk.state === 'latent' ? 'medium' as const : 'low' as const,
          timeToDecay: Math.round(visibilityRisk.meanTimeToAbsorption),
          transitionProbability: Math.round(visibilityRisk.probability * 100) / 100
        },
        retrievalProbability: {
          averageScore: Math.round(retrievalProb.overallProbability * 100) / 100,
          confidenceRange: [
            Math.round(retrievalProb.confidenceInterval[0] * 100) / 100,
            Math.round(retrievalProb.confidenceInterval[1] * 100) / 100
          ] as [number, number],
          optimizationPotential: Math.round((1 - retrievalProb.overallProbability) * 100) / 100
        },
        controlRecommendations: {
          contentUpdateFrequency: Math.round(optimalRefreshFreq / 7), // Updates per week
          prCampaignIntensity: visibilityRisk.state === 'forgotten' ? 3 : 
                              visibilityRisk.state === 'latent' ? 2 : 1,
          expectedImprovement: Math.round((1 - currentRelevance) * 0.3 * 100) / 100,
          timeToTarget: Math.round(optimalRefreshFreq * 2)
        }
      };
    } catch (error) {
      console.warn("Mathematical analysis failed:", error);
      // Continue without mathematical analysis if it fails
    }
    
    // Ensure all required fields are present with defaults
    return {
      overallScore,
      contentStructure: {
        hasQAFormat: result.contentStructure?.hasQAFormat || false,
        directAnswers: result.contentStructure?.directAnswers || 0,
        statisticalData: result.contentStructure?.statisticalData || 0,
        citations: result.contentStructure?.citations || 0,
        freshness: result.contentStructure?.freshness || "Unknown"
      },
      authoritySignals: {
        backlinks: result.authoritySignals?.backlinks || 0,
        brandMentions: result.authoritySignals?.brandMentions || 0,
        knowledgeGraph: result.authoritySignals?.knowledgeGraph || false,
        thirdPartyFeatures: result.authoritySignals?.thirdPartyFeatures || 0
      },
      recommendations: result.recommendations || [],
      technicalOptimization: {
        score: Math.min(Math.max(result.technicalOptimization?.score || 0, 0), 100),
        issues: result.technicalOptimization?.issues || [],
        improvements: result.technicalOptimization?.improvements || []
      },
      mathematicalAnalysis: mathematicalAnalysis || undefined
    };
  } catch (error) {
    console.error("GEO analysis error:", error);
    throw new Error(`GEO analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}