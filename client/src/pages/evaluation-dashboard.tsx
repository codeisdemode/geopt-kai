import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  BarChart3, 
  Target, 
  TrendingUp, 
  Users, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  Eye,
  Brain,
  BookOpen,
  Star,
  Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/ui/sidebar";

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

export default function EvaluationDashboard() {
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all");
  const [timeRange, setTimeRange] = useState<string>("30days");
  const [isRunningEvaluation, setIsRunningEvaluation] = useState(false);
  const [evaluationData, setEvaluationData] = useState<EvaluationMetrics | null>(null);

  // Fetch websites data
  const { data: websites = [] } = useQuery<any[]>({
    queryKey: ["/api/websites"],
  });

  const runComprehensiveEvaluation = async () => {
    setIsRunningEvaluation(true);
    
    try {
      // Run evaluation on all websites (self-testing approach)
      const response = await apiRequest('POST', '/api/websites/comprehensive-evaluation');
      const data = await response.json();
      setEvaluationData(data);
    } catch (error) {
      console.error('Evaluation failed:', error);
      alert(`Evaluation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsRunningEvaluation(false);
    }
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
                    Evaluation Dashboard
                  </h1>
                  <p className="text-gray-600 max-w-3xl">
                    Comprehensive quantitative and qualitative assessment of AI visibility 
                    across platforms. Self-testing approach with continuous monitoring.
                  </p>
                </div>
                
                {/* Website Selection & Filters */}
                <div className="flex flex-col gap-4 min-w-[300px]">
                  <div className="flex gap-2">
                    <select 
                      value={selectedPlatform} 
                      onChange={(e) => setSelectedPlatform(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="all">All Platforms</option>
                      <option value="chatgpt">ChatGPT</option>
                      <option value="perplexity">Perplexity</option>
                      <option value="google-sge">Google SGE</option>
                      <option value="bing-chat">Bing Chat</option>
                      <option value="claude">Claude</option>
                    </select>
                    
                    <select 
                      value={timeRange} 
                      onChange={(e) => setTimeRange(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="7days">Last 7 days</option>
                      <option value="30days">Last 30 days</option>
                      <option value="90days">Last 90 days</option>
                      <option value="1year">Last year</option>
                    </select>
                  </div>
                  
                  {/* Individual Website Actions */}
                  {websites.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Quick Website Evaluation</h3>
                      <div className="flex flex-wrap gap-2">
                        {websites.slice(0, 4).map((website: any) => (
                          <Button
                            key={website.id}
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              try {
                                const response = await apiRequest('POST', `/api/websites/${website.id}/ai-visibility-analysis`);
                                const data = await response.json();
                                alert(`Evaluation complete for ${website.url}`);
                              } catch (error) {
                                alert(`Evaluation failed for ${website.url}`);
                              }
                            }}
                            className="text-xs"
                          >
                            <Eye className="mr-1 h-3 w-3" />
                            {new URL(website.url).hostname.replace('www.', '')}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-3">
                  <Button
                    onClick={runComprehensiveEvaluation}
                    disabled={isRunningEvaluation}
                    className="bg-primary-600 hover:bg-primary-700"
                  >
                    {isRunningEvaluation ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Running Evaluation...
                      </>
                    ) : (
                      <>
                        <Target className="mr-2 h-4 w-4" />
                        Run Comprehensive Evaluation
                      </>
                    )}
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => {
                      // Export evaluation data
                      if (evaluationData) {
                        const blob = new Blob([JSON.stringify(evaluationData, null, 2)], 
                          { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `evaluation-report-${new Date().toISOString().split('T')[0]}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }
                    }}
                    disabled={!evaluationData}
                  >
                    <BarChart3 className="mr-2 h-4 w-4" />
                    Export Report
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => {
                      // Schedule recurring evaluations
                      alert('Recurring evaluation scheduling will be available soon!');
                    }}
                  >
                    <Clock className="mr-2 h-4 w-4" />
                    Schedule Evaluations
                  </Button>
                </div>
              </div>
            </div>

            {/* Key Metrics Overview */}
            {evaluationData && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Overall Score</p>
                        <p className={`text-3xl font-bold ${getScoreColor(evaluationData.overallScore)}`}>
                          {evaluationData.overallScore}
                        </p>
                      </div>
                      <div className={`p-3 rounded-full ${getScoreBgColor(evaluationData.overallScore)}`}>
                        <Target className={`h-6 w-6 ${getScoreColor(evaluationData.overallScore)}`} />
                      </div>
                    </div>
                    <Progress value={evaluationData.overallScore} className="mt-3" />
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">AI Citations</p>
                        <p className="text-3xl font-bold text-blue-600">
                          {evaluationData.quantitative.aiCitationRate}
                        </p>
                      </div>
                      <div className="p-3 rounded-full bg-blue-100">
                        <Eye className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Across all platforms</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Answer Quality</p>
                        <p className="text-3xl font-bold text-purple-600">
                          {evaluationData.qualitative.answerQuality}
                        </p>
                      </div>
                      <div className="p-3 rounded-full bg-purple-100">
                        <Star className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Human evaluation score</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Trust & Safety</p>
                        <p className="text-3xl font-bold text-green-600">
                          {evaluationData.qualitative.trustSafety}
                        </p>
                      </div>
                      <div className="p-3 rounded-full bg-green-100">
                        <Shield className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Safety assessment</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Main Content Tabs */}
            <Tabs defaultValue="quantitative" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="quantitative">Quantitative Metrics</TabsTrigger>
                <TabsTrigger value="qualitative">Qualitative Assessment</TabsTrigger>
                <TabsTrigger value="platforms">Platform Comparison</TabsTrigger>
                <TabsTrigger value="trends">Trend Analysis</TabsTrigger>
              </TabsList>

              <TabsContent value="quantitative" className="space-y-6">
                {evaluationData ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <BarChart3 className="mr-2 h-5 w-5" />
                          Citation Metrics
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">AI Citation Rate</span>
                            <span className="text-sm text-gray-600">{evaluationData.quantitative.aiCitationRate}%</span>
                          </div>
                          <Progress value={evaluationData.quantitative.aiCitationRate} className="h-2" />
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Citation Accuracy</span>
                            <span className="text-sm text-gray-600">{evaluationData.quantitative.citationAccuracy}%</span>
                          </div>
                          <Progress value={evaluationData.quantitative.citationAccuracy} className="h-2" />
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Entity Recognition</span>
                            <span className="text-sm text-gray-600">{evaluationData.quantitative.entityRecognition}%</span>
                          </div>
                          <Progress value={evaluationData.quantitative.entityRecognition} className="h-2" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <TrendingUp className="mr-2 h-5 w-5" />
                          Traffic & Appearances
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Snippet Appearances</span>
                            <span className="text-sm text-gray-600">{evaluationData.quantitative.snippetAppearances}</span>
                          </div>
                          <Progress value={Math.min(evaluationData.quantitative.snippetAppearances * 10, 100)} className="h-2" />
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">AI Traffic Score</span>
                            <span className="text-sm text-gray-600">{evaluationData.quantitative.aiTraffic}%</span>
                          </div>
                          <Progress value={evaluationData.quantitative.aiTraffic} className="h-2" />
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Content Freshness</span>
                            <span className="text-sm text-gray-600">{evaluationData.quantitative.contentFreshness}%</span>
                          </div>
                          <Progress value={evaluationData.quantitative.contentFreshness} className="h-2" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center py-12">
                        <Target className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No Evaluation Data</h3>
                        <p className="mt-2 text-gray-600">Run a comprehensive evaluation to see quantitative metrics.</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="qualitative" className="space-y-6">
                {evaluationData ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Star className="mr-2 h-5 w-5" />
                          Answer Quality Assessment
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Overall Quality</span>
                            <span className="text-sm text-gray-600">{evaluationData.qualitative.answerQuality}%</span>
                          </div>
                          <Progress value={evaluationData.qualitative.answerQuality} className="h-2" />
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">User Satisfaction</span>
                            <span className="text-sm text-gray-600">{evaluationData.qualitative.userSatisfaction}%</span>
                          </div>
                          <Progress value={evaluationData.qualitative.userSatisfaction} className="h-2" />
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Readability Score</span>
                            <span className="text-sm text-gray-600">{evaluationData.qualitative.readability}%</span>
                          </div>
                          <Progress value={evaluationData.qualitative.readability} className="h-2" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Shield className="mr-2 h-5 w-5" />
                          Trust & Human Evaluation
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Trust & Safety</span>
                            <span className="text-sm text-gray-600">{evaluationData.qualitative.trustSafety}%</span>
                          </div>
                          <Progress value={evaluationData.qualitative.trustSafety} className="h-2" />
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Human Evaluation (RAGAS)</span>
                            <span className="text-sm text-gray-600">{evaluationData.qualitative.humanEvaluation}%</span>
                          </div>
                          <Progress value={evaluationData.qualitative.humanEvaluation} className="h-2" />
                        </div>
                        
                        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                          <h4 className="text-sm font-medium text-blue-900 mb-2">Evaluation Framework</h4>
                          <p className="text-xs text-blue-700">
                            Using RAGAS (Retrieval-Augmented Generation Assessment) and custom scorecards 
                            for comprehensive human evaluation of AI outputs.
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center py-12">
                        <Users className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No Qualitative Data</h3>
                        <p className="mt-2 text-gray-600">Run a comprehensive evaluation to see human assessment metrics.</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="platforms" className="space-y-6">
                {evaluationData?.platformComparison ? (
                  <div className="grid grid-cols-1 gap-6">
                    {evaluationData.platformComparison.map((platform) => (
                      <Card key={platform.platform}>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-medium">{platform.platform}</h3>
                            <Badge variant={platform.score >= 80 ? "default" : platform.score >= 60 ? "secondary" : "destructive"}>
                              Score: {platform.score}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <p className="text-sm text-gray-600">Citations</p>
                              <p className="text-2xl font-bold text-blue-600">{platform.citations}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Accuracy</p>
                              <p className="text-2xl font-bold text-green-600">{platform.accuracy}%</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Overall Score</p>
                              <p className={`text-2xl font-bold ${getScoreColor(platform.score)}`}>{platform.score}</p>
                            </div>
                          </div>
                          
                          <Progress value={platform.score} className="mt-4" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center py-12">
                        <Brain className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No Platform Data</h3>
                        <p className="mt-2 text-gray-600">Run a comprehensive evaluation to see platform comparison metrics.</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="trends" className="space-y-6">
                {evaluationData?.trends ? (
                  <div className="grid grid-cols-1 gap-4">
                    {evaluationData.trends.map((trend, index) => (
                      <Card key={index}>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className={`p-2 rounded-full mr-3 ${
                                trend.direction === 'up' ? 'bg-green-100' : 
                                trend.direction === 'down' ? 'bg-red-100' : 'bg-gray-100'
                              }`}>
                                {trend.direction === 'up' ? (
                                  <TrendingUp className="h-4 w-4 text-green-600" />
                                ) : trend.direction === 'down' ? (
                                  <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />
                                ) : (
                                  <Clock className="h-4 w-4 text-gray-600" />
                                )}
                              </div>
                              <div>
                                <h3 className="font-medium">{trend.metric}</h3>
                                <p className="text-sm text-gray-600">
                                  {trend.direction === 'up' ? 'Increasing' : 
                                   trend.direction === 'down' ? 'Decreasing' : 'Stable'}
                                </p>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <p className={`text-lg font-bold ${
                                trend.direction === 'up' ? 'text-green-600' : 
                                trend.direction === 'down' ? 'text-red-600' : 'text-gray-600'
                              }`}>
                                {trend.direction !== 'stable' && (trend.change > 0 ? '+' : '')}{trend.change}%
                              </p>
                              <Badge variant={
                                trend.significance === 'high' ? 'default' : 
                                trend.significance === 'medium' ? 'secondary' : 'outline'
                              }>
                                {trend.significance} significance
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center py-12">
                        <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No Trend Data</h3>
                        <p className="mt-2 text-gray-600">Run evaluations over time to see trend analysis.</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}