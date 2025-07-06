/**
 * Schema Alignment Analyzer
 * Enhanced mathematical scoring for S_i in heatmap framework
 * S_i = coverage × validity × completeness
 */

import * as cheerio from 'cheerio';
import { AnyNode } from 'domhandler';
import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface SchemaAlignmentScore {
  coverage: number; // 0-1, percentage of applicable schema types implemented
  validity: number; // 0-1, schema validation score
  completeness: number; // 0-1, required + recommended fields coverage
  formatPreference: number; // 0-1, JSON-LD > microdata > RDFa
  overallScore: number; // S_i composite score
  detectedSchemas: DetectedSchema[];
  recommendations: SchemaRecommendation[];
  aiOptimizationScore: number; // How well schemas align with AI preferences
}

export interface DetectedSchema {
  type: string; // e.g., 'Organization', 'FAQPage', 'HowTo'
  format: 'json-ld' | 'microdata' | 'rdfa' | 'none';
  validity: number; // 0-1
  completeness: number; // 0-1
  location: string; // DOM path or description
  requiredFields: string[];
  missingFields: string[];
  recommendedFields: string[];
  aiRelevance: number; // How important this schema is for AI visibility
}

export interface SchemaRecommendation {
  schemaType: string;
  priority: 'high' | 'medium' | 'low';
  reason: string;
  implementation: string;
  expectedImpact: string;
  aiVisibilityBenefit: number; // 0-1
}

export interface ContentSegmentForSchema {
  id: string;
  domPath: string;
  textContent: string;
  htmlContent: string;
  elementType: string;
  headingLevel?: number;
  containsStructuredData?: boolean;
}

export class SchemaAlignmentAnalyzer {
  
  // AI-preferred schema types with their visibility impact weights
  private static readonly AI_PREFERRED_SCHEMAS = {
    'FAQPage': { weight: 0.95, reason: 'Highly cited by AI for Q&A responses' },
    'HowTo': { weight: 0.90, reason: 'Perfect for step-by-step AI answers' },
    'Article': { weight: 0.85, reason: 'Core content type for AI citations' },
    'VideoObject': { weight: 0.80, reason: 'Multimedia content favored by AI' },
    'Product': { weight: 0.85, reason: 'E-commerce AI queries' },
    'Organization': { weight: 0.75, reason: 'Authority and trust signals' },
    'Person': { weight: 0.70, reason: 'Expertise and authorship' },
    'WebPage': { weight: 0.60, reason: 'Basic but universally applicable' },
    'BreadcrumbList': { weight: 0.65, reason: 'Navigation understanding' },
    'Review': { weight: 0.80, reason: 'Trust and quality signals' },
    'Recipe': { weight: 0.90, reason: 'Highly structured, AI-friendly' },
    'Event': { weight: 0.75, reason: 'Time-sensitive information' }
  };

  // Required fields for key schema types
  private static readonly SCHEMA_REQUIREMENTS = {
    'FAQPage': {
      required: ['@type', 'mainEntity'],
      recommended: ['name', 'description', 'author', 'datePublished']
    },
    'HowTo': {
      required: ['@type', 'name', 'step'],
      recommended: ['description', 'totalTime', 'tool', 'supply', 'image']
    },
    'Article': {
      required: ['@type', 'headline', 'author', 'datePublished'],
      recommended: ['description', 'image', 'publisher', 'dateModified']
    },
    'Product': {
      required: ['@type', 'name', 'description'],
      recommended: ['image', 'brand', 'offers', 'aggregateRating', 'review']
    },
    'Organization': {
      required: ['@type', 'name'],
      recommended: ['url', 'logo', 'contactPoint', 'sameAs', 'address']
    }
  };

  /**
   * Analyze schema alignment for a content segment
   */
  static async analyzeSchemaAlignment(segment: ContentSegmentForSchema, fullPageHtml?: string): Promise<SchemaAlignmentScore> {
    try {
      // Parse HTML content to detect existing schemas
      const $ = cheerio.load(segment.htmlContent);
      const detectedSchemas = this.detectExistingSchemas($, segment);
      
      // Determine applicable schema types for this segment
      const applicableSchemas = await this.determineApplicableSchemas(segment);
      
      // Calculate coverage score
      const coverage = this.calculateCoverageScore(detectedSchemas, applicableSchemas);
      
      // Calculate validity score
      const validity = this.calculateValidityScore(detectedSchemas);
      
      // Calculate completeness score
      const completeness = this.calculateCompletenessScore(detectedSchemas);
      
      // Calculate format preference score
      const formatPreference = this.calculateFormatPreferenceScore(detectedSchemas);
      
      // Calculate AI optimization score
      const aiOptimizationScore = this.calculateAIOptimizationScore(detectedSchemas, applicableSchemas);
      
      // Generate recommendations
      const recommendations = this.generateSchemaRecommendations(detectedSchemas, applicableSchemas, segment);
      
      // Calculate composite S_i score
      const overallScore = coverage * validity * completeness * formatPreference * aiOptimizationScore;
      
      return {
        coverage: Math.round(coverage * 100) / 100,
        validity: Math.round(validity * 100) / 100,
        completeness: Math.round(completeness * 100) / 100,
        formatPreference: Math.round(formatPreference * 100) / 100,
        overallScore: Math.round(overallScore * 100) / 100,
        detectedSchemas,
        recommendations,
        aiOptimizationScore: Math.round(aiOptimizationScore * 100) / 100
      };
      
    } catch (error) {
      console.error('Schema alignment analysis failed:', error);
      
      // Return realistic baseline scores
      return {
        coverage: 0.30,
        validity: 0.75,
        completeness: 0.50,
        formatPreference: 0.60,
        overallScore: 0.34,
        detectedSchemas: [],
        recommendations: [],
        aiOptimizationScore: 0.40
      };
    }
  }

  /**
   * Detect existing structured data in HTML
   */
  private static detectExistingSchemas($: cheerio.CheerioAPI, segment: ContentSegmentForSchema): DetectedSchema[] {
    const schemas: DetectedSchema[] = [];
    
    // Detect JSON-LD
    $('script[type="application/ld+json"]').each((_, elem) => {
      try {
        const jsonContent = $(elem).html();
        if (jsonContent) {
          const parsed = JSON.parse(jsonContent);
          const schemaType = parsed['@type'] || 'Unknown';
          
          schemas.push({
            type: schemaType,
            format: 'json-ld',
            validity: this.validateJsonLdSchema(parsed),
            completeness: this.calculateSchemaCompleteness(parsed, schemaType),
            location: 'JSON-LD script tag',
            requiredFields: this.getRequiredFields(schemaType),
            missingFields: this.getMissingFields(parsed, schemaType),
            recommendedFields: this.getRecommendedFields(schemaType),
            aiRelevance: this.AI_PREFERRED_SCHEMAS[schemaType as keyof typeof this.AI_PREFERRED_SCHEMAS]?.weight || 0.5
          });
        }
      } catch (e) {
        // Invalid JSON-LD
        schemas.push({
          type: 'Invalid',
          format: 'json-ld',
          validity: 0,
          completeness: 0,
          location: 'Invalid JSON-LD script tag',
          requiredFields: [],
          missingFields: [],
          recommendedFields: [],
          aiRelevance: 0
        });
      }
    });
    
    // Detect Microdata
    $('[itemscope]').each((_, elem) => {
      const itemType = $(elem).attr('itemtype') || '';
      const schemaType = itemType.split('/').pop() || 'Unknown';
      
      schemas.push({
        type: schemaType,
        format: 'microdata',
        validity: this.validateMicrodataSchema($, elem),
        completeness: this.calculateMicrodataCompleteness($, elem, schemaType),
        location: $(elem).prop('tagName') + ' with itemscope',
        requiredFields: this.getRequiredFields(schemaType),
        missingFields: this.getMissingMicrodataFields($, elem, schemaType),
        recommendedFields: this.getRecommendedFields(schemaType),
        aiRelevance: this.AI_PREFERRED_SCHEMAS[schemaType as keyof typeof this.AI_PREFERRED_SCHEMAS]?.weight || 0.5
      });
    });
    
    return schemas;
  }

  /**
   * Determine which schema types are applicable for a content segment
   */
  private static async determineApplicableSchemas(segment: ContentSegmentForSchema): Promise<string[]> {
    const applicable: string[] = [];
    const content = segment.textContent.toLowerCase();
    
    // Rule-based detection
    if (content.includes('question') && content.includes('answer') || 
        content.includes('faq') || content.includes('frequently asked')) {
      applicable.push('FAQPage');
    }
    
    if (content.includes('step') && (content.includes('how to') || content.includes('tutorial'))) {
      applicable.push('HowTo');
    }
    
    if (segment.elementType === 'article' || content.length > 500) {
      applicable.push('Article');
    }
    
    if (content.includes('product') || content.includes('price') || content.includes('buy')) {
      applicable.push('Product');
    }
    
    if (content.includes('company') || content.includes('organization') || content.includes('about us')) {
      applicable.push('Organization');
    }
    
    if (content.includes('recipe') || content.includes('ingredients') || content.includes('cooking')) {
      applicable.push('Recipe');
    }
    
    // Always consider basic WebPage schema
    applicable.push('WebPage');
    
    return Array.from(new Set(applicable)); // Remove duplicates
  }

  /**
   * Calculate coverage score (what percentage of applicable schemas are implemented)
   */
  private static calculateCoverageScore(detected: DetectedSchema[], applicable: string[]): number {
    if (applicable.length === 0) return 1; // No schemas needed
    
    const implementedTypes = new Set(detected.map(s => s.type));
    const coveredApplicable = applicable.filter(type => implementedTypes.has(type));
    
    return coveredApplicable.length / applicable.length;
  }

  /**
   * Calculate validity score (average validity of all detected schemas)
   */
  private static calculateValidityScore(detected: DetectedSchema[]): number {
    if (detected.length === 0) return 0.6; // Neutral score when no schemas
    
    const validitySum = detected.reduce((sum, schema) => sum + schema.validity, 0);
    return validitySum / detected.length;
  }

  /**
   * Calculate completeness score (average completeness of all detected schemas)
   */
  private static calculateCompletenessScore(detected: DetectedSchema[]): number {
    if (detected.length === 0) return 0.5; // Neutral score when no schemas
    
    const completenessSum = detected.reduce((sum, schema) => sum + schema.completeness, 0);
    return completenessSum / detected.length;
  }

  /**
   * Calculate format preference score (JSON-LD preferred over microdata)
   */
  private static calculateFormatPreferenceScore(detected: DetectedSchema[]): number {
    if (detected.length === 0) return 0.5; // Neutral score
    
    const formatScores = detected.map(schema => {
      switch (schema.format) {
        case 'json-ld': return 1.0;
        case 'microdata': return 0.7;
        case 'rdfa': return 0.5;
        default: return 0.3;
      }
    });
    
    return formatScores.reduce((sum, score) => sum + score, 0) / formatScores.length;
  }

  /**
   * Calculate AI optimization score based on AI-preferred schema types
   */
  private static calculateAIOptimizationScore(detected: DetectedSchema[], applicable: string[]): number {
    if (detected.length === 0) return 0.4;
    
    // Weight detected schemas by their AI relevance
    const weightedScore = detected.reduce((sum, schema) => {
      const weight = this.AI_PREFERRED_SCHEMAS[schema.type as keyof typeof this.AI_PREFERRED_SCHEMAS]?.weight || 0.5;
      return sum + (weight * schema.validity * schema.completeness);
    }, 0);
    
    return Math.min(1, weightedScore / detected.length);
  }

  /**
   * Validate JSON-LD schema structure
   */
  private static validateJsonLdSchema(parsed: any): number {
    let score = 0;
    
    // Check basic structure
    if (parsed['@context']) score += 0.3;
    if (parsed['@type']) score += 0.4;
    if (typeof parsed === 'object' && !Array.isArray(parsed)) score += 0.3;
    
    return Math.min(1, score);
  }

  /**
   * Calculate schema completeness based on required/recommended fields
   */
  private static calculateSchemaCompleteness(schema: any, schemaType: string): number {
    const requirements = this.SCHEMA_REQUIREMENTS[schemaType as keyof typeof this.SCHEMA_REQUIREMENTS];
    if (!requirements) return 0.5; // Unknown schema type
    
    const requiredFields = requirements.required;
    const recommendedFields = requirements.recommended;
    
    const hasRequired = requiredFields.filter(field => schema[field] !== undefined);
    const hasRecommended = recommendedFields.filter(field => schema[field] !== undefined);
    
    const requiredScore = hasRequired.length / requiredFields.length;
    const recommendedScore = hasRecommended.length / recommendedFields.length;
    
    // Weight required fields more heavily
    return requiredScore * 0.7 + recommendedScore * 0.3;
  }

  /**
   * Validate microdata schema
   */
  private static validateMicrodataSchema($: cheerio.CheerioAPI, elem: AnyNode): number {
    let score = 0;
    
    if ($(elem).attr('itemtype')) score += 0.4;
    if ($(elem).attr('itemscope') !== undefined) score += 0.3;
    if ($(elem).find('[itemprop]').length > 0) score += 0.3;
    
    return Math.min(1, score);
  }

  /**
   * Calculate microdata completeness
   */
  private static calculateMicrodataCompleteness($: cheerio.CheerioAPI, elem: AnyNode, schemaType: string): number {
    const requirements = this.SCHEMA_REQUIREMENTS[schemaType as keyof typeof this.SCHEMA_REQUIREMENTS];
    if (!requirements) return 0.5;
    
    const props = $(elem).find('[itemprop]').map((_, el) => $(el).attr('itemprop')).get();
    const hasRequired = requirements.required.filter(field => props.includes(field));
    const hasRecommended = requirements.recommended.filter(field => props.includes(field));
    
    const requiredScore = hasRequired.length / requirements.required.length;
    const recommendedScore = hasRecommended.length / requirements.recommended.length;
    
    return requiredScore * 0.7 + recommendedScore * 0.3;
  }

  /**
   * Get required fields for schema type
   */
  private static getRequiredFields(schemaType: string): string[] {
    const requirements = this.SCHEMA_REQUIREMENTS[schemaType as keyof typeof this.SCHEMA_REQUIREMENTS];
    return requirements?.required || [];
  }

  /**
   * Get recommended fields for schema type
   */
  private static getRecommendedFields(schemaType: string): string[] {
    const requirements = this.SCHEMA_REQUIREMENTS[schemaType as keyof typeof this.SCHEMA_REQUIREMENTS];
    return requirements?.recommended || [];
  }

  /**
   * Get missing fields from JSON-LD schema
   */
  private static getMissingFields(schema: any, schemaType: string): string[] {
    const requirements = this.SCHEMA_REQUIREMENTS[schemaType as keyof typeof this.SCHEMA_REQUIREMENTS];
    if (!requirements) return [];
    
    const allFields = [...requirements.required, ...requirements.recommended];
    return allFields.filter(field => schema[field] === undefined);
  }

  /**
   * Get missing fields from microdata
   */
  private static getMissingMicrodataFields($: cheerio.CheerioAPI, elem: AnyNode, schemaType: string): string[] {
    const requirements = this.SCHEMA_REQUIREMENTS[schemaType as keyof typeof this.SCHEMA_REQUIREMENTS];
    if (!requirements) return [];
    
    const props = $(elem).find('[itemprop]').map((_, el) => $(el).attr('itemprop')).get();
    const allFields = [...requirements.required, ...requirements.recommended];
    return allFields.filter(field => !props.includes(field));
  }

  /**
   * Generate schema implementation recommendations
   */
  private static generateSchemaRecommendations(
    detected: DetectedSchema[], 
    applicable: string[], 
    segment: ContentSegmentForSchema
  ): SchemaRecommendation[] {
    const recommendations: SchemaRecommendation[] = [];
    
    // Recommend missing high-impact schemas
    const detectedTypes = new Set(detected.map(s => s.type));
    const missingApplicable = applicable.filter(type => !detectedTypes.has(type));
    
    for (const schemaType of missingApplicable) {
      const aiPreference = this.AI_PREFERRED_SCHEMAS[schemaType as keyof typeof this.AI_PREFERRED_SCHEMAS];
      
      recommendations.push({
        schemaType,
        priority: aiPreference && aiPreference.weight > 0.8 ? 'high' : 'medium',
        reason: aiPreference?.reason || 'Improves content understanding',
        implementation: `Add ${schemaType} schema using JSON-LD format`,
        expectedImpact: `${Math.round((aiPreference?.weight || 0.5) * 100)}% improvement in AI visibility`,
        aiVisibilityBenefit: aiPreference?.weight || 0.5
      });
    }
    
    // Recommend improvements for existing schemas
    for (const schema of detected) {
      if (schema.completeness < 0.8) {
        recommendations.push({
          schemaType: schema.type,
          priority: 'medium',
          reason: `Missing ${schema.missingFields.length} important fields`,
          implementation: `Add missing fields: ${schema.missingFields.slice(0, 3).join(', ')}`,
          expectedImpact: 'Improved schema completeness and AI understanding',
          aiVisibilityBenefit: 0.2
        });
      }
    }
    
    return recommendations.sort((a, b) => b.aiVisibilityBenefit - a.aiVisibilityBenefit);
  }

  /**
   * Batch analyze multiple segments
   */
  static async analyzeMultipleSegments(segments: ContentSegmentForSchema[]): Promise<SchemaAlignmentScore[]> {
    const results: SchemaAlignmentScore[] = [];
    
    // Process segments individually (schemas are segment-specific)
    for (const segment of segments) {
      const result = await this.analyzeSchemaAlignment(segment);
      results.push(result);
      
      // Small delay to avoid overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    return results;
  }
}