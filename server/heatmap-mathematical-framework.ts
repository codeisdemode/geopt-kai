/**
 * Heatmap Mathematical Framework
 * Implements the complete segment-level scoring system for AI visibility heatmaps
 * Combines all analyzed scores: V_i, E_i, S_i, Q_i, F_i, A_i, T_i
 */

import { QueryIntentAnalyzer, QueryIntentScore, ContentSegment } from './query-intent-analyzer';
import { SchemaAlignmentAnalyzer, SchemaAlignmentScore, ContentSegmentForSchema } from './schema-alignment-analyzer';
import { FormatSignalAnalyzer, FormatSignalScore, ContentSegmentForFormat } from './format-signal-analyzer';
import { ContentFreshnessAnalyzer } from './content-freshness-analyzer';
import { Element } from 'domhandler';
import { AIVisibilityAnalyzer } from './ai-visibility-metrics';
import * as cheerio from 'cheerio';

export interface FeatureVector {
  V_i: number; // AI Visibility Score (0-1)
  E_i: number; // E-E-A-T Score (0-1)
  S_i: number; // Schema Alignment Score (0-1)
  Q_i: number; // Query Intent Match Score (0-1)
  F_i: number; // Freshness Score (0-1)
  A_i: number; // Authority Signal Score (0-1)
  T_i: number; // Format Signal Score (0-1)
}

export interface WeightVector {
  w_V: number; // Weight for AI Visibility
  w_E: number; // Weight for E-E-A-T
  w_S: number; // Weight for Schema Alignment
  w_Q: number; // Weight for Query Intent
  w_F: number; // Weight for Freshness
  w_A: number; // Weight for Authority
  w_T: number; // Weight for Format Signal
}

export interface ContentSegmentComplete {
  id: string;
  domPath: string;
  textContent: string;
  htmlContent: string;
  elementType: string;
  headingLevel?: number;
  featureVector: FeatureVector;
  saliencyScore: number;
  competitiveDelta?: number;
  heatmapColor: string;
  heatmapIntensity: number; // 0-1
  recommendations: SegmentRecommendation[];
}

export interface SegmentRecommendation {
  type: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  expectedImprovement: number;
  focusArea: 'visibility' | 'authority' | 'freshness' | 'structure' | 'format';
}

export interface HeatmapAnalysisResult {
  websiteId: number;
  websiteUrl: string;
  analysisDate: Date;
  segments: ContentSegmentComplete[];
  overallSaliency: number;
  competitiveAdvantage?: number;
  recommendations: GlobalRecommendation[];
  heatmapThresholds: HeatmapThresholds;
  distributionStats: DistributionStats;
}

export interface HeatmapThresholds {
  excellent: number; // > 0.8 = red (high visibility)
  good: number;     // 0.6-0.8 = orange
  fair: number;     // 0.4-0.6 = yellow
  poor: number;     // < 0.4 = blue (low visibility)
}

export interface DistributionStats {
  meanSaliency: number;
  medianSaliency: number;
  standardDeviation: number;
  topPerformingSegments: number;
  underperformingSegments: number;
}

export interface GlobalRecommendation {
  category: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  affectedSegments: number;
  potentialImpact: number;
  implementation: string;
}

export class HeatmapMathematicalFramework {
  
  // Default weight vector optimized for AI visibility
  private static readonly DEFAULT_WEIGHTS: WeightVector = {
    w_V: 0.25, // AI Visibility - highest weight
    w_Q: 0.20, // Query Intent - second highest for relevance
    w_F: 0.15, // Freshness - important for AI systems
    w_E: 0.15, // E-E-A-T - authority matters
    w_T: 0.10, // Format Signal - structure optimization
    w_S: 0.10, // Schema Alignment - technical optimization
    w_A: 0.05  // Authority Signal - often correlated with E-E-A-T
  };

  // Heatmap color thresholds
  private static readonly HEATMAP_THRESHOLDS: HeatmapThresholds = {
    excellent: 0.80, // Red - high AI visibility
    good: 0.60,      // Orange - moderate visibility
    fair: 0.40,      // Yellow - needs improvement
    poor: 0.20       // Blue - poor visibility
  };

  /**
   * Main analysis function - processes entire webpage into heatmap
   */
  static async analyzeWebpageForHeatmap(
    websiteId: number,
    websiteUrl: string,
    htmlContent: string,
    customWeights?: Partial<WeightVector>
  ): Promise<HeatmapAnalysisResult> {
    try {
      // Combine default weights with custom weights
      const weights = { ...this.DEFAULT_WEIGHTS, ...customWeights };
      
      // Segment the webpage content
      const segments = this.segmentWebpageContent(htmlContent);
      
      // Analyze each segment to build complete feature vectors
      const analyzedSegments = await this.analyzeAllSegments(segments, websiteUrl);
      
      // Calculate saliency scores for each segment
      const segmentsWithSaliency = this.calculateSaliencyScores(analyzedSegments, weights);
      
      // Generate heatmap colors and intensities
      const segmentsWithHeatmap = this.applyHeatmapVisualization(segmentsWithSaliency);
      
      // Calculate distribution statistics
      const distributionStats = this.calculateDistributionStats(segmentsWithHeatmap);
      
      // Generate recommendations
      const recommendations = this.generateGlobalRecommendations(segmentsWithHeatmap);
      
      // Calculate overall metrics
      const overallSaliency = this.calculateOverallSaliency(segmentsWithHeatmap);
      
      return {
        websiteId,
        websiteUrl,
        analysisDate: new Date(),
        segments: segmentsWithHeatmap,
        overallSaliency,
        recommendations,
        heatmapThresholds: this.HEATMAP_THRESHOLDS,
        distributionStats
      };
      
    } catch (error) {
      console.error('Heatmap analysis failed:', error);
      throw new Error(`Failed to analyze webpage for heatmap: ${(error as Error).message}`);
    }
  }

  /**
   * Segment webpage content into analyzable chunks
   */
  private static segmentWebpageContent(htmlContent: string): ContentSegmentComplete[] {
    const $ = cheerio.load(htmlContent);
    const segments: ContentSegmentComplete[] = [];
    let segmentId = 1;
    
    console.log('Starting content segmentation, HTML length:', htmlContent.length);
    console.log('First 200 chars of HTML:', htmlContent.substring(0, 200));
    
    // If HTML is very simple, create a fallback segment from the main content
    if (htmlContent.length < 100) {
      const textContent = $.text().trim();
      if (textContent.length > 10) {
        console.log('Creating fallback segment from simple HTML');
        segments.push({
          id: `segment_${segmentId++}`,
          domPath: 'body',
          textContent,
          htmlContent,
          elementType: 'content',
          featureVector: this.getInitialFeatureVector(),
          saliencyScore: 0,
          heatmapColor: '#cccccc',
          heatmapIntensity: 0,
          recommendations: []
        });
      }
    }
    
    // Define content selectors for segmentation
    const contentSelectors = [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', // Headings
      'p', // Paragraphs
      'ul', 'ol', // Lists
      'table', // Tables
      'article', 'section', // Semantic blocks
      '.content', '.main', '.post', // Common content classes
      '[itemscope]' // Schema.org structured data
    ];
    
    // Process each content element
    contentSelectors.forEach(selector => {
      const elements = $(selector);
      console.log(`Selector "${selector}" found ${elements.length} elements`);
      
      elements.each((_, element) => {
        const $elem = $(element);
        const textContent = $elem.text().trim();
        
        console.log(`Processing element: "${textContent.substring(0, 100)}..." (length: ${textContent.length})`);
        
        // Skip empty or very short content (reduced threshold for testing)
        if (textContent.length < 5) {
          console.log('Skipping: too short');
          return;
        }
        
        // Skip if already processed (nested elements)
        const domPath = this.generateDOMPath($elem);
        if (segments.some(s => domPath.startsWith(s.domPath))) {
          console.log('Skipping: already processed nested element');
          return;
        }
        
        const htmlContent = $elem.html() || '';
        const elementType = (element as any)?.tagName?.toLowerCase() || 'unknown';
        const headingLevel = elementType.match(/^h(\d)$/) ? parseInt(elementType.charAt(1)) : undefined;
        
        segments.push({
          id: `segment_${segmentId++}`,
          domPath,
          textContent,
          htmlContent,
          elementType,
          headingLevel,
          featureVector: this.getInitialFeatureVector(),
          saliencyScore: 0,
          heatmapColor: '#cccccc',
          heatmapIntensity: 0,
          recommendations: []
        });
        
        console.log(`Added segment ${segmentId - 1}: ${textContent.substring(0, 50)}...`);
      });
    });
    
    console.log(`Content segmentation complete. Found ${segments.length} segments`);
    return segments.slice(0, 50); // Limit to 50 segments for performance
  }

  /**
   * Generate DOM path for element identification
   */
  private static generateDOMPath($elem: cheerio.Cheerio<any>): string {
    const path: string[] = [];
    let current = $elem;
    
    while (current.length && current.prop('tagName')) {
      const tagName = current.prop('tagName')?.toLowerCase() || 'div';
      const className = current.attr('class');
      const id = current.attr('id');
      
      let selector = tagName;
      if (id) {
        selector += `#${id}`;
      } else if (className) {
        selector += `.${className.split(' ')[0]}`;
      }
      
      path.unshift(selector);
      current = current.parent();
      
      if (path.length > 5) break; // Limit depth
    }
    
    return path.join(' > ');
  }

  /**
   * Analyze all segments to build complete feature vectors
   */
  private static async analyzeAllSegments(
    segments: ContentSegmentComplete[],
    websiteUrl: string
  ): Promise<ContentSegmentComplete[]> {
    const results: ContentSegmentComplete[] = [];
    
    // Process segments in batches to avoid overwhelming APIs
    const batchSize = 5;
    
    for (let i = 0; i < segments.length; i += batchSize) {
      const batch = segments.slice(i, i + batchSize);
      const batchPromises = batch.map(async (segment) => {
        try {
          // Analyze Query Intent (Q_i)
          const queryAnalysis = await QueryIntentAnalyzer.analyzeQueryIntent({
            id: segment.id,
            domPath: segment.domPath,
            textContent: segment.textContent,
            elementType: segment.elementType,
            headingLevel: segment.headingLevel
          });
          
          // Analyze Schema Alignment (S_i)
          const schemaAnalysis = await SchemaAlignmentAnalyzer.analyzeSchemaAlignment({
            id: segment.id,
            domPath: segment.domPath,
            textContent: segment.textContent,
            htmlContent: segment.htmlContent,
            elementType: segment.elementType,
            headingLevel: segment.headingLevel
          });
          
          // Analyze Format Signals (T_i)
          const formatAnalysis = await FormatSignalAnalyzer.analyzeFormatSignals({
            id: segment.id,
            domPath: segment.domPath,
            textContent: segment.textContent,
            htmlContent: segment.htmlContent,
            elementType: segment.elementType,
            headingLevel: segment.headingLevel
          });
          
          // Calculate other scores
          const featureVector = await this.buildCompleteFeatureVector(
            segment,
            queryAnalysis,
            schemaAnalysis,
            formatAnalysis,
            websiteUrl
          );
          
          // Generate segment-specific recommendations
          const recommendations = this.generateSegmentRecommendations(
            queryAnalysis,
            schemaAnalysis,
            formatAnalysis
          );
          
          return {
            ...segment,
            featureVector,
            recommendations
          };
          
        } catch (error) {
          console.error(`Failed to analyze segment ${segment.id}:`, error);
          return {
            ...segment,
            featureVector: this.getBaselineFeatureVector(),
            recommendations: []
          };
        }
      });
      
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      // Small delay between batches
      if (i + batchSize < segments.length) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    
    return results;
  }

  /**
   * Build complete feature vector from all analyses
   */
  private static async buildCompleteFeatureVector(
    segment: ContentSegmentComplete,
    queryAnalysis: QueryIntentScore,
    schemaAnalysis: SchemaAlignmentScore,
    formatAnalysis: FormatSignalScore,
    websiteUrl: string
  ): Promise<FeatureVector> {
    // Q_i: Query Intent Match Score
    const Q_i = queryAnalysis.overallScore;
    
    // S_i: Schema Alignment Score
    const S_i = schemaAnalysis.overallScore;
    
    // T_i: Format Signal Score
    const T_i = formatAnalysis.overallScore;
    
    // V_i: AI Visibility Score (estimated based on content quality)
    const V_i = this.estimateAIVisibility(segment, queryAnalysis, formatAnalysis);
    
    // E_i: E-E-A-T Score (estimated based on content characteristics)
    const E_i = this.estimateEEATScore(segment, schemaAnalysis);
    
    // F_i: Freshness Score (decay function)
    const F_i = await this.calculateFreshnessScore(segment);
    
    // A_i: Authority Signal Score (estimated)
    const A_i = this.estimateAuthorityScore(segment, schemaAnalysis);
    
    return { V_i, E_i, S_i, Q_i, F_i, A_i, T_i };
  }

  /**
   * Calculate saliency scores using weighted feature vectors
   */
  private static calculateSaliencyScores(
    segments: ContentSegmentComplete[],
    weights: WeightVector
  ): ContentSegmentComplete[] {
    return segments.map(segment => {
      const { V_i, E_i, S_i, Q_i, F_i, A_i, T_i } = segment.featureVector;
      
      // Saliency(s_i) = w⃗ · x_i⃗
      const saliencyScore = 
        weights.w_V * V_i +
        weights.w_E * E_i +
        weights.w_S * S_i +
        weights.w_Q * Q_i +
        weights.w_F * F_i +
        weights.w_A * A_i +
        weights.w_T * T_i;
      
      return {
        ...segment,
        saliencyScore: Math.round(saliencyScore * 100) / 100
      };
    });
  }

  /**
   * Apply heatmap visualization (colors and intensities)
   */
  private static applyHeatmapVisualization(segments: ContentSegmentComplete[]): ContentSegmentComplete[] {
    return segments.map(segment => {
      const score = segment.saliencyScore;
      let color: string;
      let intensity: number;
      
      if (score >= this.HEATMAP_THRESHOLDS.excellent) {
        color = '#ff4444'; // Red - excellent
        intensity = 0.9;
      } else if (score >= this.HEATMAP_THRESHOLDS.good) {
        color = '#ff8800'; // Orange - good
        intensity = 0.7;
      } else if (score >= this.HEATMAP_THRESHOLDS.fair) {
        color = '#ffcc00'; // Yellow - fair
        intensity = 0.5;
      } else {
        color = '#4488ff'; // Blue - needs improvement
        intensity = 0.3;
      }
      
      return {
        ...segment,
        heatmapColor: color,
        heatmapIntensity: intensity
      };
    });
  }

  /**
   * Helper methods for individual score calculations
   */
  private static estimateAIVisibility(
    segment: ContentSegmentComplete,
    queryAnalysis: QueryIntentScore,
    formatAnalysis: FormatSignalScore
  ): number {
    // Combine query relevance and format preference
    const baseScore = (queryAnalysis.semanticSimilarity + formatAnalysis.aiPreferredStructure) / 2;
    
    // Boost for high-visibility content types
    let boost = 0;
    if (segment.elementType.includes('h1')) boost += 0.2;
    if (segment.elementType.includes('h2')) boost += 0.1;
    if (segment.textContent.includes('?')) boost += 0.1; // FAQ content
    
    return Math.min(1, baseScore + boost);
  }

  private static estimateEEATScore(segment: ContentSegmentComplete, schemaAnalysis: SchemaAlignmentScore): number {
    let score = 0.5; // Base score
    
    // Boost for authority indicators
    if (segment.textContent.toLowerCase().includes('author')) score += 0.1;
    if (segment.textContent.toLowerCase().includes('expert')) score += 0.1;
    if (segment.textContent.toLowerCase().includes('source')) score += 0.1;
    if (schemaAnalysis.detectedSchemas.some(s => s.type === 'Organization')) score += 0.2;
    
    return Math.min(1, score);
  }

  private static async calculateFreshnessScore(segment: ContentSegmentComplete): Promise<number> {
    // Simplified freshness calculation
    // In a real implementation, this would check actual content dates
    const textLength = segment.textContent.length;
    const hasDateIndicators = segment.textContent.match(/\d{4}|\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i);
    
    let freshness = 0.7; // Default freshness
    if (hasDateIndicators) freshness = 0.8;
    if (textLength > 500) freshness += 0.1; // Substantial content
    
    return Math.min(1, freshness);
  }

  private static estimateAuthorityScore(segment: ContentSegmentComplete, schemaAnalysis: SchemaAlignmentScore): number {
    let score = 0.6; // Base authority
    
    // Schema markup indicates authority
    if (schemaAnalysis.detectedSchemas.length > 0) score += 0.2;
    
    // Content depth indicates authority
    if (segment.textContent.length > 300) score += 0.1;
    if (segment.textContent.includes('research') || segment.textContent.includes('study')) score += 0.1;
    
    return Math.min(1, score);
  }

  private static getInitialFeatureVector(): FeatureVector {
    return { V_i: 0, E_i: 0, S_i: 0, Q_i: 0, F_i: 0, A_i: 0, T_i: 0 };
  }

  private static getBaselineFeatureVector(): FeatureVector {
    return { V_i: 0.5, E_i: 0.6, S_i: 0.4, Q_i: 0.5, F_i: 0.7, A_i: 0.6, T_i: 0.6 };
  }

  /**
   * Calculate distribution statistics
   */
  private static calculateDistributionStats(segments: ContentSegmentComplete[]): DistributionStats {
    const scores = segments.map(s => s.saliencyScore);
    const sorted = scores.sort((a, b) => a - b);
    
    const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    const median = sorted[Math.floor(sorted.length / 2)];
    
    const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
    const standardDeviation = Math.sqrt(variance);
    
    const topPerforming = scores.filter(s => s >= this.HEATMAP_THRESHOLDS.good).length;
    const underperforming = scores.filter(s => s < this.HEATMAP_THRESHOLDS.fair).length;
    
    return {
      meanSaliency: Math.round(mean * 100) / 100,
      medianSaliency: Math.round(median * 100) / 100,
      standardDeviation: Math.round(standardDeviation * 100) / 100,
      topPerformingSegments: topPerforming,
      underperformingSegments: underperforming
    };
  }

  /**
   * Generate segment-specific recommendations
   */
  private static generateSegmentRecommendations(
    queryAnalysis: QueryIntentScore,
    schemaAnalysis: SchemaAlignmentScore,
    formatAnalysis: FormatSignalScore
  ): SegmentRecommendation[] {
    const recommendations: SegmentRecommendation[] = [];
    
    // Query intent recommendations
    if (queryAnalysis.overallScore < 0.6) {
      recommendations.push({
        type: 'Improve Query Relevance',
        priority: 'high',
        description: 'Optimize content to better match AI query patterns',
        expectedImprovement: 0.3,
        focusArea: 'visibility'
      });
    }
    
    // Schema recommendations
    if (schemaAnalysis.overallScore < 0.5) {
      recommendations.push({
        type: 'Add Schema Markup',
        priority: 'medium',
        description: 'Implement structured data for better AI understanding',
        expectedImprovement: 0.25,
        focusArea: 'structure'
      });
    }
    
    // Format recommendations
    if (formatAnalysis.overallScore < 0.6) {
      recommendations.push({
        type: 'Improve Content Format',
        priority: 'medium',
        description: 'Structure content in AI-preferred formats (FAQ, lists, etc.)',
        expectedImprovement: 0.2,
        focusArea: 'format'
      });
    }
    
    return recommendations.sort((a, b) => b.expectedImprovement - a.expectedImprovement);
  }

  /**
   * Generate global recommendations
   */
  private static generateGlobalRecommendations(segments: ContentSegmentComplete[]): GlobalRecommendation[] {
    const recommendations: GlobalRecommendation[] = [];
    
    // Analyze common issues across segments
    const lowScoreSegments = segments.filter(s => s.saliencyScore < this.HEATMAP_THRESHOLDS.fair);
    const schemaIssues = segments.filter(s => s.featureVector.S_i < 0.5);
    const formatIssues = segments.filter(s => s.featureVector.T_i < 0.6);
    
    if (lowScoreSegments.length > segments.length * 0.5) {
      recommendations.push({
        category: 'Overall AI Optimization',
        priority: 'critical',
        description: 'More than 50% of content segments have low AI visibility scores',
        affectedSegments: lowScoreSegments.length,
        potentialImpact: 0.4,
        implementation: 'Focus on query relevance and content structure improvements'
      });
    }
    
    if (schemaIssues.length > segments.length * 0.3) {
      recommendations.push({
        category: 'Schema Implementation',
        priority: 'high',
        description: 'Significant opportunity to improve structured data coverage',
        affectedSegments: schemaIssues.length,
        potentialImpact: 0.25,
        implementation: 'Add JSON-LD schema markup to key content sections'
      });
    }
    
    return recommendations.sort((a, b) => b.potentialImpact - a.potentialImpact);
  }

  /**
   * Calculate overall saliency
   */
  private static calculateOverallSaliency(segments: ContentSegmentComplete[]): number {
    const scores = segments.map(s => s.saliencyScore);
    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  /**
   * Compare with competitor (for competitive analysis)
   */
  static async calculateCompetitiveDifferential(
    ourSegments: ContentSegmentComplete[],
    competitorSegments: ContentSegmentComplete[]
  ): Promise<ContentSegmentComplete[]> {
    // Align segments by content similarity (simplified approach)
    return ourSegments.map((segment, index) => {
      const competitorSegment = competitorSegments[index]; // Simplified alignment
      const delta = competitorSegment ? 
        segment.saliencyScore - competitorSegment.saliencyScore : 0;
      
      return {
        ...segment,
        competitiveDelta: Math.round(delta * 100) / 100
      };
    });
  }
}