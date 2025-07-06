# VCS Enhancement Framework for Geopt Heatmap System

## Overview
This document outlines the Visibility Compatibility Score (VCS) framework and its potential integration with Geopt's existing 7-component mathematical heatmap system to create a more comprehensive AI-first content analysis platform.

## VCS Framework Analysis

### Core Formula
```
VCS_i = α*M_i + β*S_i + γ*K_i + δ*P_i + ε*F_i
```

### Component Breakdown

#### 1. AI Match Score (M_i) - Weight: 0.4
**Purpose**: Semantic similarity between content block and AI search results

**Mathematical Implementation**:
```
M_i = max_j(Embed(B_i)·Embed(A_j) / (||Embed(B_i)|| * ||Embed(A_j)||))
```

Where:
- `Embed(B_i)`: embedding of content block
- `Embed(A_j)`: AI answer snippet(s)  
- `j`: ranges over simulated AI responses

**Enhancements**:
- Token overlap scoring
- Named entity matching
- n-gram similarity analysis

#### 2. Schema Relevance Score (S_i) - Weight: 0.2
**Purpose**: Alignment with AI-preferred schema types

**Mathematical Implementation**:
```
S_i = |Present_i ∩ Preferred_AI| / |Preferred_AI|
```

Where:
- `Present_i`: schema types present in block (FAQ, HowTo, etc.)
- `Preferred_AI`: schema types known to improve AI visibility

**Weighted Enhancement**:
```
S_i = Σ(schema_weight * presence_flag) / total_possible_weight
```

Example weights: FAQ = 1.0, Article = 0.8, Product = 0.6

#### 3. Keyword Coverage (K_i) - Weight: 0.15
**Purpose**: Presence of key query terms in content

**Mathematical Implementation**:
```
K_i = |Q ∩ B_i| / |Q|
```

Where:
- `Q`: token set of inferred target query
- `B_i`: tokens in the content block

**Advanced Enhancements**:
- TF-IDF scoring for term importance
- Semantic keyword expansion
- Position-weighted scoring (title > header > body)

#### 4. Prompt Effectiveness Score (P_i) - Weight: 0.15
**Purpose**: Direct measurement of AI simulation performance

**Mathematical Implementation**:
```
P_i = (1/n) * Σ(j=1 to n) MentionFlag(B_i, A_j)
```

Where:
- `MentionFlag = 1` if block content is cited/used in output A_j
- `n`: number of simulated platforms (GPT, SGE, Perplexity, Bing)

**Advanced Scoring**:
```
P_i = (1/n) * Σ(platform_weight * citation_strength * position_factor)
```

#### 5. Factual Structure Signal (F_i) - Weight: 0.1
**Purpose**: Evaluate structural features for AI trustworthiness

**Scoring Components**:
- Contains citations → +0.4
- Has numerical/statistical data → +0.3
- Is structured (list, table, etc.) → +0.3

**Mathematical Implementation**:
```
F_i = min(1.0, Σ(feature_scores)) ∈ [0,1]
```

### Heatmap Visualization Thresholds

| VCS Range | Color | Meaning | Hex Code |
|-----------|-------|---------|----------|
| ≥ 0.8 | 🟢 Green | Highly visible in AI results | #22c55e |
| 0.6-0.79 | 🟡 Yellow | Moderate visibility, improvable | #eab308 |
| < 0.6 | 🔴 Red | Poor visibility, needs attention | #ef4444 |

## Integration with Current Geopt Framework

### Current 7-Component System
```
Saliency = w₁*V_i + w₂*E_i + w₃*S_i + w₄*Q_i + w₅*F_i + w₆*A_i + w₇*T_i
```

| Component | Description | Current Weight |
|-----------|-------------|----------------|
| V_i | AI Visibility Score | 0.25 |
| E_i | E-E-A-T Score | 0.20 |
| S_i | Schema Alignment | 0.15 |
| Q_i | Query Intent Match | 0.15 |
| F_i | Freshness Score | 0.10 |
| A_i | Authority Signal | 0.10 |
| T_i | Format Signal | 0.05 |

### Proposed Enhanced 9-Component Hybrid System

#### Option A: Extended Framework
```
Enhanced_Score = w₁*V_i + w₂*E_i + w₃*S_i + w₄*Q_i + w₅*F_i + w₆*A_i + w₇*T_i + w₈*K_i + w₉*P_i
```

**New Component Weights**:
- K_i (Keyword Coverage): 0.08
- P_i (Prompt Effectiveness): 0.12
- Adjusted existing weights to sum to 1.0

#### Option B: Hierarchical Sub-Scoring
```
AI_Focused_Score = 0.5*M_i + 0.3*P_i + 0.2*K_i
Content_Quality_Score = 0.4*E_i + 0.3*A_i + 0.3*F_i  
Technical_Score = 0.6*S_i + 0.4*T_i
Final_Score = 0.5*AI_Focused + 0.3*Content_Quality + 0.2*Technical
```

#### Option C: Context-Adaptive Weights
Dynamic weighting based on content type detection:

| Content Type | AI Match | E-E-A-T | Schema | Authority | Freshness | Keyword | Prompt Eff |
|--------------|----------|---------|--------|-----------|-----------|---------|------------|
| News/Blog | 0.25 | 0.20 | 0.10 | 0.15 | 0.15 | 0.08 | 0.07 |
| Product Pages | 0.30 | 0.15 | 0.20 | 0.10 | 0.05 | 0.12 | 0.08 |
| FAQ/Support | 0.35 | 0.10 | 0.25 | 0.05 | 0.05 | 0.10 | 0.10 |

## Implementation Specifications

### Database Schema Extensions
```sql
-- Enhanced segment data
ALTER TABLE ai_visibility_metrics ADD COLUMN keyword_coverage DECIMAL(3,2);
ALTER TABLE ai_visibility_metrics ADD COLUMN prompt_effectiveness DECIMAL(3,2);
ALTER TABLE ai_visibility_metrics ADD COLUMN factual_structure_signal DECIMAL(3,2);
ALTER TABLE ai_visibility_metrics ADD COLUMN ai_match_score DECIMAL(3,2);

-- VCS scoring configuration
CREATE TABLE vcs_weight_profiles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  content_type VARCHAR(50),
  weights JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### TypeScript Interface Updates
```typescript
interface EnhancedFeatureVector extends FeatureVector {
  K_i: number; // Keyword Coverage
  P_i: number; // Prompt Effectiveness  
  F_enhanced: number; // Enhanced Factual Structure
  M_enhanced: number; // Enhanced AI Match Score
}

interface VCSWeightProfile {
  id: string;
  name: string;
  contentType?: string;
  weights: {
    visibility: number;
    expertise: number;
    schema: number;
    queryIntent: number;
    freshness: number;
    authority: number;
    format: number;
    keywordCoverage: number;
    promptEffectiveness: number;
  };
}

interface EnhancedContentSegment extends ContentSegmentComplete {
  vcsScore: number;
  keywordCoverage: number;
  promptEffectiveness: number;
  factualStructureEnhanced: number;
  aiMatchEnhanced: number;
  appliedWeightProfile: string;
}
```

### Enhanced Scoring Algorithm
```typescript
class EnhancedScoringEngine {
  static calculateVCSScore(
    segment: ContentSegmentComplete,
    aiResponses: AISimulationResult[],
    targetQuery: string,
    weightProfile: VCSWeightProfile
  ): number {
    const M_i = this.calculateEnhancedAIMatch(segment, aiResponses);
    const S_i = this.calculateSchemaRelevance(segment);
    const K_i = this.calculateKeywordCoverage(segment, targetQuery);
    const P_i = this.calculatePromptEffectiveness(segment, aiResponses);
    const F_i = this.calculateFactualStructure(segment);
    
    const weights = weightProfile.weights;
    
    return (
      weights.visibility * M_i +
      weights.schema * S_i +
      weights.keywordCoverage * K_i +
      weights.promptEffectiveness * P_i +
      weights.authority * F_i // Using authority weight for factual structure
    );
  }
  
  private static calculateEnhancedAIMatch(
    segment: ContentSegmentComplete,
    aiResponses: AISimulationResult[]
  ): number {
    // Implementation of max similarity across responses
    const segmentEmbedding = await this.getEmbedding(segment.textContent);
    let maxSimilarity = 0;
    
    for (const response of aiResponses) {
      const responseEmbedding = await this.getEmbedding(response.suggestedResponse);
      const similarity = this.cosineSimilarity(segmentEmbedding, responseEmbedding);
      maxSimilarity = Math.max(maxSimilarity, similarity);
    }
    
    return maxSimilarity;
  }
  
  private static calculateKeywordCoverage(
    segment: ContentSegmentComplete,
    targetQuery: string
  ): number {
    const queryTokens = new Set(targetQuery.toLowerCase().split(/\s+/));
    const segmentTokens = new Set(segment.textContent.toLowerCase().split(/\s+/));
    const intersection = new Set([...queryTokens].filter(x => segmentTokens.has(x)));
    
    return intersection.size / queryTokens.size;
  }
  
  private static calculatePromptEffectiveness(
    segment: ContentSegmentComplete,
    aiResponses: AISimulationResult[]
  ): number {
    let mentionCount = 0;
    
    for (const response of aiResponses) {
      if (this.isContentMentioned(segment.textContent, response.suggestedResponse)) {
        mentionCount++;
      }
    }
    
    return mentionCount / aiResponses.length;
  }
}
```

### API Endpoints for VCS
```typescript
// New route for VCS analysis
router.post('/websites/:id/vcs-analysis', async (req, res) => {
  const { weightProfile, targetQuery } = req.body;
  
  const websiteId = parseInt(req.params.id);
  const website = await storage.getWebsite(websiteId);
  
  if (!website) {
    return res.status(404).json({ error: 'Website not found' });
  }
  
  try {
    const vcsAnalysis = await VCSAnalysisEngine.analyzeWebsite(
      websiteId,
      website.url,
      weightProfile,
      targetQuery
    );
    
    res.json(vcsAnalysis);
  } catch (error) {
    res.status(500).json({ error: 'Failed to perform VCS analysis' });
  }
});

// Weight profile management
router.get('/vcs/weight-profiles', async (req, res) => {
  const profiles = await storage.getVCSWeightProfiles();
  res.json(profiles);
});

router.post('/vcs/weight-profiles', async (req, res) => {
  const profile = await storage.createVCSWeightProfile(req.body);
  res.json(profile);
});
```

## Migration Strategy

### Phase 1: Foundation (Week 1-2)
1. Extend database schema with VCS fields
2. Add keyword coverage and prompt effectiveness calculations
3. Implement enhanced AI match scoring with max similarity
4. Create weight profile management system

### Phase 2: Integration (Week 3-4)
1. Integrate VCS scoring alongside existing heatmap system
2. Add content type detection for adaptive weighting
3. Create VCS-specific visualization components
4. Implement A/B testing framework for weight optimization

### Phase 3: Enhancement (Week 5-6)
1. Add advanced keyword analysis (TF-IDF, semantic expansion)
2. Implement factual structure detection (citations, data, etc.)
3. Create delta scoring for before/after content changes
4. Add page-level aggregation and reporting

### Phase 4: Optimization (Week 7-8)
1. Performance optimization for real-time analysis
2. Caching strategies for embedding calculations
3. User interface enhancements and customization options
4. Advanced analytics and reporting features

## Expected Benefits

### Immediate Value
- More accurate AI visibility predictions through direct simulation measurement
- Explicit keyword optimization guidance
- Enhanced semantic similarity analysis

### Long-term Strategic Value
- Foundation for AI-first content optimization
- Competitive differentiation through advanced scoring
- Data for training custom AI visibility models
- Platform for prompt engineering and testing

## Success Metrics
- **Accuracy Improvement**: 15-25% better prediction of actual AI citation rates
- **User Engagement**: 30%+ increase in recommendation implementation
- **Performance**: Sub-2-second analysis for pages up to 10k words
- **Adoption**: 80%+ of users preferring VCS-enhanced analysis over current system

This framework provides a comprehensive roadmap for enhancing Geopt's heatmap system with VCS insights while maintaining the strengths of our current research-backed approach.