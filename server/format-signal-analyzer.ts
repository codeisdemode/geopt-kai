/**
 * Format Signal Analyzer
 * Calculates T_i score for AI-preferred content formats
 * Detects Q&A blocks, lists, tables, and other AI-friendly structures
 */

import * as cheerio from 'cheerio';
import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface FormatSignalScore {
  aiPreferredStructure: number; // 0-1, weight for AI-friendly formats
  readabilityScore: number; // 0-1, content readability
  headingHierarchy: number; // 0-1, proper heading structure
  multimediaOptimization: number; // 0-1, alt text, captions, etc.
  overallScore: number; // T_i composite score
  detectedFormats: DetectedFormat[];
  structuralAnalysis: StructuralAnalysis;
  recommendations: FormatRecommendation[];
}

export interface DetectedFormat {
  type: 'faq' | 'list' | 'table' | 'steps' | 'definition' | 'summary' | 'comparison' | 'paragraph' | 'code';
  aiPreference: number; // 0-1, how much AI systems favor this format
  quality: number; // 0-1, how well implemented this format is
  location: string;
  elementCount: number;
  optimizationScore: number;
}

export interface StructuralAnalysis {
  headingStructure: {
    levels: number[];
    properHierarchy: boolean;
    missingLevels: number[];
    score: number;
  };
  contentFlow: {
    logicalOrder: boolean;
    transitionQuality: number;
    coherenceScore: number;
  };
  accessibility: {
    altTextCoverage: number;
    ariaLabels: boolean;
    semanticHtml: boolean;
    score: number;
  };
  aiReadiness: {
    structuredContent: number;
    clearAnswers: number;
    contextClarity: number;
    score: number;
  };
}

export interface FormatRecommendation {
  type: string;
  priority: 'high' | 'medium' | 'low';
  description: string;
  implementation: string;
  expectedImprovement: number; // 0-1
  aiVisibilityImpact: string;
}

export interface ContentSegmentForFormat {
  id: string;
  domPath: string;
  textContent: string;
  htmlContent: string;
  elementType: string;
  headingLevel?: number;
}

export class FormatSignalAnalyzer {
  
  // AI preference weights for different content formats
  private static readonly AI_FORMAT_PREFERENCES = {
    'faq': 0.95, // Q&A format is highly preferred by AI
    'list': 0.90, // Bulleted/numbered lists are easy to parse
    'table': 0.85, // Structured data in tables
    'steps': 0.92, // Step-by-step instructions
    'definition': 0.88, // Clear definitions and explanations
    'summary': 0.85, // Concise summaries
    'comparison': 0.80, // Comparison charts/content
    'code': 0.75, // Code blocks (for technical content)
    'paragraph': 0.60, // Standard paragraphs (baseline)
  };

  // Readability scoring thresholds (Flesch-Kincaid equivalent)
  private static readonly READABILITY_THRESHOLDS = {
    excellent: 90, // Very easy to read
    good: 80,     // Easy to read  
    fair: 70,     // Fairly easy to read
    poor: 60,     // Standard
    difficult: 30 // Difficult
  };

  /**
   * Analyze format signals for a content segment
   */
  static async analyzeFormatSignals(segment: ContentSegmentForFormat): Promise<FormatSignalScore> {
    try {
      const $ = cheerio.load(segment.htmlContent);
      
      // Detect AI-preferred formats
      const detectedFormats = this.detectContentFormats($, segment);
      
      // Analyze structural elements
      const structuralAnalysis = this.analyzeStructure($, segment);
      
      // Calculate component scores
      const aiPreferredStructure = this.calculateAIPreferenceScore(detectedFormats);
      const readabilityScore = await this.calculateReadabilityScore(segment.textContent);
      const headingHierarchy = structuralAnalysis.headingStructure.score;
      const multimediaOptimization = structuralAnalysis.accessibility.score;
      
      // Generate recommendations
      const recommendations = this.generateFormatRecommendations(detectedFormats, structuralAnalysis);
      
      // Calculate composite T_i score
      const weights = {
        aiStructure: 0.35,
        readability: 0.25,
        hierarchy: 0.20,
        multimedia: 0.20
      };
      
      const overallScore = 
        aiPreferredStructure * weights.aiStructure +
        readabilityScore * weights.readability +
        headingHierarchy * weights.hierarchy +
        multimediaOptimization * weights.multimedia;
      
      return {
        aiPreferredStructure: Math.round(aiPreferredStructure * 100) / 100,
        readabilityScore: Math.round(readabilityScore * 100) / 100,
        headingHierarchy: Math.round(headingHierarchy * 100) / 100,
        multimediaOptimization: Math.round(multimediaOptimization * 100) / 100,
        overallScore: Math.round(overallScore * 100) / 100,
        detectedFormats,
        structuralAnalysis,
        recommendations
      };
      
    } catch (error) {
      console.error('Format signal analysis failed:', error);
      
      // Return baseline scores
      return {
        aiPreferredStructure: 0.60,
        readabilityScore: 0.70,
        headingHierarchy: 0.65,
        multimediaOptimization: 0.50,
        overallScore: 0.61,
        detectedFormats: [],
        structuralAnalysis: this.getBaselineStructuralAnalysis(),
        recommendations: []
      };
    }
  }

  /**
   * Detect AI-preferred content formats in HTML
   */
  private static detectContentFormats($: cheerio.CheerioAPI, segment: ContentSegmentForFormat): DetectedFormat[] {
    const formats: DetectedFormat[] = [];
    
    // Detect FAQ format
    const faqIndicators = $('*').filter((_, elem) => {
      const text = $(elem).text().toLowerCase();
      return text.includes('question') || text.includes('answer') || 
             text.includes('q:') || text.includes('a:') ||
             text.includes('faq') || text.includes('frequently asked');
    });
    
    if (faqIndicators.length > 0) {
      formats.push({
        type: 'faq',
        aiPreference: this.AI_FORMAT_PREFERENCES.faq,
        quality: this.assessFAQQuality($, faqIndicators),
        location: 'FAQ elements detected',
        elementCount: faqIndicators.length,
        optimizationScore: this.calculateFormatOptimization($, 'faq')
      });
    }
    
    // Detect lists
    const lists = $('ul, ol');
    if (lists.length > 0) {
      formats.push({
        type: 'list',
        aiPreference: this.AI_FORMAT_PREFERENCES.list,
        quality: this.assessListQuality($, lists),
        location: `${lists.length} list(s) found`,
        elementCount: lists.length,
        optimizationScore: this.calculateFormatOptimization($, 'list')
      });
    }
    
    // Detect tables
    const tables = $('table');
    if (tables.length > 0) {
      formats.push({
        type: 'table',
        aiPreference: this.AI_FORMAT_PREFERENCES.table,
        quality: this.assessTableQuality($, tables),
        location: `${tables.length} table(s) found`,
        elementCount: tables.length,
        optimizationScore: this.calculateFormatOptimization($, 'table')
      });
    }
    
    // Detect step-by-step content
    const stepIndicators = $('*').filter((_, elem) => {
      const text = $(elem).text().toLowerCase();
      return text.match(/step \d+/) || text.match(/\d+\./) || 
             text.includes('first') || text.includes('next') || text.includes('finally');
    });
    
    if (stepIndicators.length >= 2) {
      formats.push({
        type: 'steps',
        aiPreference: this.AI_FORMAT_PREFERENCES.steps,
        quality: this.assessStepsQuality($, stepIndicators),
        location: 'Step-by-step content detected',
        elementCount: stepIndicators.length,
        optimizationScore: this.calculateFormatOptimization($, 'steps')
      });
    }
    
    // Detect definition content
    const definitionIndicators = $('*').filter((_, elem) => {
      const text = $(elem).text().toLowerCase();
      return text.includes('definition') || text.includes('meaning') || 
             text.includes('is defined as') || text.includes('refers to');
    });
    
    if (definitionIndicators.length > 0) {
      formats.push({
        type: 'definition',
        aiPreference: this.AI_FORMAT_PREFERENCES.definition,
        quality: this.assessDefinitionQuality($, definitionIndicators),
        location: 'Definition content detected',
        elementCount: definitionIndicators.length,
        optimizationScore: this.calculateFormatOptimization($, 'definition')
      });
    }
    
    // Detect code blocks
    const codeBlocks = $('code, pre, .highlight, .code-block');
    if (codeBlocks.length > 0) {
      formats.push({
        type: 'code',
        aiPreference: this.AI_FORMAT_PREFERENCES.code,
        quality: this.assessCodeQuality($, codeBlocks),
        location: `${codeBlocks.length} code block(s) found`,
        elementCount: codeBlocks.length,
        optimizationScore: this.calculateFormatOptimization($, 'code')
      });
    }
    
    // Default to paragraph format if no special formats detected
    if (formats.length === 0) {
      const paragraphs = $('p');
      formats.push({
        type: 'paragraph',
        aiPreference: this.AI_FORMAT_PREFERENCES.paragraph,
        quality: this.assessParagraphQuality($, paragraphs),
        location: `${paragraphs.length} paragraph(s)`,
        elementCount: paragraphs.length,
        optimizationScore: 0.60
      });
    }
    
    return formats;
  }

  /**
   * Analyze overall structure of content
   */
  private static analyzeStructure($: cheerio.CheerioAPI, segment: ContentSegmentForFormat): StructuralAnalysis {
    // Heading structure analysis
    const headings = $('h1, h2, h3, h4, h5, h6');
    const headingLevels = headings.map((_, elem) => {
      const tagName = $(elem).prop('tagName');
      return parseInt(tagName.charAt(1));
    }).get();
    
    const headingStructure = this.analyzeHeadingHierarchy(headingLevels);
    
    // Content flow analysis
    const contentFlow = this.analyzeContentFlow($);
    
    // Accessibility analysis
    const accessibility = this.analyzeAccessibility($);
    
    // AI readiness analysis
    const aiReadiness = this.analyzeAIReadiness($, segment);
    
    return {
      headingStructure,
      contentFlow,
      accessibility,
      aiReadiness
    };
  }

  /**
   * Calculate AI preference score based on detected formats
   */
  private static calculateAIPreferenceScore(formats: DetectedFormat[]): number {
    if (formats.length === 0) return 0.5;
    
    // Weight by quality and AI preference
    const weightedScore = formats.reduce((sum, format) => {
      return sum + (format.aiPreference * format.quality * format.optimizationScore);
    }, 0);
    
    return Math.min(1, weightedScore / formats.length);
  }

  /**
   * Calculate readability score using simplified algorithm
   */
  private static async calculateReadabilityScore(text: string): Promise<number> {
    try {
      // Simple readability metrics
      const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
      const words = text.split(/\s+/).filter(w => w.length > 0);
      const syllables = words.reduce((count, word) => count + this.countSyllables(word), 0);
      
      if (sentences.length === 0 || words.length === 0) return 0.5;
      
      // Simplified Flesch Reading Ease formula
      const avgWordsPerSentence = words.length / sentences.length;
      const avgSyllablesPerWord = syllables / words.length;
      
      const fleschScore = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
      
      // Convert to 0-1 scale
      return Math.max(0, Math.min(1, fleschScore / 100));
      
    } catch (error) {
      console.error('Readability calculation failed:', error);
      return 0.7; // Default reasonable score
    }
  }

  /**
   * Count syllables in a word (simplified approach)
   */
  private static countSyllables(word: string): number {
    word = word.toLowerCase();
    if (word.length <= 3) return 1;
    
    const vowels = 'aeiouy';
    let count = 0;
    let previousWasVowel = false;
    
    for (let i = 0; i < word.length; i++) {
      const isVowel = vowels.includes(word[i]);
      if (isVowel && !previousWasVowel) {
        count++;
      }
      previousWasVowel = isVowel;
    }
    
    // Silent e
    if (word.endsWith('e')) count--;
    
    return Math.max(1, count);
  }

  /**
   * Assess FAQ content quality
   */
  private static assessFAQQuality($: cheerio.CheerioAPI, elements: cheerio.Cheerio<cheerio.Element>): number {
    let score = 0.5; // Base score
    
    // Check for proper Q&A structure
    let hasQuestions = false;
    let hasAnswers = false;
    
    elements.each((_, elem) => {
      const text = $(elem).text().toLowerCase();
      if (text.includes('?') || text.match(/^q[\s:]/) || text.includes('question')) {
        hasQuestions = true;
      }
      if (text.match(/^a[\s:]/) || text.includes('answer')) {
        hasAnswers = true;
      }
    });
    
    if (hasQuestions) score += 0.25;
    if (hasAnswers) score += 0.25;
    if (hasQuestions && hasAnswers) score += 0.1; // Bonus for both
    
    return Math.min(1, score);
  }

  /**
   * Assess list quality
   */
  private static assessListQuality($: cheerio.CheerioAPI, lists: cheerio.Cheerio<cheerio.Element>): number {
    let totalScore = 0;
    
    lists.each((_, list) => {
      let listScore = 0.5;
      const items = $(list).find('li');
      
      if (items.length >= 3) listScore += 0.2; // Good number of items
      if (items.length >= 5) listScore += 0.1; // Even better
      
      // Check for consistent formatting
      let hasConsistentLength = true;
      const itemLengths = items.map((_, item) => $(item).text().length).get();
      const avgLength = itemLengths.reduce((sum, len) => sum + len, 0) / itemLengths.length;
      
      for (const length of itemLengths) {
        if (Math.abs(length - avgLength) > avgLength * 0.5) {
          hasConsistentLength = false;
          break;
        }
      }
      
      if (hasConsistentLength) listScore += 0.2;
      
      totalScore += Math.min(1, listScore);
    });
    
    return lists.length > 0 ? totalScore / lists.length : 0.5;
  }

  /**
   * Assess table quality
   */
  private static assessTableQuality($: cheerio.CheerioAPI, tables: cheerio.Cheerio<cheerio.Element>): number {
    let totalScore = 0;
    
    tables.each((_, table) => {
      let tableScore = 0.5;
      const rows = $(table).find('tr');
      const headers = $(table).find('th');
      
      if (headers.length > 0) tableScore += 0.3; // Has headers
      if (rows.length >= 3) tableScore += 0.2; // Sufficient data
      
      totalScore += Math.min(1, tableScore);
    });
    
    return tables.length > 0 ? totalScore / tables.length : 0.5;
  }

  /**
   * Assess step-by-step content quality
   */
  private static assessStepsQuality($: cheerio.CheerioAPI, elements: cheerio.Cheerio<cheerio.Element>): number {
    let score = 0.5;
    
    // Check for numbered steps
    let hasNumbering = false;
    let hasSequentialWords = false;
    
    elements.each((_, elem) => {
      const text = $(elem).text().toLowerCase();
      if (text.match(/\d+\./)) hasNumbering = true;
      if (text.includes('first') || text.includes('next') || text.includes('then') || text.includes('finally')) {
        hasSequentialWords = true;
      }
    });
    
    if (hasNumbering) score += 0.3;
    if (hasSequentialWords) score += 0.2;
    
    return Math.min(1, score);
  }

  /**
   * Assess definition content quality
   */
  private static assessDefinitionQuality($: cheerio.CheerioAPI, elements: cheerio.Cheerio<cheerio.Element>): number {
    let score = 0.5;
    
    elements.each((_, elem) => {
      const text = $(elem).text();
      if (text.length > 50) score += 0.1; // Substantial definition
      if (text.includes(':')) score += 0.1; // Proper formatting
    });
    
    return Math.min(1, score);
  }

  /**
   * Assess code quality
   */
  private static assessCodeQuality($: cheerio.CheerioAPI, codeBlocks: cheerio.Cheerio<cheerio.Element>): number {
    let score = 0.5;
    
    codeBlocks.each((_, block) => {
      if ($(block).hasClass('language-') || $(block).attr('data-language')) {
        score += 0.2; // Language specified
      }
      if ($(block).text().length > 20) {
        score += 0.1; // Substantial code
      }
    });
    
    return Math.min(1, score / Math.max(1, codeBlocks.length));
  }

  /**
   * Assess paragraph quality
   */
  private static assessParagraphQuality($: cheerio.CheerioAPI, paragraphs: cheerio.Cheerio<cheerio.Element>): number {
    if (paragraphs.length === 0) return 0.3;
    
    let totalScore = 0;
    
    paragraphs.each((_, p) => {
      const text = $(p).text();
      let pScore = 0.3; // Base score for paragraphs
      
      if (text.length > 100 && text.length < 300) pScore += 0.2; // Good length
      if (text.includes('.') && text.split('.').length > 2) pScore += 0.1; // Multiple sentences
      
      totalScore += pScore;
    });
    
    return Math.min(1, totalScore / paragraphs.length);
  }

  /**
   * Calculate format-specific optimization score
   */
  private static calculateFormatOptimization($: cheerio.CheerioAPI, formatType: string): number {
    // Basic optimization scoring based on HTML structure
    let score = 0.6; // Base score
    
    switch (formatType) {
      case 'faq':
        if ($('[itemtype*="FAQPage"]').length > 0) score += 0.3;
        if ($('[itemtype*="Question"]').length > 0) score += 0.1;
        break;
      case 'list':
        if ($('ul[role="list"], ol[role="list"]').length > 0) score += 0.2;
        break;
      case 'table':
        if ($('table[role="table"]').length > 0) score += 0.2;
        if ($('th[scope]').length > 0) score += 0.2;
        break;
      case 'steps':
        if ($('[itemtype*="HowTo"]').length > 0) score += 0.3;
        break;
    }
    
    return Math.min(1, score);
  }

  /**
   * Analyze heading hierarchy
   */
  private static analyzeHeadingHierarchy(levels: number[]): StructuralAnalysis['headingStructure'] {
    if (levels.length === 0) {
      return {
        levels: [],
        properHierarchy: false,
        missingLevels: [1],
        score: 0.3
      };
    }
    
    const uniqueLevels = [...new Set(levels)].sort();
    let properHierarchy = true;
    const missingLevels: number[] = [];
    
    // Check for proper hierarchy (no skipped levels)
    for (let i = 1; i < uniqueLevels.length; i++) {
      if (uniqueLevels[i] - uniqueLevels[i-1] > 1) {
        properHierarchy = false;
        for (let j = uniqueLevels[i-1] + 1; j < uniqueLevels[i]; j++) {
          missingLevels.push(j);
        }
      }
    }
    
    // Score based on hierarchy quality
    let score = 0.5;
    if (properHierarchy) score += 0.3;
    if (uniqueLevels.includes(1)) score += 0.2; // Has H1
    
    return {
      levels: uniqueLevels,
      properHierarchy,
      missingLevels,
      score: Math.min(1, score)
    };
  }

  /**
   * Analyze content flow
   */
  private static analyzeContentFlow($: cheerio.CheerioAPI): StructuralAnalysis['contentFlow'] {
    // Simplified content flow analysis
    const hasLogicalOrder = $('h1').length <= 1; // Not more than one H1
    const transitionQuality = 0.7; // Placeholder
    const coherenceScore = 0.75; // Placeholder
    
    return {
      logicalOrder: hasLogicalOrder,
      transitionQuality,
      coherenceScore
    };
  }

  /**
   * Analyze accessibility features
   */
  private static analyzeAccessibility($: cheerio.CheerioAPI): StructuralAnalysis['accessibility'] {
    const images = $('img');
    const imagesWithAlt = $('img[alt]');
    const altTextCoverage = images.length > 0 ? imagesWithAlt.length / images.length : 1;
    
    const ariaLabels = $('[aria-label], [aria-labelledby]').length > 0;
    const semanticHtml = $('main, article, section, nav, header, footer').length > 0;
    
    let score = altTextCoverage * 0.4;
    if (ariaLabels) score += 0.3;
    if (semanticHtml) score += 0.3;
    
    return {
      altTextCoverage,
      ariaLabels,
      semanticHtml,
      score: Math.min(1, score)
    };
  }

  /**
   * Analyze AI readiness
   */
  private static analyzeAIReadiness($: cheerio.CheerioAPI, segment: ContentSegmentForFormat): StructuralAnalysis['aiReadiness'] {
    const text = segment.textContent.toLowerCase();
    
    // Check for structured content indicators
    const hasStructuredContent = text.includes('definition') || text.includes('example') || 
                                text.includes('step') || text.includes('?');
    
    // Check for clear answers
    const hasClearAnswers = text.includes('answer') || text.includes('result') || 
                           text.includes('conclusion') || text.includes('therefore');
    
    // Check for context clarity
    const hasContextClarity = text.length > 100 && 
                             (text.includes('because') || text.includes('since') || text.includes('due to'));
    
    let score = 0.4; // Base score
    if (hasStructuredContent) score += 0.2;
    if (hasClearAnswers) score += 0.2;
    if (hasContextClarity) score += 0.2;
    
    return {
      structuredContent: hasStructuredContent ? 0.8 : 0.4,
      clearAnswers: hasClearAnswers ? 0.8 : 0.4,
      contextClarity: hasContextClarity ? 0.8 : 0.4,
      score: Math.min(1, score)
    };
  }

  /**
   * Generate format improvement recommendations
   */
  private static generateFormatRecommendations(
    formats: DetectedFormat[], 
    structural: StructuralAnalysis
  ): FormatRecommendation[] {
    const recommendations: FormatRecommendation[] = [];
    
    // Recommend high-impact format improvements
    const hasHighImpactFormat = formats.some(f => f.aiPreference > 0.85);
    
    if (!hasHighImpactFormat) {
      recommendations.push({
        type: 'Add FAQ Section',
        priority: 'high',
        description: 'Add a FAQ section to improve AI citation potential',
        implementation: 'Structure content as questions and answers with proper schema markup',
        expectedImprovement: 0.3,
        aiVisibilityImpact: 'High - FAQ format is highly preferred by AI systems'
      });
    }
    
    // Heading hierarchy recommendations
    if (!structural.headingStructure.properHierarchy) {
      recommendations.push({
        type: 'Fix Heading Hierarchy',
        priority: 'medium',
        description: 'Improve heading structure for better content organization',
        implementation: `Fix missing heading levels: ${structural.headingStructure.missingLevels.join(', ')}`,
        expectedImprovement: 0.2,
        aiVisibilityImpact: 'Medium - Better content structure aids AI understanding'
      });
    }
    
    // Accessibility improvements
    if (structural.accessibility.score < 0.7) {
      recommendations.push({
        type: 'Improve Accessibility',
        priority: 'medium',
        description: 'Add alt text and semantic HTML elements',
        implementation: 'Add alt attributes to images and use semantic HTML tags',
        expectedImprovement: 0.15,
        aiVisibilityImpact: 'Medium - Accessibility features help AI content understanding'
      });
    }
    
    return recommendations.sort((a, b) => b.expectedImprovement - a.expectedImprovement);
  }

  /**
   * Get baseline structural analysis for fallback
   */
  private static getBaselineStructuralAnalysis(): StructuralAnalysis {
    return {
      headingStructure: {
        levels: [1, 2],
        properHierarchy: true,
        missingLevels: [],
        score: 0.65
      },
      contentFlow: {
        logicalOrder: true,
        transitionQuality: 0.7,
        coherenceScore: 0.75
      },
      accessibility: {
        altTextCoverage: 0.6,
        ariaLabels: false,
        semanticHtml: true,
        score: 0.5
      },
      aiReadiness: {
        structuredContent: 0.6,
        clearAnswers: 0.5,
        contextClarity: 0.6,
        score: 0.57
      }
    };
  }

  /**
   * Batch analyze multiple segments
   */
  static async analyzeMultipleSegments(segments: ContentSegmentForFormat[]): Promise<FormatSignalScore[]> {
    const results: FormatSignalScore[] = [];
    
    for (const segment of segments) {
      const result = await this.analyzeFormatSignals(segment);
      results.push(result);
      
      // Small delay to manage processing load
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    return results;
  }
}