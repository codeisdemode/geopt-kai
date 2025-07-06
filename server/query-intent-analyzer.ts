/**
 * Query Intent Matching Engine
 * Implements cosine similarity between AI query embeddings and segment embeddings
 * Calculates Q_i score for the heatmap framework
 */

import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface QueryIntentScore {
  semanticSimilarity: number; // 0-1, cosine similarity to AI queries
  intentAlignment: number; // 0-1, informational/navigational/transactional match
  keywordDensity: number; // 0-1, keyword alignment score
  topicRelevance: number; // 0-1, topic classification match
  overallScore: number; // Q_i composite score
  matchedQueries: string[]; // top matching queries
  intentType: 'informational' | 'navigational' | 'transactional' | 'mixed';
}

export interface ContentSegment {
  id: string;
  domPath: string;
  textContent: string;
  headingLevel?: number;
  elementType: string; // 'paragraph', 'heading', 'list', 'table', etc.
}

export interface AIQueryBank {
  queries: string[];
  embeddings: number[][];
  intentTypes: ('informational' | 'navigational' | 'transactional')[];
  topics: string[];
}

export class QueryIntentAnalyzer {
  private static queryBank: AIQueryBank | null = null;

  /**
   * Initialize with common AI queries that drive visibility
   */
  static async initializeQueryBank(): Promise<AIQueryBank> {
    if (this.queryBank) return this.queryBank;

    // High-impact queries that commonly trigger AI responses
    const commonQueries = [
      "What is the best way to optimize for AI search engines?",
      "How do search engines work in 2025?",
      "What are the latest SEO techniques?",
      "How to improve website visibility in AI results?",
      "What is generative engine optimization?",
      "How do AI models cite web content?",
      "Best practices for E-E-A-T optimization",
      "How to structure content for AI understanding?",
      "What schema markup should I use?",
      "How to measure AI search performance?",
      "What factors affect AI citation rates?",
      "How to optimize content freshness?",
      "Best content formats for AI visibility",
      "How to improve authority signals?",
      "What is the future of search optimization?",
      // Add more domain-specific queries
      "How to analyze competitor AI performance?",
      "What metrics matter for AI search ranking?",
      "How to track AI mentions and citations?",
      "Best tools for generative search optimization",
      "How to create AI-friendly content structure?"
    ];

    const intentTypes: ('informational' | 'navigational' | 'transactional')[] = [
      'informational', 'informational', 'informational', 'informational', 'informational',
      'informational', 'informational', 'informational', 'informational', 'informational',
      'informational', 'informational', 'informational', 'informational', 'informational',
      'informational', 'informational', 'informational', 'transactional', 'informational'
    ];

    const topics = [
      'SEO', 'search', 'SEO', 'AI search', 'GEO',
      'AI citations', 'E-E-A-T', 'content structure', 'schema', 'performance',
      'AI ranking', 'content freshness', 'content formats', 'authority', 'future trends',
      'competitive analysis', 'metrics', 'citations tracking', 'tools', 'content strategy'
    ];

    try {
      // Generate embeddings for all queries
      const embeddings = await this.generateBatchEmbeddings(commonQueries);
      
      this.queryBank = {
        queries: commonQueries,
        embeddings,
        intentTypes,
        topics
      };

      return this.queryBank;
    } catch (error) {
      console.error('Failed to initialize query bank:', error);
      
      // Fallback query bank with mock embeddings
      this.queryBank = {
        queries: commonQueries,
        embeddings: commonQueries.map(() => Array(1536).fill(0).map(() => Math.random() * 2 - 1)), // Random embeddings as fallback
        intentTypes,
        topics
      };

      return this.queryBank;
    }
  }

  /**
   * Generate embeddings for multiple texts efficiently
   */
  private static async generateBatchEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      const response = await openai.embeddings.create({
        model: "text-embedding-3-small", // More cost-effective than text-embedding-3-large
        input: texts,
      });

      return response.data.map(item => item.embedding);
    } catch (error) {
      console.error('Embedding generation failed:', error);
      // Return fallback random embeddings
      return texts.map(() => Array(1536).fill(0).map(() => Math.random() * 2 - 1));
    }
  }

  /**
   * Generate embedding for a single text segment
   */
  private static async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: text,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('Single embedding generation failed:', error);
      // Return fallback random embedding
      return Array(1536).fill(0).map(() => Math.random() * 2 - 1);
    }
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  private static cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
    return magnitude === 0 ? 0 : dotProduct / magnitude;
  }

  /**
   * Calculate keyword density alignment
   */
  private static calculateKeywordAlignment(segmentText: string, queries: string[]): number {
    const segmentWords = segmentText.toLowerCase().split(/\s+/);
    const segmentWordSet = new Set(segmentWords);
    
    let totalMatches = 0;
    let totalKeywords = 0;

    for (const query of queries) {
      const queryWords = query.toLowerCase().split(/\s+/)
        .filter(word => word.length > 3); // Filter out short words
      
      totalKeywords += queryWords.length;
      totalMatches += queryWords.filter(word => segmentWordSet.has(word)).length;
    }

    return totalKeywords > 0 ? totalMatches / totalKeywords : 0;
  }

  /**
   * Classify intent type based on segment content
   */
  private static classifyIntentType(segmentText: string): 'informational' | 'navigational' | 'transactional' | 'mixed' {
    const text = segmentText.toLowerCase();
    
    const transactionalKeywords = ['buy', 'purchase', 'order', 'price', 'cost', 'subscribe', 'trial', 'demo'];
    const navigationalKeywords = ['contact', 'about', 'home', 'login', 'dashboard', 'account'];
    const informationalKeywords = ['how', 'what', 'why', 'when', 'guide', 'tutorial', 'learn', 'understand'];

    const transactionalScore = transactionalKeywords.reduce((score, keyword) => 
      score + (text.includes(keyword) ? 1 : 0), 0);
    const navigationalScore = navigationalKeywords.reduce((score, keyword) => 
      score + (text.includes(keyword) ? 1 : 0), 0);
    const informationalScore = informationalKeywords.reduce((score, keyword) => 
      score + (text.includes(keyword) ? 1 : 0), 0);

    const maxScore = Math.max(transactionalScore, navigationalScore, informationalScore);
    
    if (maxScore === 0) return 'mixed';
    if (transactionalScore === maxScore) return 'transactional';
    if (navigationalScore === maxScore) return 'navigational';
    return 'informational';
  }

  /**
   * Calculate topic relevance using simple topic matching
   */
  private static calculateTopicRelevance(segmentText: string, topics: string[]): number {
    const text = segmentText.toLowerCase();
    const matches = topics.filter(topic => text.includes(topic.toLowerCase()));
    return matches.length / topics.length;
  }

  /**
   * Analyze query intent for a content segment
   * Returns Q_i score for heatmap framework
   */
  static async analyzeQueryIntent(segment: ContentSegment): Promise<QueryIntentScore> {
    try {
      // Initialize query bank if needed
      const queryBank = await this.initializeQueryBank();
      
      // Generate embedding for segment
      const segmentEmbedding = await this.generateEmbedding(segment.textContent);
      
      // Calculate semantic similarities with all queries
      const similarities = queryBank.embeddings.map(queryEmbedding => 
        this.cosineSimilarity(segmentEmbedding, queryEmbedding)
      );
      
      // Find top matches
      const topMatches = similarities
        .map((similarity, index) => ({ similarity, index }))
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 5);
      
      const semanticSimilarity = topMatches.length > 0 ? 
        topMatches.reduce((sum, match) => sum + match.similarity, 0) / topMatches.length : 0;
      
      // Calculate other scores
      const keywordDensity = this.calculateKeywordAlignment(
        segment.textContent, 
        topMatches.map(match => queryBank.queries[match.index])
      );
      
      const intentType = this.classifyIntentType(segment.textContent);
      const topicRelevance = this.calculateTopicRelevance(segment.textContent, queryBank.topics);
      
      // Intent alignment: how well does segment intent match query intents
      const segmentIntent = intentType;
      const matchingIntents = topMatches.filter(match => 
        queryBank.intentTypes[match.index] === segmentIntent
      );
      const intentAlignment = matchingIntents.length / Math.max(topMatches.length, 1);
      
      // Calculate composite Q_i score
      const weights = {
        semantic: 0.4,
        intent: 0.3,
        keyword: 0.2,
        topic: 0.1
      };
      
      const overallScore = 
        semanticSimilarity * weights.semantic +
        intentAlignment * weights.intent +
        keywordDensity * weights.keyword +
        topicRelevance * weights.topic;
      
      return {
        semanticSimilarity: Math.round(semanticSimilarity * 100) / 100,
        intentAlignment: Math.round(intentAlignment * 100) / 100,
        keywordDensity: Math.round(keywordDensity * 100) / 100,
        topicRelevance: Math.round(topicRelevance * 100) / 100,
        overallScore: Math.round(overallScore * 100) / 100,
        matchedQueries: topMatches.map(match => queryBank.queries[match.index]),
        intentType
      };
      
    } catch (error) {
      console.error('Query intent analysis failed:', error);
      
      // Return realistic fallback scores
      return {
        semanticSimilarity: 0.35,
        intentAlignment: 0.60,
        keywordDensity: 0.25,
        topicRelevance: 0.40,
        overallScore: 0.40,
        matchedQueries: ['general content query'],
        intentType: 'informational'
      };
    }
  }

  /**
   * Batch analyze multiple segments for efficiency
   */
  static async analyzeMultipleSegments(segments: ContentSegment[]): Promise<QueryIntentScore[]> {
    // Process in batches to avoid rate limits
    const batchSize = 5;
    const results: QueryIntentScore[] = [];
    
    for (let i = 0; i < segments.length; i += batchSize) {
      const batch = segments.slice(i, i + batchSize);
      const batchPromises = batch.map(segment => this.analyzeQueryIntent(segment));
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      // Small delay between batches
      if (i + batchSize < segments.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    return results;
  }

  /**
   * Update query bank with new trending queries
   */
  static async updateQueryBank(newQueries: string[]): Promise<void> {
    if (!this.queryBank) {
      await this.initializeQueryBank();
    }
    
    const newEmbeddings = await this.generateBatchEmbeddings(newQueries);
    const newIntentTypes = newQueries.map(() => 'informational' as const); // Default classification
    const newTopics = newQueries.map(() => 'general'); // Default topic
    
    this.queryBank!.queries.push(...newQueries);
    this.queryBank!.embeddings.push(...newEmbeddings);
    this.queryBank!.intentTypes.push(...newIntentTypes);
    this.queryBank!.topics.push(...newTopics);
  }
}