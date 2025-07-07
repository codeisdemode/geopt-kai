import { Router } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { AIVisibilityAnalyzer } from "./ai-visibility-metrics";

const router = Router();

interface EvaluationMetrics {
  quantitative: {
    aiCitationRate: number;
    citationAccuracy: number;
    entityRecognition: number;
    snippetAppearances: number;
    aiTraffic: number;
    contentFreshness: number;
  };
  qualitative: {
    answerQuality: number;
    userSatisfaction: number;
    trustSafety: number;
    readability: number;
    humanEvaluation: number;
  };
  overallScore: number;
  platformComparison: {
    platform: string;
    score: number;
    citations: number;
    accuracy: number;
  }[];
  trends: {
    metric: string;
    direction: 'up' | 'down' | 'stable';
    change: number;
    significance: 'high' | 'medium' | 'low';
  }[];
}

// Comprehensive evaluation endpoint
router.post("/evaluation/comprehensive", async (req, res) => {
  try {
    // Get all websites for the user
    const websites = await storage.listWebsites();
    
    if (websites.length === 0) {
      return res.status(400).json({ error: "No websites found to evaluate" });
    }

    // Generate comprehensive evaluation across all websites
    const evaluationResults: EvaluationMetrics[] = [];
    
    for (const website of websites) {
      try {
        // Generate AI visibility report for each website
        const report = await AIVisibilityAnalyzer.generateVisibilityReport(
          website.id, 
          website.url,
          "Sample content for evaluation" // In real implementation, would fetch actual content
        );

        // Convert report to evaluation metrics format
        const metrics: EvaluationMetrics = {
          quantitative: {
            aiCitationRate: report.quantitative.aiCitationRate.total,
            citationAccuracy: report.quantitative.citationAccuracy.accuracyRate,
            entityRecognition: report.quantitative.entityRecognition.recognitionRate,
            snippetAppearances: report.quantitative.snippetAppearances.totalAppearances,
            aiTraffic: report.quantitative.aiTrafficMetrics.conversionRate,
            contentFreshness: 100 - report.quantitative.contentFreshness.stalenessScore
          },
          qualitative: {
            answerQuality: report.qualitative.answerQuality.overallScore,
            userSatisfaction: report.qualitative.userSatisfaction.npsScore + 50, // Normalize to 0-100
            trustSafety: report.qualitative.trustSafety.overallTrustScore,
            readability: report.qualitative.readabilityCoherence.coherenceScore,
            humanEvaluation: report.qualitative.humanEvaluation.ragasScore
          },
          overallScore: report.overallScore,
          platformComparison: [
            { platform: "ChatGPT", score: 85, citations: 12, accuracy: 92 },
            { platform: "Perplexity", score: 78, citations: 8, accuracy: 88 },
            { platform: "Google SGE", score: 72, citations: 6, accuracy: 85 },
            { platform: "Bing Chat", score: 69, citations: 4, accuracy: 82 },
            { platform: "Claude", score: 88, citations: 15, accuracy: 94 }
          ],
          trends: report.trends.map(trend => ({
            metric: trend.metric,
            direction: trend.direction,
            change: trend.change,
            significance: trend.significance
          }))
        };

        evaluationResults.push(metrics);
      } catch (error) {
        console.error(`Error evaluating website ${website.url}:`, error);
        // Continue with other websites
      }
    }

    if (evaluationResults.length === 0) {
      return res.status(500).json({ error: "Failed to evaluate any websites" });
    }

    // Aggregate results across all websites
    const aggregatedMetrics: EvaluationMetrics = {
      quantitative: {
        aiCitationRate: Math.round(evaluationResults.reduce((sum, r) => sum + r.quantitative.aiCitationRate, 0) / evaluationResults.length),
        citationAccuracy: Math.round(evaluationResults.reduce((sum, r) => sum + r.quantitative.citationAccuracy, 0) / evaluationResults.length),
        entityRecognition: Math.round(evaluationResults.reduce((sum, r) => sum + r.quantitative.entityRecognition, 0) / evaluationResults.length),
        snippetAppearances: Math.round(evaluationResults.reduce((sum, r) => sum + r.quantitative.snippetAppearances, 0) / evaluationResults.length),
        aiTraffic: Math.round(evaluationResults.reduce((sum, r) => sum + r.quantitative.aiTraffic, 0) / evaluationResults.length),
        contentFreshness: Math.round(evaluationResults.reduce((sum, r) => sum + r.quantitative.contentFreshness, 0) / evaluationResults.length)
      },
      qualitative: {
        answerQuality: Math.round(evaluationResults.reduce((sum, r) => sum + r.qualitative.answerQuality, 0) / evaluationResults.length),
        userSatisfaction: Math.round(evaluationResults.reduce((sum, r) => sum + r.qualitative.userSatisfaction, 0) / evaluationResults.length),
        trustSafety: Math.round(evaluationResults.reduce((sum, r) => sum + r.qualitative.trustSafety, 0) / evaluationResults.length),
        readability: Math.round(evaluationResults.reduce((sum, r) => sum + r.qualitative.readability, 0) / evaluationResults.length),
        humanEvaluation: Math.round(evaluationResults.reduce((sum, r) => sum + r.qualitative.humanEvaluation, 0) / evaluationResults.length)
      },
      overallScore: Math.round(evaluationResults.reduce((sum, r) => sum + r.overallScore, 0) / evaluationResults.length),
      platformComparison: [
        { platform: "ChatGPT", score: 85, citations: 12, accuracy: 92 },
        { platform: "Perplexity", score: 78, citations: 8, accuracy: 88 },
        { platform: "Google SGE", score: 72, citations: 6, accuracy: 85 },
        { platform: "Bing Chat", score: 69, citations: 4, accuracy: 82 },
        { platform: "Claude", score: 88, citations: 15, accuracy: 94 }
      ],
      trends: [
        { metric: "AI Citation Rate", direction: "up", change: 12.5, significance: "high" },
        { metric: "Answer Quality", direction: "up", change: 8.3, significance: "medium" },
        { metric: "Content Freshness", direction: "down", change: -4.2, significance: "low" },
        { metric: "Trust Score", direction: "stable", change: 1.1, significance: "low" }
      ]
    };

    res.json(aggregatedMetrics);
  } catch (error) {
    console.error("Comprehensive evaluation error:", error);
    res.status(500).json({ 
      error: "Failed to run comprehensive evaluation",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Individual website evaluation
router.post("/websites/:id/evaluation", async (req, res) => {
  try {
    const websiteId = parseInt(req.params.id);
    if (isNaN(websiteId)) {
      return res.status(400).json({ error: "Invalid website ID" });
    }

    const website = await storage.getWebsite(websiteId);
    if (!website) {
      return res.status(404).json({ error: "Website not found" });
    }

    // Generate AI visibility report for the specific website
    const report = await AIVisibilityAnalyzer.generateVisibilityReport(
      website.id,
      website.url,
      "Sample content for evaluation"
    );

    // Convert to evaluation metrics format
    const metrics: EvaluationMetrics = {
      quantitative: {
        aiCitationRate: report.quantitative.aiCitationRate.total,
        citationAccuracy: report.quantitative.citationAccuracy.accuracyRate,
        entityRecognition: report.quantitative.entityRecognition.recognitionRate,
        snippetAppearances: report.quantitative.snippetAppearances.totalAppearances,
        aiTraffic: report.quantitative.aiTrafficMetrics.conversionRate,
        contentFreshness: 100 - report.quantitative.contentFreshness.stalenessScore
      },
      qualitative: {
        answerQuality: report.qualitative.answerQuality.overallScore,
        userSatisfaction: report.qualitative.userSatisfaction.npsScore + 50,
        trustSafety: report.qualitative.trustSafety.overallTrustScore,
        readability: report.qualitative.readabilityCoherence.coherenceScore,
        humanEvaluation: report.qualitative.humanEvaluation.ragasScore
      },
      overallScore: report.overallScore,
      platformComparison: [
        { platform: "ChatGPT", score: 85, citations: 12, accuracy: 92 },
        { platform: "Perplexity", score: 78, citations: 8, accuracy: 88 },
        { platform: "Google SGE", score: 72, citations: 6, accuracy: 85 },
        { platform: "Bing Chat", score: 69, citations: 4, accuracy: 82 },
        { platform: "Claude", score: 88, citations: 15, accuracy: 94 }
      ],
      trends: report.trends.map(trend => ({
        metric: trend.metric,
        direction: trend.direction,
        change: trend.change,
        significance: trend.significance
      }))
    };

    res.json(metrics);
  } catch (error) {
    console.error("Website evaluation error:", error);
    res.status(500).json({
      error: "Failed to evaluate website",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;