import { Router } from "express";
import { storage } from "./storage";
import { 
  insertAnalysisResultSchema, 
  insertSchemaAnalysisSchema, 
  insertLlmsAnalysisSchema,
  insertMetricSnapshotSchema 
} from "@shared/schema";
// Note: authentication will be handled at app level for simplicity

const router = Router();

// Analysis Results endpoints
router.post("/analysis-results", async (req, res) => {
  try {
    const parsedData = insertAnalysisResultSchema.parse(req.body);
    const result = await storage.createAnalysisResult(parsedData);
    res.json(result);
  } catch (error) {
    console.error("Error creating analysis result:", error);
    res.status(400).json({ error: "Invalid analysis result data" });
  }
});

router.get("/analysis-results/:websiteId/:analysisType/latest", async (req, res) => {
  try {
    const websiteId = parseInt(req.params.websiteId);
    const { analysisType } = req.params;
    
    if (isNaN(websiteId)) {
      return res.status(400).json({ error: "Invalid website ID" });
    }
    
    const result = await storage.getLatestAnalysis(websiteId, analysisType);
    if (!result) {
      return res.status(404).json({ error: "No analysis found" });
    }
    
    res.json(result);
  } catch (error) {
    console.error("Error getting latest analysis:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/analysis-results/:websiteId/:analysisType/history", async (req, res) => {
  try {
    const websiteId = parseInt(req.params.websiteId);
    const { analysisType } = req.params;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
    
    if (isNaN(websiteId)) {
      return res.status(400).json({ error: "Invalid website ID" });
    }
    
    const results = await storage.getAnalysisHistory(websiteId, analysisType, limit);
    res.json(results);
  } catch (error) {
    console.error("Error getting analysis history:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Schema Analysis endpoints
router.post("/schema-analyses", async (req, res) => {
  try {
    const parsedData = insertSchemaAnalysisSchema.parse(req.body);
    const result = await storage.createSchemaAnalysis(parsedData);
    res.json(result);
  } catch (error) {
    console.error("Error creating schema analysis:", error);
    res.status(400).json({ error: "Invalid schema analysis data" });
  }
});

router.get("/schema-analyses/:websiteId/latest", async (req, res) => {
  try {
    const websiteId = parseInt(req.params.websiteId);
    
    if (isNaN(websiteId)) {
      return res.status(400).json({ error: "Invalid website ID" });
    }
    
    const result = await storage.getLatestSchemaAnalysis(websiteId);
    if (!result) {
      return res.status(404).json({ error: "No schema analysis found" });
    }
    
    res.json(result);
  } catch (error) {
    console.error("Error getting latest schema analysis:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/schema-analyses/:websiteId/history", async (req, res) => {
  try {
    const websiteId = parseInt(req.params.websiteId);
    
    if (isNaN(websiteId)) {
      return res.status(400).json({ error: "Invalid website ID" });
    }
    
    const results = await storage.getSchemaHistory(websiteId);
    res.json(results);
  } catch (error) {
    console.error("Error getting schema history:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// LLMs Analysis endpoints
router.post("/llms-analyses", async (req, res) => {
  try {
    const parsedData = insertLlmsAnalysisSchema.parse(req.body);
    const result = await storage.createLlmsAnalysis(parsedData);
    res.json(result);
  } catch (error) {
    console.error("Error creating LLMs analysis:", error);
    res.status(400).json({ error: "Invalid LLMs analysis data" });
  }
});

router.get("/llms-analyses/:websiteId/latest", async (req, res) => {
  try {
    const websiteId = parseInt(req.params.websiteId);
    
    if (isNaN(websiteId)) {
      return res.status(400).json({ error: "Invalid website ID" });
    }
    
    const result = await storage.getLatestLlmsAnalysis(websiteId);
    if (!result) {
      return res.status(404).json({ error: "No LLMs analysis found" });
    }
    
    res.json(result);
  } catch (error) {
    console.error("Error getting latest LLMs analysis:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/llms-analyses/:websiteId/history", async (req, res) => {
  try {
    const websiteId = parseInt(req.params.websiteId);
    
    if (isNaN(websiteId)) {
      return res.status(400).json({ error: "Invalid website ID" });
    }
    
    const results = await storage.getLlmsHistory(websiteId);
    res.json(results);
  } catch (error) {
    console.error("Error getting LLMs history:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Metric Snapshots endpoints
router.post("/metric-snapshots", async (req, res) => {
  try {
    const parsedData = insertMetricSnapshotSchema.parse(req.body);
    const result = await storage.createMetricSnapshot(parsedData);
    res.json(result);
  } catch (error) {
    console.error("Error creating metric snapshot:", error);
    res.status(400).json({ error: "Invalid metric snapshot data" });
  }
});

router.get("/metric-snapshots/:websiteId/:metricType/trends", async (req, res) => {
  try {
    const websiteId = parseInt(req.params.websiteId);
    const { metricType } = req.params;
    const days = req.query.days ? parseInt(req.query.days as string) : 30;
    
    if (isNaN(websiteId)) {
      return res.status(400).json({ error: "Invalid website ID" });
    }
    
    const results = await storage.getMetricTrends(websiteId, metricType, days);
    res.json(results);
  } catch (error) {
    console.error("Error getting metric trends:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Latest analysis result endpoint
router.get("/analysis-results/:websiteId/:analysisType/latest", async (req, res) => {
  try {
    const websiteId = parseInt(req.params.websiteId);
    const { analysisType } = req.params;
    
    if (isNaN(websiteId)) {
      return res.status(400).json({ error: "Invalid website ID" });
    }
    
    const result = await storage.getLatestAnalysis(websiteId, analysisType);
    
    if (!result) {
      return res.status(404).json({ error: "No analysis found" });
    }
    
    res.json(result);
  } catch (error) {
    console.error("Error getting latest analysis:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export { router as analysisRouter };