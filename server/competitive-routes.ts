import { Router } from 'express';
import { z } from 'zod';
import { storage } from './storage';
import { insertCompetitorSchema, insertPromptResponseSchema, insertCompetitiveAnalysisSchema } from '../shared/schema';
import { analyzeCompetitiveResponse, generateCompetitiveInsights, calculateCompetitiveScores } from './competitive-analysis';

const router = Router();

// Get competitors for organization
router.get('/competitors', async (req, res) => {
  try {
    const { organizationId } = req.query;
    
    if (!organizationId) {
      return res.status(400).json({ error: 'Organization ID is required' });
    }

    const competitors = await storage.listCompetitors(parseInt(organizationId as string));
    res.json(competitors);
  } catch (error) {
    console.error('Error fetching competitors:', error);
    res.status(500).json({ error: 'Failed to fetch competitors' });
  }
});

// Create new competitor
router.post('/competitors', async (req, res) => {
  try {
    const validatedData = insertCompetitorSchema.parse(req.body);
    const competitor = await storage.createCompetitor(validatedData);
    res.status(201).json(competitor);
  } catch (error) {
    console.error('Error creating competitor:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create competitor' });
  }
});

// Update competitor
router.patch('/competitors/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updates = req.body;
    
    const competitor = await storage.updateCompetitor(id, updates);
    if (!competitor) {
      return res.status(404).json({ error: 'Competitor not found' });
    }
    
    res.json(competitor);
  } catch (error) {
    console.error('Error updating competitor:', error);
    res.status(500).json({ error: 'Failed to update competitor' });
  }
});

// Delete competitor
router.delete('/competitors/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const success = await storage.deleteCompetitor(id);
    
    if (!success) {
      return res.status(404).json({ error: 'Competitor not found' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting competitor:', error);
    res.status(500).json({ error: 'Failed to delete competitor' });
  }
});

// Get prompt responses for execution
router.get('/prompt-responses', async (req, res) => {
  try {
    const { promptExecutionId } = req.query;
    
    if (!promptExecutionId) {
      return res.status(400).json({ error: 'Prompt execution ID is required' });
    }

    const responses = await storage.listPromptResponses(parseInt(promptExecutionId as string));
    res.json(responses);
  } catch (error) {
    console.error('Error fetching prompt responses:', error);
    res.status(500).json({ error: 'Failed to fetch prompt responses' });
  }
});

// Create prompt response with competitive analysis
router.post('/prompt-responses', async (req, res) => {
  try {
    const validatedData = insertPromptResponseSchema.parse(req.body);
    const response = await storage.createPromptResponse(validatedData);
    res.status(201).json(response);
  } catch (error) {
    console.error('Error creating prompt response:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create prompt response' });
  }
});

// Get competitive analysis
router.get('/competitive-analysis', async (req, res) => {
  try {
    const { organizationId, promptTemplateId } = req.query;
    
    if (!organizationId) {
      return res.status(400).json({ error: 'Organization ID is required' });
    }

    let analyses;
    if (promptTemplateId) {
      analyses = await storage.getCompetitiveAnalysisByTemplate(parseInt(promptTemplateId as string));
    } else {
      analyses = await storage.listCompetitiveAnalysis(parseInt(organizationId as string));
    }
    
    res.json(analyses);
  } catch (error) {
    console.error('Error fetching competitive analysis:', error);
    res.status(500).json({ error: 'Failed to fetch competitive analysis' });
  }
});

// Create competitive analysis
router.post('/competitive-analysis', async (req, res) => {
  try {
    const validatedData = insertCompetitiveAnalysisSchema.parse(req.body);
    const analysis = await storage.createCompetitiveAnalysis(validatedData);
    res.status(201).json(analysis);
  } catch (error) {
    console.error('Error creating competitive analysis:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create competitive analysis' });
  }
});

// Analyze prompt execution for competitive insights
router.post('/competitive-analysis/analyze', async (req, res) => {
  try {
    const { promptExecutionId, organizationId } = req.body;
    
    if (!promptExecutionId || !organizationId) {
      return res.status(400).json({ error: 'Prompt execution ID and organization ID are required' });
    }

    // Get prompt execution details
    const execution = await storage.getPromptExecution(promptExecutionId);
    if (!execution) {
      return res.status(404).json({ error: 'Prompt execution not found' });
    }

    // Get competitors
    const competitors = await storage.listCompetitors(organizationId);
    
    // Mock business data for now - in real implementation, get from user profile
    const userBusiness = {
      name: 'Your Business',
      website: 'https://yourbusiness.com',
      industry: 'Technology'
    };

    // Analyze the response for competitive mentions
    const competitiveAnalysis = await analyzeCompetitiveResponse({
      promptText: execution.prompt || '',
      aiResponse: execution.result || '',
      userBusiness,
      competitors,
      platform: execution.model || 'unknown'
    });

    // Create prompt response record
    const promptResponse = await storage.createPromptResponse({
      promptExecutionId: execution.id,
      platform: execution.model || 'unknown',
      fullResponse: execution.result || '',
      userBusinessMentioned: competitiveAnalysis.userMention.businessMentioned,
      userBusinessPosition: competitiveAnalysis.userMention.position || null,
      userBusinessContext: competitiveAnalysis.userMention.context || null,
      competitorMentions: competitiveAnalysis.competitorMentions,
      responseQuality: competitiveAnalysis.qualityMetrics.responseQuality.toString(),
      accuracy: competitiveAnalysis.qualityMetrics.accuracy.toString(),
      completeness: competitiveAnalysis.qualityMetrics.completeness.toString(),
      relevance: competitiveAnalysis.qualityMetrics.relevance.toString(),
      totalMentions: competitiveAnalysis.totalMentions,
    });

    res.json({
      analysis: competitiveAnalysis,
      promptResponse,
      insights: competitiveAnalysis.insights
    });

  } catch (error) {
    console.error('Error analyzing competitive response:', error);
    res.status(500).json({ error: 'Failed to analyze competitive response' });
  }
});

// Get competitive metrics summary
router.get('/competitive-metrics', async (req, res) => {
  try {
    const { organizationId, promptTemplateId } = req.query;
    
    if (!organizationId) {
      return res.status(400).json({ error: 'Organization ID is required' });
    }

    // Get all prompt responses for analysis
    const responses = await storage.listPromptResponses(
      promptTemplateId ? parseInt(promptTemplateId as string) : 0
    );
    
    // Get competitors
    const competitors = await storage.listCompetitors(parseInt(organizationId as string));
    
    // Calculate competitive scores
    const metrics = calculateCompetitiveScores(responses, competitors);
    
    // Generate insights
    const insights = generateCompetitiveInsights(responses, competitors);
    
    res.json({
      ...metrics,
      insights,
      totalResponses: responses.length,
      activeCompetitors: competitors.filter(c => c.isActive).length
    });

  } catch (error) {
    console.error('Error fetching competitive metrics:', error);
    res.status(500).json({ error: 'Failed to fetch competitive metrics' });
  }
});

export default router;