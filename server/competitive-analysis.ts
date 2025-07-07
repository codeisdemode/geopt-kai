import OpenAI from 'openai';
import type { InsertPromptResponse, PromptResponse, Competitor, InsertCompetitiveAnalysis } from '../shared/competitive-schema';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface CompetitiveAnalysisRequest {
  promptText: string;
  aiResponse: string;
  userBusiness: {
    name: string;
    website: string;
    industry: string;
  };
  competitors: Competitor[];
  platform: string;
}

export interface MentionAnalysis {
  businessMentioned: boolean;
  position?: number;
  context?: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface CompetitorMention {
  competitorId: number;
  name: string;
  position: number;
  context: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface ResponseQualityMetrics {
  responseQuality: number; // 0-100
  accuracy: number; // 0-100  
  completeness: number; // 0-100
  relevance: number; // 0-100
}

export interface CompetitiveResponseAnalysis {
  userMention: MentionAnalysis;
  competitorMentions: CompetitorMention[];
  qualityMetrics: ResponseQualityMetrics;
  totalMentions: number;
  insights: string[];
}

/**
 * Analyze AI response for competitive mentions and quality metrics
 */
export async function analyzeCompetitiveResponse(
  request: CompetitiveAnalysisRequest
): Promise<CompetitiveResponseAnalysis> {
  try {
    const analysisPrompt = `
You are an expert competitive intelligence analyst. Analyze the following AI response for business mentions and competitive landscape.

PROMPT: "${request.promptText}"
AI RESPONSE: "${request.aiResponse}"
PLATFORM: ${request.platform}

USER BUSINESS:
- Name: ${request.userBusiness.name}
- Website: ${request.userBusiness.website}
- Industry: ${request.userBusiness.industry}

COMPETITORS TO TRACK:
${request.competitors.map(c => `- ${c.name} (${c.website})`).join('\n')}

ANALYSIS REQUIRED:

1. USER BUSINESS ANALYSIS:
   - Is the user's business mentioned? (true/false)
   - If mentioned, what position/ranking? (1-10, where 1 is first/best)
   - Context of mention (quote the relevant text)
   - Sentiment of mention (positive/neutral/negative)

2. COMPETITOR ANALYSIS:
   For each competitor mentioned:
   - Position/ranking in the response
   - Context of mention 
   - Sentiment (positive/neutral/negative)

3. RESPONSE QUALITY METRICS (0-100 scale):
   - Response Quality: Overall helpfulness and clarity
   - Accuracy: Factual correctness of information
   - Completeness: How thoroughly the query was answered
   - Relevance: How well response matches the prompt

4. INSIGHTS:
   - Key competitive threats or opportunities
   - Notable patterns or biases
   - Recommendations for improvement

Return your analysis in this exact JSON format:
{
  "userMention": {
    "businessMentioned": boolean,
    "position": number or null,
    "context": "quoted text" or null,
    "sentiment": "positive|neutral|negative"
  },
  "competitorMentions": [
    {
      "competitorId": number,
      "name": "competitor name",
      "position": number,
      "context": "quoted text",
      "sentiment": "positive|neutral|negative"
    }
  ],
  "qualityMetrics": {
    "responseQuality": number,
    "accuracy": number,
    "completeness": number,
    "relevance": number
  },
  "totalMentions": number,
  "insights": ["insight 1", "insight 2"]
}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a competitive intelligence analyst. Return only valid JSON with the exact structure requested."
        },
        {
          role: "user",
          content: analysisPrompt
        }
      ],
      temperature: 0.1,
      max_tokens: 2000,
    });

    const analysisText = completion.choices[0]?.message?.content;
    if (!analysisText) {
      throw new Error('No analysis received from OpenAI');
    }

    // Parse the JSON response
    const analysis = JSON.parse(analysisText) as CompetitiveResponseAnalysis;
    
    // Map competitor names to IDs
    analysis.competitorMentions = analysis.competitorMentions.map(mention => {
      const competitor = request.competitors.find(c => 
        c.name.toLowerCase() === mention.name.toLowerCase() ||
        mention.context.toLowerCase().includes(c.name.toLowerCase())
      );
      return {
        ...mention,
        competitorId: competitor?.id || 0
      };
    }).filter(mention => mention.competitorId > 0);

    return analysis;

  } catch (error) {
    console.error('Error analyzing competitive response:', error);
    
    // Return fallback analysis
    return {
      userMention: {
        businessMentioned: false,
        sentiment: 'neutral'
      },
      competitorMentions: [],
      qualityMetrics: {
        responseQuality: 50,
        accuracy: 50,
        completeness: 50,
        relevance: 50
      },
      totalMentions: 0,
      insights: ['Analysis failed - manual review recommended']
    };
  }
}

/**
 * Generate competitive insights from historical data
 */
export function generateCompetitiveInsights(
  responses: PromptResponse[],
  competitors: Competitor[]
): {
  type: 'opportunity' | 'threat' | 'trend' | 'recommendation';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  actionable: boolean;
}[] {
  const insights = [];

  // Calculate visibility rates
  const totalResponses = responses.length;
  const userMentions = responses.filter(r => r.userBusinessMentioned).length;
  const userVisibilityRate = totalResponses > 0 ? (userMentions / totalResponses) * 100 : 0;

  // Low visibility opportunity
  if (userVisibilityRate < 30) {
    insights.push({
      type: 'opportunity' as const,
      title: 'Low AI Visibility Detected',
      description: `Your business appears in only ${userVisibilityRate.toFixed(1)}% of AI responses. This represents a significant opportunity to improve your content and authority signals.`,
      impact: 'high' as const,
      actionable: true
    });
  }

  // Competitor dominance threat
  const competitorMentions = responses.flatMap(r => r.competitorMentions || []);
  const competitorFrequency = competitorMentions.reduce((acc, mention) => {
    const name = mention.name;
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dominantCompetitor = Object.entries(competitorFrequency)
    .sort(([,a], [,b]) => b - a)[0];

  if (dominantCompetitor && dominantCompetitor[1] > userMentions * 2) {
    insights.push({
      type: 'threat' as const,
      title: 'Competitor Dominance',
      description: `${dominantCompetitor[0]} appears ${dominantCompetitor[1]} times vs your ${userMentions} mentions. They have strong AI visibility in your market.`,
      impact: 'high' as const,
      actionable: true
    });
  }

  // Position trend analysis
  const userPositions = responses
    .filter(r => r.userBusinessPosition)
    .map(r => r.userBusinessPosition!);
  
  if (userPositions.length >= 3) {
    const avgPosition = userPositions.reduce((a, b) => a + b, 0) / userPositions.length;
    if (avgPosition > 5) {
      insights.push({
        type: 'recommendation' as const,
        title: 'Improve Ranking Position',
        description: `When mentioned, you average position ${avgPosition.toFixed(1)}. Focus on authority-building and content optimization to improve rankings.`,
        impact: 'medium' as const,
        actionable: true
      });
    }
  }

  // Platform-specific insights
  const platformBreakdown = responses.reduce((acc, response) => {
    if (!acc[response.platform]) {
      acc[response.platform] = { total: 0, mentioned: 0 };
    }
    acc[response.platform].total++;
    if (response.userBusinessMentioned) {
      acc[response.platform].mentioned++;
    }
    return acc;
  }, {} as Record<string, { total: number; mentioned: number }>);

  Object.entries(platformBreakdown).forEach(([platform, stats]) => {
    const platformVisibility = (stats.mentioned / stats.total) * 100;
    if (platformVisibility < userVisibilityRate * 0.5) {
      insights.push({
        type: 'opportunity' as const,
        title: `Improve ${platform} Visibility`,
        description: `Your visibility on ${platform} (${platformVisibility.toFixed(1)}%) is significantly lower than average. This platform may have different ranking factors.`,
        impact: 'medium' as const,
        actionable: true
      });
    }
  });

  return insights.slice(0, 8); // Limit to top 8 insights
}

/**
 * Calculate competitive scores and rankings
 */
export function calculateCompetitiveScores(responses: PromptResponse[], competitors: Competitor[]) {
  const totalResponses = responses.length;
  
  // User business metrics
  const userMentions = responses.filter(r => r.userBusinessMentioned).length;
  const userPositions = responses
    .filter(r => r.userBusinessPosition)
    .map(r => r.userBusinessPosition!);
  
  const userMetrics = {
    mentionRate: totalResponses > 0 ? (userMentions / totalResponses) * 100 : 0,
    averagePosition: userPositions.length > 0 
      ? userPositions.reduce((a, b) => a + b, 0) / userPositions.length 
      : null,
    totalMentions: userMentions
  };

  // Competitor metrics
  const competitorMetrics = competitors.map(competitor => {
    const mentions = responses.flatMap(r => r.competitorMentions || [])
      .filter(mention => mention.competitorId === competitor.id);
    
    const positions = mentions.map(m => m.position);
    const sentiments = mentions.map(m => m.sentiment);
    
    const sentimentScore = sentiments.reduce((acc, sentiment) => {
      switch (sentiment) {
        case 'positive': return acc + 1;
        case 'negative': return acc - 1;
        default: return acc;
      }
    }, 0);

    return {
      competitorId: competitor.id,
      name: competitor.name,
      mentionRate: totalResponses > 0 ? (mentions.length / totalResponses) * 100 : 0,
      averagePosition: positions.length > 0 
        ? positions.reduce((a, b) => a + b, 0) / positions.length 
        : null,
      sentiment: sentiments.length > 0 ? sentimentScore / sentiments.length * 100 : 0,
      totalMentions: mentions.length,
      trendDirection: 'stable' as 'up' | 'down' | 'stable' // TODO: Calculate based on historical data
    };
  });

  return {
    user: userMetrics,
    competitors: competitorMetrics
  };
}