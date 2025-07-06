/**
 * Mathematical Models for Advanced GEO Optimization
 * Implements dynamical systems, network analysis, and predictive modeling
 */

export interface RelevanceDecayModel {
  initialRelevance: number;
  decayRate: number;
  lastUpdate: Date;
  currentRelevance: number;
  predictedDecayDate: Date;
  minThreshold: number;
}

export interface VisibilityState {
  state: 'visible' | 'latent' | 'forgotten';
  probability: number;
  transitionMatrix: number[][];
  meanTimeToAbsorption: number;
}

export interface NetworkCentrality {
  pageRank: number;
  eigenvectorCentrality: number;
  decayAwareCentrality: number;
  authorityScore: number;
}

export interface RetrievalProbability {
  semanticSimilarity: number;
  authorityWeight: number;
  freshnessWeight: number;
  overallProbability: number;
  confidenceInterval: [number, number];
}

/**
 * 1. Relevance Decay Modeling
 * R(t) = R₀ · e^(-λt)
 */
export class RelevanceDecayCalculator {
  static calculateCurrentRelevance(
    initialRelevance: number,
    decayRate: number,
    daysSinceUpdate: number
  ): number {
    return initialRelevance * Math.exp(-decayRate * daysSinceUpdate);
  }

  static calculateDecayDate(
    initialRelevance: number,
    decayRate: number,
    threshold: number
  ): number {
    // Days until relevance drops below threshold
    return Math.log(initialRelevance / threshold) / decayRate;
  }

  static getOptimalRefreshFrequency(
    decayRate: number,
    threshold: number,
    initialRelevance: number = 1.0
  ): number {
    // Frequency in days to maintain above threshold
    return this.calculateDecayDate(initialRelevance, decayRate, threshold) * 0.8; // 20% buffer
  }

  static analyzeDecayPattern(historicalData: Array<{ date: Date; relevance: number }>): {
    estimatedDecayRate: number;
    r2: number;
    prediction: RelevanceDecayModel;
  } {
    if (historicalData.length < 2) {
      throw new Error("Need at least 2 data points for decay analysis");
    }

    // Linear regression on log(relevance) vs time
    const baseDate = historicalData[0].date.getTime();
    const points = historicalData.map(d => ({
      x: (d.date.getTime() - baseDate) / (1000 * 60 * 60 * 24), // days
      y: Math.log(d.relevance)
    }));

    const n = points.length;
    const sumX = points.reduce((sum, p) => sum + p.x, 0);
    const sumY = points.reduce((sum, p) => sum + p.y, 0);
    const sumXY = points.reduce((sum, p) => sum + p.x * p.y, 0);
    const sumX2 = points.reduce((sum, p) => sum + p.x * p.x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const decayRate = -slope; // Negative slope becomes positive decay rate
    const initialRelevance = Math.exp(intercept);

    // Calculate R²
    const yMean = sumY / n;
    const ssRes = points.reduce((sum, p) => {
      const predicted = slope * p.x + intercept;
      return sum + Math.pow(p.y - predicted, 2);
    }, 0);
    const ssTot = points.reduce((sum, p) => sum + Math.pow(p.y - yMean, 2), 0);
    const r2 = 1 - (ssRes / ssTot);

    const lastUpdate = historicalData[historicalData.length - 1].date;
    const daysSinceUpdate = (Date.now() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24);
    const currentRelevance = this.calculateCurrentRelevance(initialRelevance, decayRate, daysSinceUpdate);
    const daysToDecay = this.calculateDecayDate(currentRelevance, decayRate, 0.1); // 10% threshold
    const predictedDecayDate = new Date(Date.now() + daysToDecay * 24 * 60 * 60 * 1000);

    return {
      estimatedDecayRate: decayRate,
      r2,
      prediction: {
        initialRelevance,
        decayRate,
        lastUpdate,
        currentRelevance,
        predictedDecayDate,
        minThreshold: 0.1
      }
    };
  }
}

/**
 * 2. Markov Chain Visibility States
 */
export class VisibilityMarkovChain {
  // Transition matrix: [visible, latent, forgotten]
  private static defaultTransitionMatrix = [
    [0.85, 0.12, 0.03], // from visible
    [0.20, 0.65, 0.15], // from latent  
    [0.05, 0.15, 0.80]  // from forgotten
  ];

  static calculateStateDistribution(
    currentState: number, // 0=visible, 1=latent, 2=forgotten
    steps: number,
    transitionMatrix: number[][] = this.defaultTransitionMatrix
  ): number[] {
    let state = [0, 0, 0];
    state[currentState] = 1;

    for (let i = 0; i < steps; i++) {
      const newState = [0, 0, 0];
      for (let j = 0; j < 3; j++) {
        for (let k = 0; k < 3; k++) {
          newState[j] += state[k] * transitionMatrix[k][j];
        }
      }
      state = newState;
    }

    return state;
  }

  static calculateAbsorptionTime(
    fromState: number,
    transitionMatrix: number[][] = this.defaultTransitionMatrix
  ): number {
    // Calculate expected time to reach "forgotten" state
    // Using fundamental matrix approach for absorbing chains
    
    // For simplicity, approximate using geometric series
    const stayProbability = transitionMatrix[fromState][fromState];
    return 1 / (1 - stayProbability);
  }

  static analyzeVisibilityRisk(
    currentMetrics: {
      aiVisibilityScore: number;
      mentionsCount: number;
      daysSinceUpdate: number;
    }
  ): VisibilityState {
    // Heuristic mapping of metrics to states
    let state: 'visible' | 'latent' | 'forgotten';
    let stateIndex: number;

    if (currentMetrics.aiVisibilityScore > 0.7 && currentMetrics.daysSinceUpdate < 30) {
      state = 'visible';
      stateIndex = 0;
    } else if (currentMetrics.aiVisibilityScore > 0.3 || currentMetrics.daysSinceUpdate < 90) {
      state = 'latent';
      stateIndex = 1;
    } else {
      state = 'forgotten';
      stateIndex = 2;
    }

    const futureDistribution = this.calculateStateDistribution(stateIndex, 30); // 30 steps
    const meanTime = this.calculateAbsorptionTime(stateIndex);

    return {
      state,
      probability: futureDistribution[stateIndex],
      transitionMatrix: this.defaultTransitionMatrix,
      meanTimeToAbsorption: meanTime
    };
  }
}

/**
 * 3. Network Centrality Calculations
 */
export class NetworkCentralityCalculator {
  static calculatePageRank(
    adjacencyMatrix: number[][],
    dampingFactor: number = 0.85,
    iterations: number = 100
  ): number[] {
    const n = adjacencyMatrix.length;
    let ranks = new Array(n).fill(1 / n);

    for (let iter = 0; iter < iterations; iter++) {
      const newRanks = new Array(n).fill(0);
      
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (adjacencyMatrix[j][i] > 0) {
            const outDegree = adjacencyMatrix[j].reduce((sum, val) => sum + val, 0);
            newRanks[i] += dampingFactor * ranks[j] * adjacencyMatrix[j][i] / outDegree;
          }
        }
        newRanks[i] += (1 - dampingFactor) / n;
      }
      
      ranks = newRanks;
    }

    return ranks;
  }

  static calculateDecayAwareCentrality(
    citationNetwork: Array<{
      source: string;
      target: string;
      weight: number;
      date: Date;
    }>,
    decayRate: number = 0.1
  ): Map<string, number> {
    const nodes = new Set<string>();
    citationNetwork.forEach(edge => {
      nodes.add(edge.source);
      nodes.add(edge.target);
    });

    const nodeList = Array.from(nodes);
    const n = nodeList.length;
    const nodeIndex = new Map(nodeList.map((node, i) => [node, i]));

    // Build decay-weighted adjacency matrix
    const adjacencyMatrix = Array(n).fill(null).map(() => Array(n).fill(0));
    const now = Date.now();

    citationNetwork.forEach(edge => {
      const sourceIdx = nodeIndex.get(edge.source)!;
      const targetIdx = nodeIndex.get(edge.target)!;
      const daysSince = (now - edge.date.getTime()) / (1000 * 60 * 60 * 24);
      const decayWeight = Math.exp(-decayRate * daysSince);
      adjacencyMatrix[sourceIdx][targetIdx] += edge.weight * decayWeight;
    });

    const pageRanks = this.calculatePageRank(adjacencyMatrix);
    
    const centralityMap = new Map<string, number>();
    nodeList.forEach((node, i) => {
      centralityMap.set(node, pageRanks[i]);
    });

    return centralityMap;
  }
}

/**
 * 4. LLM Retrieval Probability Modeling
 */
export class RetrievalProbabilityCalculator {
  static calculateSemanticSimilarity(
    queryEmbedding: number[],
    documentEmbedding: number[]
  ): number {
    if (queryEmbedding.length !== documentEmbedding.length) {
      throw new Error("Embedding dimensions must match");
    }

    // Cosine similarity
    let dotProduct = 0;
    let queryMagnitude = 0;
    let docMagnitude = 0;

    for (let i = 0; i < queryEmbedding.length; i++) {
      dotProduct += queryEmbedding[i] * documentEmbedding[i];
      queryMagnitude += queryEmbedding[i] * queryEmbedding[i];
      docMagnitude += documentEmbedding[i] * documentEmbedding[i];
    }

    return dotProduct / (Math.sqrt(queryMagnitude) * Math.sqrt(docMagnitude));
  }

  static calculateRetrievalProbability(
    query: string,
    document: {
      content: string;
      authority: number;
      freshness: number; // days since last update
      embedding?: number[];
    },
    queryEmbedding?: number[]
  ): RetrievalProbability {
    // Simple TF-IDF-like relevance (in practice, use embeddings)
    const queryTerms = query.toLowerCase().split(/\s+/);
    const docTerms = document.content.toLowerCase().split(/\s+/);
    
    let tfIdfScore = 0;
    queryTerms.forEach(term => {
      const tf = docTerms.filter(t => t === term).length / docTerms.length;
      if (tf > 0) {
        tfIdfScore += tf * Math.log(1 / tf); // simplified IDF
      }
    });

    // Semantic similarity (if embeddings available)
    let semanticSimilarity = 0;
    if (queryEmbedding && document.embedding) {
      semanticSimilarity = this.calculateSemanticSimilarity(queryEmbedding, document.embedding);
    }

    const relevanceScore = tfIdfScore + semanticSimilarity;
    
    // Authority weight (0-1)
    const authorityWeight = Math.min(document.authority, 1);
    
    // Freshness weight (decay over time)
    const freshnessWeight = Math.exp(-0.01 * document.freshness); // 1% decay per day
    
    // Combined score using softmax-like function
    const combinedScore = relevanceScore * authorityWeight * freshnessWeight;
    const overallProbability = 1 / (1 + Math.exp(-combinedScore)); // sigmoid

    // Simple confidence interval (±10%)
    const margin = overallProbability * 0.1;
    const confidenceInterval: [number, number] = [
      Math.max(0, overallProbability - margin),
      Math.min(1, overallProbability + margin)
    ];

    return {
      semanticSimilarity,
      authorityWeight,
      freshnessWeight,
      overallProbability,
      confidenceInterval
    };
  }
}

/**
 * 5. Control Theory for Visibility Management
 */
export class VisibilityControlSystem {
  static calculateOptimalActions(
    currentState: {
      visibility: number;
      authority: number;
      freshness: number;
    },
    targetState: {
      visibility: number;
      authority: number;
      freshness: number;
    },
    constraints: {
      maxContentUpdates: number;
      maxPREfforts: number;
      timeHorizon: number; // days
    }
  ): {
    contentUpdateFrequency: number;
    prCampaignIntensity: number;
    expectedOutcome: number;
    timeToTarget: number;
  } {
    // Simplified MPC-like approach
    const visibilityGap = targetState.visibility - currentState.visibility;
    const authorityGap = targetState.authority - currentState.authority;
    const freshnessGap = targetState.freshness - currentState.freshness;

    // Control gains (tuned heuristically)
    const contentUpdateGain = 0.1; // visibility improvement per update
    const prGain = 0.05; // authority improvement per PR effort

    // Calculate required actions
    const requiredContentUpdates = Math.max(0, visibilityGap / contentUpdateGain);
    const requiredPREfforts = Math.max(0, authorityGap / prGain);

    // Apply constraints
    const contentUpdateFrequency = Math.min(
      requiredContentUpdates / constraints.timeHorizon,
      constraints.maxContentUpdates / constraints.timeHorizon
    );

    const prCampaignIntensity = Math.min(
      requiredPREfforts / constraints.timeHorizon,
      constraints.maxPREfforts / constraints.timeHorizon
    );

    // Predict outcome
    const achievableVisibilityGain = contentUpdateFrequency * constraints.timeHorizon * contentUpdateGain;
    const achievableAuthorityGain = prCampaignIntensity * constraints.timeHorizon * prGain;
    
    const expectedOutcome = Math.min(
      currentState.visibility + achievableVisibilityGain,
      targetState.visibility
    );

    const timeToTarget = visibilityGap / (contentUpdateFrequency * contentUpdateGain);

    return {
      contentUpdateFrequency,
      prCampaignIntensity,
      expectedOutcome,
      timeToTarget: Math.max(1, timeToTarget)
    };
  }
}

// Utility functions for integration with existing Geopt metrics
export class MathematicalGEOAnalyzer {
  static analyzeWebsiteWithMath(website: {
    id: number;
    url: string;
    metrics: Array<{
      date: Date;
      aiVisibilityScore: number;
      mentionsCount: number;
      eeatScore: number;
    }>;
  }) {
    const latestMetric = website.metrics[website.metrics.length - 1];
    const daysSinceUpdate = (Date.now() - latestMetric.date.getTime()) / (1000 * 60 * 60 * 24);

    // 1. Decay Analysis
    let decayAnalysis = null;
    if (website.metrics.length >= 2) {
      try {
        const historicalData = website.metrics.map(m => ({
          date: m.date,
          relevance: m.aiVisibilityScore
        }));
        decayAnalysis = RelevanceDecayCalculator.analyzeDecayPattern(historicalData);
      } catch (error) {
        console.warn("Could not calculate decay analysis:", error);
      }
    }

    // 2. Visibility State Analysis
    const visibilityState = VisibilityMarkovChain.analyzeVisibilityRisk({
      aiVisibilityScore: latestMetric.aiVisibilityScore,
      mentionsCount: latestMetric.mentionsCount,
      daysSinceUpdate
    });

    // 3. Control System Recommendations
    const controlRecommendations = VisibilityControlSystem.calculateOptimalActions(
      {
        visibility: latestMetric.aiVisibilityScore,
        authority: latestMetric.eeatScore,
        freshness: Math.max(0, 1 - daysSinceUpdate / 30) // 30-day freshness window
      },
      {
        visibility: 0.9,
        authority: 0.85,
        freshness: 0.95
      },
      {
        maxContentUpdates: 10,
        maxPREfforts: 5,
        timeHorizon: 30
      }
    );

    return {
      decayAnalysis,
      visibilityState,
      controlRecommendations,
      mathematicalInsights: {
        riskLevel: visibilityState.state === 'forgotten' ? 'high' : 
                  visibilityState.state === 'latent' ? 'medium' : 'low',
        recommendedActionFrequency: controlRecommendations.contentUpdateFrequency,
        timeToDecay: decayAnalysis?.prediction.predictedDecayDate || null,
        confidenceScore: decayAnalysis?.r2 || 0
      }
    };
  }
}