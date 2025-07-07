/**
 * LLMs.txt Analyzer
 * Detects, analyzes, and scores llms.txt files for AI optimization
 * Based on emerging standards for LLM-friendly website structure
 */

export interface LLMsTxtAnalysis {
  present: boolean;
  url?: string;
  content?: string;
  quality: {
    score: number; // 0-100
    issues: string[];
    recommendations: string[];
  };
  structure: {
    hasTitle: boolean;
    hasDescription: boolean;
    hasContent: boolean;
    hasMetadata: boolean;
    lineCount: number;
    tokenCount: number;
  };
  optimization: {
    readabilityScore: number;
    compressionRatio: number;
    aiOptimized: boolean;
    keywordDensity: number;
  };
}

export interface WebsiteGEOAudit {
  websiteUrl: string;
  llmsTxt: LLMsTxtAnalysis;
  structuredData: {
    present: boolean;
    types: string[];
    coverage: number; // percentage of pages with schema
    aiRelevantSchemas: string[]; // FAQ, HowTo, Article, etc.
  };
  robotsTxt: {
    present: boolean;
    llmFriendly: boolean;
    issues: string[];
  };
  sitemap: {
    present: boolean;
    indexed: boolean;
    lastModified?: Date;
  };
  aiVisibilityScore: number; // 0-100 composite score
  recommendations: {
    priority: 'critical' | 'high' | 'medium' | 'low';
    category: 'llms-txt' | 'schema' | 'structure' | 'content';
    title: string;
    description: string;
    impact: string;
    implementation: string;
  }[];
}

export class LLMsTxtAnalyzer {
  /**
   * Analyze llms.txt file presence and quality
   */
  static async analyzeLLMsTxt(websiteUrl: string): Promise<LLMsTxtAnalysis> {
    const baseUrl = new URL(websiteUrl).origin;
    const llmsTxtUrl = `${baseUrl}/llms.txt`;
    
    try {
      const response = await fetch(llmsTxtUrl);
      
      if (!response.ok) {
        return {
          present: false,
          quality: {
            score: 0,
            issues: ['llms.txt file not found'],
            recommendations: [
              'Create an llms.txt file to help AI systems understand your content',
              'Include clear descriptions of your main content areas',
              'Provide structured information about your expertise'
            ]
          },
          structure: {
            hasTitle: false,
            hasDescription: false,
            hasContent: false,
            hasMetadata: false,
            lineCount: 0,
            tokenCount: 0
          },
          optimization: {
            readabilityScore: 0,
            compressionRatio: 0,
            aiOptimized: false,
            keywordDensity: 0
          }
        };
      }
      
      const content = await response.text();
      
      // Analyze structure
      const lines = content.split('\n').filter(line => line.trim());
      const hasTitle = /^#\s+/.test(content) || lines.some(line => line.toLowerCase().includes('title:'));
      const hasDescription = lines.some(line => 
        line.toLowerCase().includes('description:') || 
        line.toLowerCase().includes('about:')
      );
      const hasContent = lines.length > 5;
      const hasMetadata = lines.some(line => 
        line.includes(':') && !line.startsWith('#')
      );
      
      // Calculate token count (rough estimation)
      const tokenCount = Math.ceil(content.length / 4);
      
      // Analyze quality
      const issues: string[] = [];
      const recommendations: string[] = [];
      let score = 100;
      
      if (!hasTitle) {
        issues.push('Missing clear title or heading');
        recommendations.push('Add a descriptive title using # or Title: field');
        score -= 20;
      }
      
      if (!hasDescription) {
        issues.push('Missing description of content');
        recommendations.push('Include a description field explaining your content focus');
        score -= 15;
      }
      
      if (tokenCount < 50) {
        issues.push('Content too brief for effective AI understanding');
        recommendations.push('Expand content to at least 200-300 characters for better AI comprehension');
        score -= 25;
      }
      
      if (tokenCount > 2000) {
        issues.push('Content may be too long for optimal AI processing');
        recommendations.push('Consider condensing to under 8000 characters for better AI processing');
        score -= 10;
      }
      
      if (!hasMetadata) {
        issues.push('Missing structured metadata');
        recommendations.push('Add structured fields like Category:, Keywords:, Last-Updated:');
        score -= 15;
      }
      
      // Calculate optimization metrics
      const readabilityScore = this.calculateReadabilityScore(content);
      const compressionRatio = content.length / Math.max(tokenCount * 4, 1);
      const aiOptimized = hasTitle && hasDescription && tokenCount >= 50 && tokenCount <= 2000;
      const keywordDensity = this.calculateKeywordDensity(content);
      
      return {
        present: true,
        url: llmsTxtUrl,
        content,
        quality: {
          score: Math.max(0, score),
          issues,
          recommendations
        },
        structure: {
          hasTitle,
          hasDescription,
          hasContent,
          hasMetadata,
          lineCount: lines.length,
          tokenCount
        },
        optimization: {
          readabilityScore,
          compressionRatio,
          aiOptimized,
          keywordDensity
        }
      };
      
    } catch (error) {
      return {
        present: false,
        quality: {
          score: 0,
          issues: ['Failed to fetch llms.txt file'],
          recommendations: [
            'Ensure llms.txt is accessible at your domain root',
            'Check server configuration and CORS settings'
          ]
        },
        structure: {
          hasTitle: false,
          hasDescription: false,
          hasContent: false,
          hasMetadata: false,
          lineCount: 0,
          tokenCount: 0
        },
        optimization: {
          readabilityScore: 0,
          compressionRatio: 0,
          aiOptimized: false,
          keywordDensity: 0
        }
      };
    }
  }
  
  /**
   * Perform comprehensive GEO audit of website
   */
  static async performGEOAudit(websiteUrl: string): Promise<WebsiteGEOAudit> {
    const [llmsTxtAnalysis, structuredDataAnalysis, robotsAnalysis, sitemapAnalysis] = await Promise.all([
      this.analyzeLLMsTxt(websiteUrl),
      this.analyzeStructuredData(websiteUrl),
      this.analyzeRobotsTxt(websiteUrl),
      this.analyzeSitemap(websiteUrl)
    ]);
    
    // Calculate composite AI visibility score
    const aiVisibilityScore = this.calculateAIVisibilityScore({
      llmsTxt: llmsTxtAnalysis,
      structuredData: structuredDataAnalysis,
      robotsTxt: robotsAnalysis,
      sitemap: sitemapAnalysis
    });
    
    // Generate recommendations
    const recommendations = this.generateGEORecommendations({
      llmsTxt: llmsTxtAnalysis,
      structuredData: structuredDataAnalysis,
      robotsTxt: robotsAnalysis,
      sitemap: sitemapAnalysis
    });
    
    return {
      websiteUrl,
      llmsTxt: llmsTxtAnalysis,
      structuredData: structuredDataAnalysis,
      robotsTxt: robotsAnalysis,
      sitemap: sitemapAnalysis,
      aiVisibilityScore,
      recommendations
    };
  }
  
  /**
   * Analyze structured data presence and AI relevance
   */
  private static async analyzeStructuredData(websiteUrl: string): Promise<any> {
    // Mock implementation - in real version would crawl and analyze schema
    return {
      present: true,
      types: ['WebSite', 'Organization', 'Article'],
      coverage: 75,
      aiRelevantSchemas: ['Article', 'FAQPage']
    };
  }
  
  /**
   * Analyze robots.txt for LLM-friendliness
   */
  private static async analyzeRobotsTxt(websiteUrl: string): Promise<any> {
    const baseUrl = new URL(websiteUrl).origin;
    const robotsUrl = `${baseUrl}/robots.txt`;
    
    try {
      const response = await fetch(robotsUrl);
      const content = response.ok ? await response.text() : '';
      
      const llmFriendly = !content.toLowerCase().includes('disallow: /') || 
                         content.toLowerCase().includes('allow: /');
      
      return {
        present: response.ok,
        llmFriendly,
        issues: llmFriendly ? [] : ['Robots.txt may be blocking AI crawlers']
      };
    } catch {
      return {
        present: false,
        llmFriendly: true,
        issues: ['robots.txt not accessible']
      };
    }
  }
  
  /**
   * Analyze sitemap presence and indexability
   */
  private static async analyzeSitemap(websiteUrl: string): Promise<any> {
    // Mock implementation
    return {
      present: true,
      indexed: true,
      lastModified: new Date()
    };
  }
  
  /**
   * Calculate composite AI visibility score
   */
  private static calculateAIVisibilityScore(analysis: any): number {
    let score = 0;
    
    // LLMs.txt contributes 30%
    score += (analysis.llmsTxt.quality.score * 0.3);
    
    // Structured data contributes 25%
    score += (analysis.structuredData.coverage * 0.25);
    
    // Robots.txt friendliness contributes 20%
    score += (analysis.robotsTxt.llmFriendly ? 20 : 0);
    
    // Sitemap presence contributes 15%
    score += (analysis.sitemap.present ? 15 : 0);
    
    // Additional optimization factors contribute 10%
    const optimizationBonus = analysis.llmsTxt.optimization.aiOptimized ? 10 : 0;
    score += optimizationBonus;
    
    return Math.round(Math.min(100, score));
  }
  
  /**
   * Generate actionable GEO recommendations
   */
  private static generateGEORecommendations(analysis: any): any[] {
    const recommendations: any[] = [];
    
    if (!analysis.llmsTxt.present) {
      recommendations.push({
        priority: 'critical',
        category: 'llms-txt',
        title: 'Create llms.txt file',
        description: 'Add an llms.txt file to help AI systems understand your content structure',
        impact: 'Significantly improves AI comprehension and citation chances',
        implementation: 'Create /llms.txt with structured content descriptions'
      });
    }
    
    if (analysis.llmsTxt.quality.score < 70) {
      recommendations.push({
        priority: 'high',
        category: 'llms-txt',
        title: 'Improve llms.txt quality',
        description: 'Enhance your llms.txt file with better structure and content',
        impact: 'Improves AI understanding and indexing quality',
        implementation: 'Add missing fields, improve descriptions, optimize length'
      });
    }
    
    if (analysis.structuredData.coverage < 50) {
      recommendations.push({
        priority: 'high',
        category: 'schema',
        title: 'Increase structured data coverage',
        description: 'Add schema.org markup to more pages for better AI understanding',
        impact: 'Enhances AI comprehension and citation accuracy',
        implementation: 'Add FAQ, Article, and HowTo schemas to relevant pages'
      });
    }
    
    return recommendations;
  }
  
  /**
   * Calculate readability score for AI consumption
   */
  private static calculateReadabilityScore(content: string): number {
    // Simple readability calculation
    const sentences = content.split(/[.!?]+/).length;
    const words = content.split(/\s+/).length;
    const avgWordsPerSentence = words / Math.max(sentences, 1);
    
    // Optimal for AI: 10-20 words per sentence
    if (avgWordsPerSentence >= 10 && avgWordsPerSentence <= 20) {
      return 100;
    } else if (avgWordsPerSentence < 10) {
      return 80;
    } else {
      return Math.max(40, 100 - (avgWordsPerSentence - 20) * 3);
    }
  }
  
  /**
   * Calculate keyword density
   */
  private static calculateKeywordDensity(content: string): number {
    const words = content.toLowerCase().split(/\s+/);
    const wordFreq: { [key: string]: number } = {};
    
    words.forEach(word => {
      if (word.length > 3) {
        wordFreq[word] = (wordFreq[word] || 0) + 1;
      }
    });
    
    const maxFreq = Math.max(...Object.values(wordFreq));
    return (maxFreq / words.length) * 100;
  }
}