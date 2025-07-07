import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Search, 
  FileText, 
  Database, 
  Settings, 
  Map, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  TrendingUp,
  Eye,
  Brain,
  Target,
  Download,
  ExternalLink,
  Lightbulb,
  Zap,
  Info,
  ArrowRight,
  Copy,
  Share2,
  Calendar,
  Hash,
  Type,
  AlignLeft,
  FileCheck,
  Wrench
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/ui/sidebar";

interface GEOAuditReport {
  websiteUrl: string;
  llmsTxt: {
    present: boolean;
    url?: string;
    quality: {
      score: number;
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
  };
  structuredData: {
    present: boolean;
    types: string[];
    coverage: number;
    aiRelevantSchemas: string[];
  };
  robotsTxt: {
    present: boolean;
    llmFriendly: boolean;
    issues: string[];
  };
  sitemap: {
    present: boolean;
    indexed: boolean;
    lastModified?: string;
  };
  aiVisibilityScore: number;
  recommendations: {
    priority: 'critical' | 'high' | 'medium' | 'low';
    category: 'llms-txt' | 'schema' | 'structure' | 'content';
    title: string;
    description: string;
    impact: string;
    implementation: string;
  }[];
}

export default function GEOAuditDashboard() {
  const [auditUrl, setAuditUrl] = useState("");
  const [auditReport, setAuditReport] = useState<GEOAuditReport | null>(null);
  const [showLLMsGenerator, setShowLLMsGenerator] = useState(false);
  const [generatedLLMsContent, setGeneratedLLMsContent] = useState("");
  const queryClient = useQueryClient();

  // Fetch websites for quick audit
  const { data: websites = [] } = useQuery<any[]>({
    queryKey: ["/api/websites"],
  });

  const auditMutation = useMutation({
    mutationFn: async (url: string) => {
      const response = await apiRequest('POST', '/api/geo-audit', { url });
      return response.json();
    },
    onSuccess: (data) => {
      setAuditReport(data);
    },
    onError: (error) => {
      console.error('GEO Audit failed:', error);
      alert('Audit failed. Please check the URL and try again.');
    }
  });

  const generateLLMsContentMutation = useMutation({
    mutationFn: async (websiteUrl: string) => {
      const response = await apiRequest('POST', '/api/generate-llms-content', { url: websiteUrl });
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedLLMsContent(data.content);
      setShowLLMsGenerator(true);
    },
    onError: (error) => {
      console.error('LLMs content generation failed:', error);
      alert('Failed to generate LLMs.txt content. Please try again.');
    }
  });

  const handleAudit = (url: string) => {
    if (!url) {
      alert('Please enter a valid URL');
      return;
    }
    auditMutation.mutate(url);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return "bg-green-100";
    if (score >= 60) return "bg-yellow-100";
    return "bg-red-100";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'llms-txt': return <FileText className="h-4 w-4" />;
      case 'schema': return <Database className="h-4 w-4" />;
      case 'structure': return <Map className="h-4 w-4" />;
      case 'content': return <Brain className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const getIssueIcon = (issue: string) => {
    if (issue.includes('title') || issue.includes('heading')) return <Type className="h-4 w-4" />;
    if (issue.includes('description')) return <AlignLeft className="h-4 w-4" />;
    if (issue.includes('metadata')) return <Hash className="h-4 w-4" />;
    if (issue.includes('structure')) return <FileCheck className="h-4 w-4" />;
    return <AlertTriangle className="h-4 w-4" />;
  };

  const getIssueExplanation = (issue: string) => {
    if (issue.includes('title') || issue.includes('heading')) {
      return "Add a clear title using `# Your Site Title` at the top of your llms.txt file";
    }
    if (issue.includes('description')) {
      return "Include a 1-2 sentence summary using `> This site covers...` format";
    }
    if (issue.includes('metadata')) {
      return "Add structured fields like `Category:`, `Keywords:`, `Last-Updated:`";
    }
    if (issue.includes('brief')) {
      return "Expand content to 200-300 characters minimum for better AI understanding";
    }
    if (issue.includes('long')) {
      return "Consider condensing to under 8000 characters for optimal AI processing";
    }
    return "Click 'Fix This' for specific recommendations";
  };

  const renderScoreBreakdown = (llmsTxt: any) => {
    const checks = [
      { 
        label: "Title Present", 
        passed: llmsTxt.structure.hasTitle, 
        icon: <Type className="h-4 w-4" />,
        explanation: "Clear H1 or Markdown title detected",
        badge: llmsTxt.structure.hasTitle ? "✅ Title Detected" : "❌ Missing H1 or Markdown title"
      },
      { 
        label: "Description Present", 
        passed: llmsTxt.structure.hasDescription, 
        icon: <AlignLeft className="h-4 w-4" />,
        explanation: "Intro paragraph or summary block found",
        badge: llmsTxt.structure.hasDescription ? "✅ Description Found" : "❌ No intro paragraph or > summary block detected"
      },
      { 
        label: "Markdown Structure (##)", 
        passed: llmsTxt.structure.hasMetadata, 
        icon: <Hash className="h-4 w-4" />,
        explanation: "Structured sections using ## headers",
        badge: llmsTxt.structure.hasMetadata ? "✅ Section Headers" : "❗ No Section Headers"
      },
      { 
        label: "Summary Block (>)", 
        passed: llmsTxt.structure.hasDescription, 
        icon: <AlignLeft className="h-4 w-4" />,
        explanation: "Summary block using > markdown syntax",
        badge: llmsTxt.structure.hasDescription ? "✅ Summary Block" : "❗ No Summary Block"
      },
      { 
        label: "AI Readability", 
        passed: llmsTxt.optimization.readabilityScore >= 70, 
        icon: <Brain className="h-4 w-4" />,
        explanation: `Readability score: ${llmsTxt.optimization.readabilityScore}/100`,
        badge: `✅ (${llmsTxt.optimization.readabilityScore})`
      },
      { 
        label: "Content Length", 
        passed: llmsTxt.structure.tokenCount >= 50 && llmsTxt.structure.tokenCount <= 2000, 
        icon: <FileCheck className="h-4 w-4" />,
        explanation: `${llmsTxt.structure.tokenCount} tokens (optimal: 50-2000)`,
        badge: `✅ (${llmsTxt.structure.tokenCount} tokens)`
      }
    ];

    return (
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium mb-3 flex items-center">
          <Target className="mr-2 h-4 w-4" />
          LLMs.txt Quality Score: <span className={`ml-2 font-bold ${getScoreColor(llmsTxt.quality.score)}`}>
            {llmsTxt.quality.score}/100
          </span>
        </h4>
        
        {/* Enhanced Tree-like Structure */}
        <div className="space-y-1 font-mono text-sm">
          <div className="text-gray-600">├── Title Present: {checks[0].badge}</div>
          <div className="text-gray-600">├── Description Present: {checks[1].badge}</div>
          <div className="text-gray-600">├── Markdown Structure (##): {checks[2].badge}</div>
          <div className="text-gray-600">├── Summary Block (&gt;): {checks[3].badge}</div>
          <div className="text-gray-600">├── AI Readability: {checks[4].badge}</div>
          <div className="text-gray-600">└── Content Length: {checks[5].badge}</div>
        </div>

        {/* Interactive Checklist */}
        <div className="space-y-2 mt-4">
          {checks.map((check, index) => (
            <Tooltip key={index}>
              <TooltipTrigger asChild>
                <div className="flex items-center justify-between p-2 bg-white rounded border cursor-help hover:bg-gray-50 transition-colors">
                  <div className="flex items-center">
                    {check.icon}
                    <span className="ml-2 text-sm">{check.label}</span>
                    <Badge 
                      variant={check.passed ? "default" : "destructive"} 
                      className="ml-2 text-xs"
                    >
                      {check.passed ? "Pass" : "Fail"}
                    </Badge>
                  </div>
                  {check.passed ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{check.explanation}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
    );
  };

  const renderHistoricalTracking = (auditReport: any) => {
    // Mock historical data for demonstration
    const historicalData = {
      lastScan: {
        date: "2024-12-15",
        score: auditReport.overallScore - 15,
        issues: auditReport.issues?.length + 3 || 3
      },
      current: {
        date: new Date().toISOString().split('T')[0],
        score: auditReport.overallScore,
        issues: auditReport.issues?.length || 0
      }
    };

    const scoreTrend = historicalData.current.score > historicalData.lastScan.score ? 'improving' : 
                     historicalData.current.score < historicalData.lastScan.score ? 'declining' : 'stable';
    
    const scoreChange = historicalData.current.score - historicalData.lastScan.score;
    const issueChange = historicalData.current.issues - historicalData.lastScan.issues;

    return (
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
        <h4 className="font-medium mb-3 flex items-center text-blue-900">
          <TrendingUp className="mr-2 h-4 w-4" />
          Historical Tracking
        </h4>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-white rounded-lg p-3 border">
            <h5 className="text-sm font-medium text-gray-600 mb-1">Last Scan</h5>
            <div className="text-lg font-bold text-gray-900">{historicalData.lastScan.score}/100</div>
            <div className="text-xs text-gray-500">{historicalData.lastScan.date}</div>
          </div>
          <div className="bg-white rounded-lg p-3 border">
            <h5 className="text-sm font-medium text-gray-600 mb-1">Current</h5>
            <div className="text-lg font-bold text-gray-900">{historicalData.current.score}/100</div>
            <div className="text-xs text-gray-500">{historicalData.current.date}</div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-sm font-medium text-gray-700">Trend:</span>
            <Badge 
              variant={scoreTrend === 'improving' ? 'default' : scoreTrend === 'declining' ? 'destructive' : 'secondary'}
              className="ml-2"
            >
              {scoreTrend === 'improving' && '📈 Improving'}
              {scoreTrend === 'declining' && '📉 Declining'}
              {scoreTrend === 'stable' && '➡️ Stable'}
            </Badge>
          </div>
          <div className="text-right">
            <div className={`text-sm font-medium ${scoreChange > 0 ? 'text-green-600' : scoreChange < 0 ? 'text-red-600' : 'text-gray-600'}`}>
              {scoreChange > 0 ? '+' : ''}{scoreChange} points
            </div>
            <div className="text-xs text-gray-500">
              {issueChange > 0 ? '+' : ''}{issueChange} issues
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="mb-8">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    GEO Audit Dashboard
                  </h1>
                  <p className="text-gray-600 max-w-3xl">
                    Comprehensive LLM-focused SEO analysis. Check if your website is optimized 
                    for AI systems with llms.txt, structured data, and AI-friendly architecture.
                  </p>
                </div>
              </div>
              
              {/* Audit Input */}
              <div className="mt-6 flex gap-4">
                <div className="flex-1 max-w-2xl">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter website URL to audit (e.g., https://example.com)"
                      value={auditUrl}
                      onChange={(e) => setAuditUrl(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAudit(auditUrl)}
                    />
                    <Button
                      onClick={() => handleAudit(auditUrl)}
                      disabled={auditMutation.isPending}
                      className="bg-primary-600 hover:bg-primary-700"
                    >
                      {auditMutation.isPending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Auditing...
                        </>
                      ) : (
                        <>
                          <Search className="mr-2 h-4 w-4" />
                          Run GEO Audit
                        </>
                      )}
                    </Button>
                  </div>
                </div>
                
                {/* Quick Audit Options */}
                {websites.length > 0 && (
                  <div className="flex gap-2">
                    {websites.slice(0, 3).map((website: any) => (
                      <Button
                        key={website.id}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setAuditUrl(website.url);
                          handleAudit(website.url);
                        }}
                        className="text-xs"
                      >
                        <Eye className="mr-1 h-3 w-3" />
                        {new URL(website.url).hostname.replace('www.', '')}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Audit Results */}
            {auditReport && (
              <div className="space-y-6">
                {/* Overall Score */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          AI Visibility Score
                        </h3>
                        <p className="text-sm text-gray-600">
                          Comprehensive score based on LLM-friendly optimization
                        </p>
                      </div>
                      <div className="text-center">
                        <div className={`text-4xl font-bold ${getScoreColor(auditReport.aiVisibilityScore)}`}>
                          {auditReport.aiVisibilityScore}
                        </div>
                        <div className="text-sm text-gray-600">/ 100</div>
                      </div>
                    </div>
                    <Progress value={auditReport.aiVisibilityScore} className="mt-4" />
                  </CardContent>
                </Card>

                {/* Audit Details */}
                <Tabs defaultValue="overview" className="space-y-6">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="llms-txt">LLMs.txt</TabsTrigger>
                    <TabsTrigger value="schema">Schema</TabsTrigger>
                    <TabsTrigger value="structure">Structure</TabsTrigger>
                    <TabsTrigger value="recommendations">Actions</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* LLMs.txt Status */}
                      <Card>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-600">LLMs.txt</p>
                              <p className="text-2xl font-bold">
                                {auditReport.llmsTxt.present ? (
                                  <CheckCircle className="h-8 w-8 text-green-600" />
                                ) : (
                                  <XCircle className="h-8 w-8 text-red-600" />
                                )}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge variant={auditReport.llmsTxt.present ? "default" : "destructive"}>
                                {auditReport.llmsTxt.present ? "Present" : "Missing"}
                              </Badge>
                              {auditReport.llmsTxt.present && (
                                <p className="text-xs text-gray-500 mt-1">
                                  Score: {auditReport.llmsTxt.quality.score}/100
                                </p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Structured Data */}
                      <Card>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-600">Schema Coverage</p>
                              <p className="text-2xl font-bold text-blue-600">
                                {auditReport.structuredData.coverage}%
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge variant={auditReport.structuredData.coverage > 50 ? "default" : "secondary"}>
                                {auditReport.structuredData.types.length} types
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Robots.txt */}
                      <Card>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-600">Robots.txt</p>
                              <p className="text-2xl font-bold">
                                {auditReport.robotsTxt.llmFriendly ? (
                                  <CheckCircle className="h-8 w-8 text-green-600" />
                                ) : (
                                  <AlertTriangle className="h-8 w-8 text-yellow-600" />
                                )}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge variant={auditReport.robotsTxt.llmFriendly ? "default" : "secondary"}>
                                {auditReport.robotsTxt.llmFriendly ? "AI Friendly" : "Check Required"}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Sitemap */}
                      <Card>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-600">Sitemap</p>
                              <p className="text-2xl font-bold">
                                {auditReport.sitemap.present ? (
                                  <CheckCircle className="h-8 w-8 text-green-600" />
                                ) : (
                                  <XCircle className="h-8 w-8 text-red-600" />
                                )}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge variant={auditReport.sitemap.present ? "default" : "destructive"}>
                                {auditReport.sitemap.present ? "Present" : "Missing"}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="llms-txt" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <FileText className="mr-2 h-5 w-5" />
                          LLMs.txt Analysis
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {auditReport.llmsTxt.present ? (
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <h4 className="font-medium">Quality Score</h4>
                              <span className={`text-lg font-bold ${getScoreColor(auditReport.llmsTxt.quality.score)}`}>
                                {auditReport.llmsTxt.quality.score}/100
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                              <div>
                                <p className="text-sm font-medium">Structure Analysis</p>
                                <div className="mt-2 space-y-1">
                                  <div className="flex items-center text-xs">
                                    {auditReport.llmsTxt.structure.hasTitle ? 
                                      <CheckCircle className="h-3 w-3 text-green-600 mr-1" /> : 
                                      <XCircle className="h-3 w-3 text-red-600 mr-1" />
                                    }
                                    Title Present
                                  </div>
                                  <div className="flex items-center text-xs">
                                    {auditReport.llmsTxt.structure.hasDescription ? 
                                      <CheckCircle className="h-3 w-3 text-green-600 mr-1" /> : 
                                      <XCircle className="h-3 w-3 text-red-600 mr-1" />
                                    }
                                    Description Present
                                  </div>
                                  <div className="flex items-center text-xs">
                                    {auditReport.llmsTxt.structure.hasMetadata ? 
                                      <CheckCircle className="h-3 w-3 text-green-600 mr-1" /> : 
                                      <XCircle className="h-3 w-3 text-red-600 mr-1" />
                                    }
                                    Metadata Present
                                  </div>
                                </div>
                              </div>
                              
                              <div>
                                <p className="text-sm font-medium">Content Metrics</p>
                                <div className="mt-2 space-y-1 text-xs">
                                  <div>Lines: {auditReport.llmsTxt.structure.lineCount}</div>
                                  <div>Tokens: {auditReport.llmsTxt.structure.tokenCount}</div>
                                  <div>Readability: {auditReport.llmsTxt.optimization.readabilityScore}/100</div>
                                  <div>AI Optimized: {auditReport.llmsTxt.optimization.aiOptimized ? 'Yes' : 'No'}</div>
                                </div>
                              </div>
                            </div>

                            {/* Enhanced Score Breakdown */}
                            {renderScoreBreakdown(auditReport.llmsTxt)}

                            {/* Historical Tracking */}
                            <div className="mt-4">
                              {renderHistoricalTracking(auditReport)}
                            </div>

                            {auditReport.llmsTxt.quality.issues.length > 0 && (
                              <div className="mt-4">
                                <h4 className="font-medium text-red-700 mb-3 flex items-center">
                                  <AlertTriangle className="mr-2 h-4 w-4" />
                                  Issues Found — Make Actionable
                                </h4>
                                <div className="space-y-3">
                                  {auditReport.llmsTxt.quality.issues.map((issue, index) => (
                                    <Tooltip key={index}>
                                      <TooltipTrigger asChild>
                                        <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200 cursor-help hover:bg-red-100 transition-colors">
                                          <div className="flex items-start">
                                            {getIssueIcon(issue)}
                                            <div className="ml-2">
                                              <span className="text-sm font-medium text-red-800">{issue}</span>
                                              <p className="text-xs text-red-600 mt-1">{getIssueExplanation(issue)}</p>
                                            </div>
                                          </div>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="ml-2 text-xs bg-white hover:bg-red-50"
                                            onClick={() => generateLLMsContentMutation.mutate(auditReport.websiteUrl)}
                                          >
                                            <Wrench className="mr-1 h-3 w-3" />
                                            Fix This
                                          </Button>
                                        </div>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p className="max-w-xs">{getIssueExplanation(issue)}</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* AI Suggestions Section */}
                            {auditReport.llmsTxt.quality.recommendations.length > 0 && (
                              <div className="mt-4">
                                <h4 className="font-medium text-blue-700 mb-3 flex items-center">
                                  <Lightbulb className="mr-2 h-4 w-4" />
                                  AI-Generated Suggestions
                                </h4>
                                <div className="space-y-2">
                                  {auditReport.llmsTxt.quality.recommendations.map((rec, index) => (
                                    <div key={index} className="flex items-start p-3 bg-blue-50 rounded-lg border border-blue-200">
                                      <div className="flex items-center justify-center w-6 h-6 bg-blue-100 rounded-full mr-3 mt-0.5">
                                        <span className="text-xs font-medium text-blue-700">{index + 1}</span>
                                      </div>
                                      <p className="text-sm text-blue-800">{rec}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {auditReport.llmsTxt.url && (
                              <div className="flex gap-2 pt-4 border-t border-gray-200">
                                <Button variant="outline" size="sm" asChild>
                                  <a href={auditReport.llmsTxt.url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    View Current LLMs.txt
                                  </a>
                                </Button>
                                <Button 
                                  size="sm" 
                                  onClick={() => generateLLMsContentMutation.mutate(auditReport.websiteUrl)}
                                  disabled={generateLLMsContentMutation.isPending}
                                >
                                  {generateLLMsContentMutation.isPending ? (
                                    <>
                                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                                      Generating...
                                    </>
                                  ) : (
                                    <>
                                      <Lightbulb className="mr-2 h-4 w-4" />
                                      Generate Improved Version
                                    </>
                                  )}
                                </Button>
                                <Button variant="outline" size="sm">
                                  <Copy className="mr-2 h-4 w-4" />
                                  Copy Content
                                </Button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-8">
                            <XCircle className="mx-auto h-12 w-12 text-red-600 mb-4" />
                            <h4 className="text-lg font-medium text-gray-900 mb-2">LLMs.txt Not Found</h4>
                            <p className="text-gray-600 mb-4">
                              This website doesn't have an llms.txt file, which helps AI systems understand your content.
                            </p>
                            <div className="space-y-3">
                              <Button 
                                onClick={() => generateLLMsContentMutation.mutate(auditReport.websiteUrl)}
                                disabled={generateLLMsContentMutation.isPending}
                                className="bg-blue-600 hover:bg-blue-700"
                              >
                                {generateLLMsContentMutation.isPending ? (
                                  <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Generating...
                                  </>
                                ) : (
                                  <>
                                    <FileText className="mr-2 h-4 w-4" />
                                    Generate LLMs.txt
                                  </>
                                )}
                              </Button>
                              <div className="grid grid-cols-3 gap-2 mt-4">
                                <div className="text-center p-3 bg-gray-50 rounded-lg">
                                  <Type className="h-6 w-6 mx-auto mb-1 text-gray-400" />
                                  <p className="text-xs text-gray-600">Add Title</p>
                                </div>
                                <div className="text-center p-3 bg-gray-50 rounded-lg">
                                  <AlignLeft className="h-6 w-6 mx-auto mb-1 text-gray-400" />
                                  <p className="text-xs text-gray-600">Add Summary</p>
                                </div>
                                <div className="text-center p-3 bg-gray-50 rounded-lg">
                                  <Hash className="h-6 w-6 mx-auto mb-1 text-gray-400" />
                                  <p className="text-xs text-gray-600">Add Metadata</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="schema" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Database className="mr-2 h-5 w-5" />
                          Structured Data Analysis
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <h4 className="font-medium">Coverage</h4>
                            <span className="text-lg font-bold text-blue-600">
                              {auditReport.structuredData.coverage}%
                            </span>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Schema Types Found</h4>
                            <div className="flex flex-wrap gap-2">
                              {auditReport.structuredData.types.map((type, index) => (
                                <Badge key={index} variant="outline">
                                  {type}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">AI-Relevant Schemas</h4>
                            <div className="flex flex-wrap gap-2">
                              {auditReport.structuredData.aiRelevantSchemas.map((schema, index) => (
                                <Badge key={index} className="bg-green-100 text-green-800">
                                  {schema}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="structure" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center">
                            <Settings className="mr-2 h-5 w-5" />
                            Robots.txt Analysis
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span>Present</span>
                              {auditReport.robotsTxt.present ? 
                                <CheckCircle className="h-5 w-5 text-green-600" /> : 
                                <XCircle className="h-5 w-5 text-red-600" />
                              }
                            </div>
                            <div className="flex items-center justify-between">
                              <span>LLM Friendly</span>
                              {auditReport.robotsTxt.llmFriendly ? 
                                <CheckCircle className="h-5 w-5 text-green-600" /> : 
                                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                              }
                            </div>
                            {auditReport.robotsTxt.issues.length > 0 && (
                              <div>
                                <h5 className="font-medium text-sm mb-1">Issues:</h5>
                                <ul className="text-sm text-red-600 space-y-1">
                                  {auditReport.robotsTxt.issues.map((issue, index) => (
                                    <li key={index}>• {issue}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center">
                            <Map className="mr-2 h-5 w-5" />
                            Sitemap Analysis
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span>Present</span>
                              {auditReport.sitemap.present ? 
                                <CheckCircle className="h-5 w-5 text-green-600" /> : 
                                <XCircle className="h-5 w-5 text-red-600" />
                              }
                            </div>
                            <div className="flex items-center justify-between">
                              <span>Indexed</span>
                              {auditReport.sitemap.indexed ? 
                                <CheckCircle className="h-5 w-5 text-green-600" /> : 
                                <XCircle className="h-5 w-5 text-red-600" />
                              }
                            </div>
                            {auditReport.sitemap.lastModified && (
                              <div className="text-sm text-gray-600">
                                Last Modified: {new Date(auditReport.sitemap.lastModified).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="recommendations" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Target className="mr-2 h-5 w-5" />
                          Action Items ({auditReport.recommendations.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {auditReport.recommendations.map((rec, index) => (
                            <div key={index} className="border rounded-lg p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center">
                                  {getCategoryIcon(rec.category)}
                                  <h4 className="font-medium ml-2">{rec.title}</h4>
                                </div>
                                <Badge className={getPriorityColor(rec.priority)}>
                                  {rec.priority}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{rec.description}</p>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                <div>
                                  <span className="font-medium">Impact:</span>
                                  <p className="text-gray-600">{rec.impact}</p>
                                </div>
                                <div>
                                  <span className="font-medium">Implementation:</span>
                                  <p className="text-gray-600">{rec.implementation}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        <div className="mt-6 pt-4 border-t border-gray-200">
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" className="bg-green-600 hover:bg-green-700">
                              <Download className="mr-2 h-4 w-4" />
                              Export PDF Report
                            </Button>
                            <Button size="sm" variant="outline">
                              <Share2 className="mr-2 h-4 w-4" />
                              Share Report Link
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => generateLLMsContentMutation.mutate(auditReport.websiteUrl)}
                            >
                              <FileText className="mr-2 h-4 w-4" />
                              Generate LLMs.txt
                            </Button>
                            <Button size="sm" variant="outline">
                              <Calendar className="mr-2 h-4 w-4" />
                              Schedule Re-scan
                            </Button>
                            <Button size="sm" variant="secondary">
                              <TrendingUp className="mr-2 h-4 w-4" />
                              View History
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            )}

            {/* Getting Started */}
            {!auditReport && !auditMutation.isPending && (
              <div className="text-center py-12">
                <Search className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">
                  Ready to Audit Your Website?
                </h3>
                <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                  Get comprehensive insights into your website's AI optimization. 
                  Check for llms.txt, structured data, and LLM-friendly architecture.
                </p>
                <div className="flex justify-center gap-4">
                  <Button
                    onClick={() => setAuditUrl("https://example.com")}
                    variant="outline"
                  >
                    Try Demo
                  </Button>
                  <Button>
                    Learn About GEO
                  </Button>
                </div>
              </div>
            )}

            {/* LLMs.txt Generator Dialog */}
            <Dialog open={showLLMsGenerator} onOpenChange={setShowLLMsGenerator}>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center">
                    <FileText className="mr-2 h-5 w-5" />
                    LLMs.txt Generator - AI-Optimized Content
                  </DialogTitle>
                  <DialogDescription>
                    Generated content based on your website analysis. Copy this to your website's root directory as llms.txt
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <h4 className="font-medium text-blue-900 mb-2 flex items-center">
                      <Lightbulb className="mr-2 h-4 w-4" />
                      What's included in this generated file:
                    </h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Clear H1 title with your site name</li>
                      <li>• Descriptive summary block using markdown</li>
                      <li>• Structured metadata (Category, Keywords, Last-Updated)</li>
                      <li>• AI-optimized content length and readability</li>
                      <li>• Section headers for better structure</li>
                    </ul>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Generated LLMs.txt Content:</label>
                    <Textarea 
                      value={generatedLLMsContent}
                      onChange={(e) => setGeneratedLLMsContent(e.target.value)}
                      placeholder="AI-generated content will appear here..."
                      className="min-h-[300px] font-mono text-sm"
                    />
                  </div>
                  
                  <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-600">
                      File size: ~{generatedLLMsContent.length} characters
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedLLMsContent);
                          alert('Content copied to clipboard!');
                        }}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Content
                      </Button>
                      <Button
                        onClick={() => {
                          const blob = new Blob([generatedLLMsContent], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'llms.txt';
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download File
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </div>
    </div>
  );
}