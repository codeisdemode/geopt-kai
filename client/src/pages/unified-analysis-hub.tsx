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
  Wrench,
  BarChart3,
  Activity,
  Shield,
  Globe,
  Cpu,
  Layers
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "@/components/layout/header";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";

interface UnifiedAnalysisResult {
  websiteUrl: string;
  overallScore: number;
  
  // AI Visibility Metrics
  aiVisibility: {
    score: number;
    citationRate: number;
    platforms: {
      chatgpt: number;
      gemini: number;
      perplexity: number;
      bing: number;
    };
    trend: 'improving' | 'declining' | 'stable';
  };
  
  // E-E-A-T Analysis
  eeat: {
    score: number;
    experience: number;
    expertise: number;
    authoritativeness: number;
    trustworthiness: number;
    recommendations: string[];
  };
  
  // Schema Analysis
  schema: {
    score: number;
    coverage: number;
    validity: number;
    types: string[];
    recommendations: string[];
  };
  
  // GEO Analysis
  geo: {
    score: number;
    llmsTxt: {
      present: boolean;
      quality: number;
      recommendations: string[];
    };
    contentOptimization: {
      readability: number;
      structure: number;
      aiOptimization: number;
    };
    recommendations: string[];
  };
  
  // Mathematical Heatmap
  heatmap: {
    segments: {
      id: string;
      score: number;
      visibility: number;
      authority: number;
      freshness: number;
      queryIntent?: number;
      eeat?: number;
      schema?: number;
      format?: number;
      recommendations: string[];
    }[];
    overallMetrics: {
      avgVisibility: number;
      avgAuthority: number;
      avgFreshness: number;
      avgQueryIntent?: number;
      avgEEAT?: number;
      avgSchema?: number;
      avgFormat?: number;
      criticalSegments: number;
      totalSegments?: number;
      competitiveIndex?: number;
    };
    mathematicalInsights?: {
      saliencyDistribution: number[];
      weightVector: number[];
      optimizationPriority: string[];
    };
  };
  
  // Unified Recommendations
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    category: 'ai-visibility' | 'eeat' | 'schema' | 'geo' | 'technical';
    title: string;
    description: string;
    impact: string;
    timeframe: string;
    actionable: boolean;
  }[];
  
  lastAnalyzed: string;
  trend: 'improving' | 'declining' | 'stable';
  scoreChange: number;
}

export default function UnifiedAnalysisHub() {
  const [analysisUrl, setAnalysisUrl] = useState("");
  const [analysisResult, setAnalysisResult] = useState<UnifiedAnalysisResult | null>(null);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const queryClient = useQueryClient();

  // Fetch websites for quick analysis
  const { data: websites } = useQuery({
    queryKey: ["/api/websites"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/websites");
      return await response.json();
    },
  });

  // Unified analysis mutation
  const analysisMutation = useMutation({
    mutationFn: async (url: string) => {
      console.log('Starting analysis for:', url);
      const response = await apiRequest("POST", "/api/unified-analysis", { websiteUrl: url });
      const data = await response.json();
      console.log('Analysis response:', data);
      return data;
    },
    onSuccess: (data) => {
      console.log('Analysis data received:', data);
      console.log('AI Visibility score:', data?.aiVisibility?.score);
      console.log('Overall score:', data?.overallScore);
      setAnalysisResult(data);
      setActiveTab("overview");
      toast({
        title: "Analysis Complete",
        description: "Comprehensive analysis has been completed successfully.",
      });
    },
    onError: (error) => {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze website. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAnalysis = (url: string) => {
    if (!url.trim()) return;
    setAnalysisUrl(url);
    analysisMutation.mutate(url);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreGradient = (score: number) => {
    if (score >= 80) return "from-green-500 to-green-600";
    if (score >= 60) return "from-yellow-500 to-yellow-600";
    return "from-red-500 to-red-600";
  };

  const ScoreCard = ({ title, score, icon: Icon, description }: { 
    title: string; 
    score: number; 
    icon: React.ElementType; 
    description: string; 
  }) => (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg bg-gradient-to-r ${getScoreGradient(score)}`}>
              <Icon className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">{title}</p>
              <p className="text-xs text-gray-500">{description}</p>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${getScoreColor(score)}`}>
              {score}
            </div>
            <div className="text-xs text-gray-500">/100</div>
          </div>
        </div>
        <Progress value={score} className="mt-3" />
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="flex-1 overflow-auto p-4 md:p-6 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    Unified Analysis Hub
                  </h1>
                  <p className="text-gray-600 max-w-2xl">
                    Comprehensive AI-native analysis combining E-E-A-T, schema validation, 
                    GEO optimization, mathematical heatmaps, and AI visibility metrics in one unified platform.
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export Report
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="mr-2 h-4 w-4" />
                    Share Analysis
                  </Button>
                </div>
              </div>
            </div>

            {/* Analysis Input */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Search className="mr-2 h-5 w-5" />
                  Website Analysis
                </CardTitle>
                <CardDescription>
                  Enter a website URL for comprehensive AI optimization analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <Input
                      placeholder="https://example.com"
                      value={analysisUrl}
                      onChange={(e) => setAnalysisUrl(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAnalysis(analysisUrl);
                        }
                      }}
                    />
                  </div>
                  <Button 
                    onClick={() => handleAnalysis(analysisUrl)}
                    disabled={!analysisUrl.trim() || analysisMutation.isPending}
                  >
                    {analysisMutation.isPending ? (
                      <>
                        <div className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Brain className="mr-2 h-4 w-4" />
                        Analyze Website
                      </>
                    )}
                  </Button>
                </div>
                
                {/* Quick Analysis Buttons */}
                {websites && websites.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">Quick analyze your websites:</p>
                    <div className="flex flex-wrap gap-2">
                      {websites.slice(0, 5).map((website) => (
                        <Button
                          key={website.id}
                          variant="outline"
                          size="sm"
                          onClick={() => handleAnalysis(website.url)}
                          className="text-xs"
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          {new URL(website.url).hostname.replace('www.', '')}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Loading State */}
            {analysisMutation.isPending && (
              <div className="text-center py-12">
                <div className="animate-spin mx-auto h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Running Comprehensive Analysis...
                </h3>
                <p className="text-gray-600">
                  Analyzing E-E-A-T, schema, AI visibility, GEO optimization, and generating mathematical heatmaps.
                </p>
              </div>
            )}

            {/* Analysis Results */}
            {analysisResult && (
              <div className="space-y-6">

                
                {/* Overall Score */}
                <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          Overall AI Optimization Score
                        </h3>
                        <p className="text-sm text-gray-600">
                          Comprehensive score based on all analysis dimensions
                        </p>
                      </div>
                      <div className="text-center">
                        <div className={`text-4xl font-bold ${getScoreColor(analysisResult.overallScore || 0)}`}>
                          {analysisResult.overallScore || 0}
                        </div>
                        <div className="text-sm text-gray-600">/ 100</div>
                      </div>
                    </div>
                    <Progress value={analysisResult.overallScore || 0} className="mt-4" />
                  </CardContent>
                </Card>

                {/* Analysis Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                  <TabsList className="grid w-full grid-cols-6">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="ai-visibility">AI Visibility</TabsTrigger>
                    <TabsTrigger value="eeat">E-E-A-T</TabsTrigger>
                    <TabsTrigger value="schema">Schema</TabsTrigger>
                    <TabsTrigger value="geo">GEO</TabsTrigger>
                    <TabsTrigger value="heatmap">Heatmap</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <ScoreCard
                        title="AI Visibility"
                        score={analysisResult.aiVisibility?.score || 0}
                        icon={Brain}
                        description="AI platform citation rate"
                      />
                      <ScoreCard
                        title="E-E-A-T Score"
                        score={analysisResult.eeat?.score || 0}
                        icon={Shield}
                        description="Expertise, Authority, Trust"
                      />
                      <ScoreCard
                        title="Schema Markup"
                        score={analysisResult.schema?.score || 0}
                        icon={Database}
                        description="Structured data quality"
                      />
                      <ScoreCard
                        title="GEO Optimization"
                        score={analysisResult.geo?.score || 0}
                        icon={Target}
                        description="AI-friendly content structure"
                      />
                    </div>

                    {/* Top Recommendations */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Lightbulb className="mr-2 h-5 w-5" />
                          Priority Recommendations
                        </CardTitle>
                        <CardDescription>
                          Top 5 actions to improve your AI optimization score
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {(analysisResult.recommendations || [])
                            .filter(rec => rec.priority === 'high')
                            .slice(0, 5)
                            .map((rec, index) => (
                              <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-red-50 border border-red-200">
                                <Badge variant="destructive" className="mt-1">
                                  {rec.priority.toUpperCase()}
                                </Badge>
                                <div className="flex-1">
                                  <h4 className="font-medium text-gray-900">{rec.title}</h4>
                                  <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                                  <div className="flex items-center mt-2 text-xs text-gray-500">
                                    <Calendar className="mr-1 h-3 w-3" />
                                    {rec.timeframe}
                                    <Separator orientation="vertical" className="mx-2 h-3" />
                                    <Target className="mr-1 h-3 w-3" />
                                    {rec.impact}
                                  </div>
                                </div>
                                {rec.actionable && (
                                  <Button size="sm" variant="outline">
                                    <Wrench className="mr-1 h-3 w-3" />
                                    Fix This
                                  </Button>
                                )}
                              </div>
                            ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="ai-visibility" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle>Platform Performance</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            {Object.entries(analysisResult.aiVisibility?.platforms || {}).map(([platform, score]) => (
                              <div key={platform} className="flex items-center justify-between">
                                <span className="capitalize font-medium">{platform}</span>
                                <div className="flex items-center space-x-2">
                                  <Progress value={score} className="w-20" />
                                  <span className="text-sm font-medium">{score}%</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle>Citation Metrics</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <span>Citation Rate</span>
                              <span className="font-medium">{analysisResult.aiVisibility?.citationRate || 0}%</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>Trend Direction</span>
                              <Badge variant={
                                analysisResult.aiVisibility?.trend === 'improving' ? 'default' : 
                                analysisResult.aiVisibility?.trend === 'declining' ? 'destructive' : 'secondary'
                              }>
                                {analysisResult.aiVisibility?.trend || 'stable'}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="eeat" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <ScoreCard
                        title="Experience"
                        score={analysisResult.eeat?.experience || 0}
                        icon={Activity}
                        description="Practical experience shown"
                      />
                      <ScoreCard
                        title="Expertise"
                        score={analysisResult.eeat?.expertise || 0}
                        icon={Cpu}
                        description="Subject matter knowledge"
                      />
                      <ScoreCard
                        title="Authoritativeness"
                        score={analysisResult.eeat?.authoritativeness || 0}
                        icon={Globe}
                        description="Industry recognition"
                      />
                      <ScoreCard
                        title="Trustworthiness"
                        score={analysisResult.eeat?.trustworthiness || 0}
                        icon={Shield}
                        description="Reliability and credibility"
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="schema" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle>Schema Coverage</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <span>Coverage Score</span>
                              <span className="font-medium">{analysisResult.schema?.coverage || 0}%</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>Validity Score</span>
                              <span className="font-medium">{analysisResult.schema?.validity || 0}%</span>
                            </div>
                            <Progress value={analysisResult.schema?.coverage || 0} />
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle>Schema Types Found</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex flex-wrap gap-2">
                            {(analysisResult.schema?.types || []).map((type, index) => (
                              <Badge key={index} variant="secondary">
                                {type}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="geo" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle>LLMs.txt Analysis</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <span>File Present</span>
                              <Badge variant={analysisResult.geo?.llmsTxt?.present ? 'default' : 'destructive'}>
                                {analysisResult.geo?.llmsTxt?.present ? 'Yes' : 'No'}
                              </Badge>
                            </div>
                            {analysisResult.geo?.llmsTxt?.present && (
                              <div className="flex items-center justify-between">
                                <span>Quality Score</span>
                                <span className="font-medium">{analysisResult.geo?.llmsTxt?.quality || 0}/100</span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle>Content Optimization</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <span>Readability</span>
                              <span className="font-medium">{analysisResult.geo?.contentOptimization?.readability || 0}%</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>Structure</span>
                              <span className="font-medium">{analysisResult.geo?.contentOptimization?.structure || 0}%</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>AI Optimization</span>
                              <span className="font-medium">{analysisResult.geo?.contentOptimization?.aiOptimization || 0}%</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="heatmap" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Mathematical Heatmap Analysis</CardTitle>
                        <CardDescription>
                          Segment-level AI optimization analysis with 7-component framework
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {/* 7-Component Mathematical Framework Overview */}
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
                          <div className="text-center p-3 bg-blue-50 rounded-lg border">
                            <div className="text-lg font-bold text-blue-600">
                              {analysisResult.heatmap?.overallMetrics?.avgVisibility || 0}
                            </div>
                            <div className="text-xs text-gray-600">V_i (Visibility)</div>
                          </div>
                          <div className="text-center p-3 bg-green-50 rounded-lg border">
                            <div className="text-lg font-bold text-green-600">
                              {analysisResult.heatmap?.overallMetrics?.avgAuthority || 0}
                            </div>
                            <div className="text-xs text-gray-600">A_i (Authority)</div>
                          </div>
                          <div className="text-center p-3 bg-yellow-50 rounded-lg border">
                            <div className="text-lg font-bold text-yellow-600">
                              {analysisResult.heatmap?.overallMetrics?.avgFreshness || 0}
                            </div>
                            <div className="text-xs text-gray-600">F_i (Freshness)</div>
                          </div>
                          <div className="text-center p-3 bg-purple-50 rounded-lg border">
                            <div className="text-lg font-bold text-purple-600">
                              {analysisResult.heatmap?.overallMetrics?.avgQueryIntent || 0}
                            </div>
                            <div className="text-xs text-gray-600">Q_i (Query Intent)</div>
                          </div>
                          <div className="text-center p-3 bg-indigo-50 rounded-lg border">
                            <div className="text-lg font-bold text-indigo-600">
                              {analysisResult.heatmap?.overallMetrics?.avgEEAT || 0}
                            </div>
                            <div className="text-xs text-gray-600">E_i (E-E-A-T)</div>
                          </div>
                          <div className="text-center p-3 bg-cyan-50 rounded-lg border">
                            <div className="text-lg font-bold text-cyan-600">
                              {analysisResult.heatmap?.overallMetrics?.avgSchema || 0}
                            </div>
                            <div className="text-xs text-gray-600">S_i (Schema)</div>
                          </div>
                          <div className="text-center p-3 bg-pink-50 rounded-lg border">
                            <div className="text-lg font-bold text-pink-600">
                              {analysisResult.heatmap?.overallMetrics?.avgFormat || 0}
                            </div>
                            <div className="text-xs text-gray-600">T_i (Format)</div>
                          </div>
                        </div>

                        {/* Summary Metrics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                          <div className="text-center p-4 bg-gray-50 rounded-lg border">
                            <div className="text-2xl font-bold text-gray-700">
                              {analysisResult.heatmap?.overallMetrics?.totalSegments || 0}
                            </div>
                            <div className="text-sm text-gray-600">Total Segments</div>
                          </div>
                          <div className="text-center p-4 bg-red-50 rounded-lg border">
                            <div className="text-2xl font-bold text-red-600">
                              {analysisResult.heatmap?.overallMetrics?.criticalSegments || 0}
                            </div>
                            <div className="text-sm text-gray-600">Critical Segments</div>
                          </div>
                          <div className="text-center p-4 bg-emerald-50 rounded-lg border">
                            <div className="text-2xl font-bold text-emerald-600">
                              {Math.round((analysisResult.heatmap?.overallMetrics?.competitiveIndex || 0) * 100)}%
                            </div>
                            <div className="text-sm text-gray-600">Competitive Index</div>
                          </div>
                        </div>

                        {/* Mathematical Insights */}
                        {analysisResult.heatmap?.mathematicalInsights && (
                          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border">
                            <h4 className="font-semibold text-gray-900 mb-3">Mathematical Framework Insights</h4>
                            <div className="text-sm text-gray-700 space-y-2">
                              <div>
                                <strong>Weight Vector:</strong> V_i({(analysisResult.heatmap.mathematicalInsights.weightVector[0] * 100).toFixed(0)}%), 
                                A_i({(analysisResult.heatmap.mathematicalInsights.weightVector[1] * 100).toFixed(0)}%), 
                                F_i({(analysisResult.heatmap.mathematicalInsights.weightVector[2] * 100).toFixed(0)}%), 
                                Q_i({(analysisResult.heatmap.mathematicalInsights.weightVector[3] * 100).toFixed(0)}%), 
                                E_i({(analysisResult.heatmap.mathematicalInsights.weightVector[4] * 100).toFixed(0)}%), 
                                S_i({(analysisResult.heatmap.mathematicalInsights.weightVector[5] * 100).toFixed(0)}%), 
                                T_i({(analysisResult.heatmap.mathematicalInsights.weightVector[6] * 100).toFixed(0)}%)
                              </div>
                              <div className="space-y-1">
                                <strong>Optimization Priority:</strong>
                                {analysisResult.heatmap.mathematicalInsights.optimizationPriority.map((priority, index) => (
                                  <div key={index} className="ml-4 text-xs">• {priority}</div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="space-y-4">
                          {(analysisResult.heatmap?.segments || []).map((segment, index) => (
                            <div key={segment.id} className="p-5 border rounded-lg bg-white shadow-sm">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center space-x-3">
                                  <span className="font-semibold text-gray-900">Segment {index + 1}</span>
                                  <span className="text-xs text-gray-500 font-mono">ID: {segment.id}</span>
                                </div>
                                <Badge variant={segment.score >= 80 ? 'default' : segment.score >= 60 ? 'secondary' : 'destructive'}>
                                  Composite: {segment.score}/100
                                </Badge>
                              </div>
                              
                              {/* 7-Component Scores */}
                              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 mb-4">
                                <div className="text-center p-2 bg-blue-50 rounded text-xs">
                                  <div className="font-bold text-blue-600">{segment.visibility}</div>
                                  <div className="text-gray-600">V_i</div>
                                </div>
                                <div className="text-center p-2 bg-green-50 rounded text-xs">
                                  <div className="font-bold text-green-600">{segment.authority}</div>
                                  <div className="text-gray-600">A_i</div>
                                </div>
                                <div className="text-center p-2 bg-yellow-50 rounded text-xs">
                                  <div className="font-bold text-yellow-600">{segment.freshness}</div>
                                  <div className="text-gray-600">F_i</div>
                                </div>
                                <div className="text-center p-2 bg-purple-50 rounded text-xs">
                                  <div className="font-bold text-purple-600">{segment.queryIntent || 0}</div>
                                  <div className="text-gray-600">Q_i</div>
                                </div>
                                <div className="text-center p-2 bg-indigo-50 rounded text-xs">
                                  <div className="font-bold text-indigo-600">{segment.eeat || 0}</div>
                                  <div className="text-gray-600">E_i</div>
                                </div>
                                <div className="text-center p-2 bg-cyan-50 rounded text-xs">
                                  <div className="font-bold text-cyan-600">{segment.schema || 0}</div>
                                  <div className="text-gray-600">S_i</div>
                                </div>
                                <div className="text-center p-2 bg-pink-50 rounded text-xs">
                                  <div className="font-bold text-pink-600">{segment.format || 0}</div>
                                  <div className="text-gray-600">T_i</div>
                                </div>
                              </div>

                              {/* Segment Recommendations */}
                              {segment.recommendations && segment.recommendations.length > 0 && (
                                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                  <h5 className="text-xs font-semibold text-gray-700 mb-2">Optimization Recommendations:</h5>
                                  <div className="space-y-1 text-xs text-gray-600">
                                    {segment.recommendations.slice(0, 4).map((rec, recIndex) => (
                                      <div key={recIndex} className="flex items-start">
                                        <span className="text-blue-500 mr-2">•</span>
                                        <span>{rec}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            )}

            {/* Getting Started */}
            {!analysisResult && !analysisMutation.isPending && (
              <div className="text-center py-12">
                <div className="max-w-md mx-auto">
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <Brain className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <div className="text-sm font-medium">AI Visibility</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <div className="text-sm font-medium">E-E-A-T</div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <Target className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                      <div className="text-sm font-medium">GEO</div>
                    </div>
                  </div>
                  <h3 className="text-xl font-medium text-gray-900 mb-2">
                    Ready for Comprehensive Analysis?
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Get unified insights across all AI optimization dimensions with our 
                    research-backed analysis framework.
                  </p>
                  <div className="flex justify-center gap-4">
                    <Button
                      onClick={() => setAnalysisUrl("https://example.com")}
                      variant="outline"
                    >
                      Try Demo
                    </Button>
                    <Button>
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Learn More
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}