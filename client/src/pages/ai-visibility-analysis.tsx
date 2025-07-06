import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AIVisibilityDashboard } from "@/components/ai-visibility/ai-visibility-dashboard";
import { 
  Eye, Brain, Zap, AlertTriangle, CheckCircle, Loader2,
  TrendingUp, Target, Users, Clock
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { Sidebar } from '@/components/ui/sidebar';
import { Header } from '@/components/layout/header';
import { FormulaTooltip } from '@/components/ui/formula-tooltip';
import { ResearchInfoPanel } from '@/components/ui/research-info-panel';

interface Website {
  id: number;
  url: string;
  organizationId: number | null;
}

interface AIVisibilityReport {
  websiteId: number;
  websiteUrl: string;
  evaluationDate: Date;
  quantitative: any;
  qualitative: any;
  overallScore: number;
  recommendations: Array<{
    priority: 'high' | 'medium' | 'low';
    category: 'quantitative' | 'qualitative' | 'hybrid';
    title: string;
    description: string;
    impact: string;
    timeframe: string;
  }>;
  trends: Array<{
    metric: string;
    direction: 'up' | 'down' | 'stable';
    change: number;
    significance: 'high' | 'medium' | 'low';
  }>;
}

export default function AIVisibilityAnalysisPage() {
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisReport, setAnalysisReport] = useState<AIVisibilityReport | null>(null);

  // Fetch websites data
  const { data: websites = [] } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
  });

  const handleRunAnalysis = async () => {
    if (!selectedWebsiteId) return;
    
    setIsAnalyzing(true);
    
    try {
      const response = await apiRequest(
        'POST',
        `/api/websites/${selectedWebsiteId}/ai-visibility-analysis`
      );
      const report = await response.json();
      setAnalysisReport(report);
    } catch (error) {
      console.error('AI Visibility Analysis error:', error);
      alert(`Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 85) return 'default';
    if (score >= 70) return 'secondary';
    return 'destructive';
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto max-w-7xl mx-auto py-6 px-6">
          {!analysisReport ? (
            <div className="text-center py-12">
              <div className="mx-auto w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                <Brain className="h-12 w-12 text-blue-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                AI Visibility Analysis Platform
              </h1>
              <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                Evaluate how AI systems use your content with comprehensive quantitative and qualitative metrics. 
                Get actionable insights to improve your AI visibility and user engagement.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto mb-8">
                <Card>
                  <CardHeader className="text-center pb-2">
                    <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
                      <Eye className="h-6 w-6 text-green-600" />
                    </div>
                    <CardTitle className="text-lg">Citation Tracking</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-sm text-gray-600">
                      Monitor how often AI systems cite your content across platforms
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="text-center pb-2">
                    <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                      <Target className="h-6 w-6 text-blue-600" />
                    </div>
                    <CardTitle className="text-lg">Accuracy Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-sm text-gray-600">
                      Verify citation accuracy and detect AI hallucinations
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="text-center pb-2">
                    <div className="mx-auto w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-2">
                      <Users className="h-6 w-6 text-purple-600" />
                    </div>
                    <CardTitle className="text-lg">User Satisfaction</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-sm text-gray-600">
                      Measure user satisfaction and task success rates
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="text-center pb-2">
                    <div className="mx-auto w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-2">
                      <TrendingUp className="h-6 w-6 text-orange-600" />
                    </div>
                    <CardTitle className="text-lg">Trend Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-sm text-gray-600">
                      Track visibility trends and content performance over time
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="max-w-4xl mx-auto space-y-6 mb-8">
                <ResearchInfoPanel
                  title="AI Visibility Evaluation Framework"
                  description="Our analysis combines quantitative metrics (citation rates, entity recognition, snippet appearances) with qualitative assessments (answer quality, user satisfaction, trust scores) based on the latest research in AI visibility measurement."
                  type="research"
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">Overall Visibility Score</h3>
                      <FormulaTooltip
                        formula="VCS = (Σ(Vi × Wi) + Σ(Qi × Wi)) / 2"
                        explanation="The Visibility Compatibility Score combines weighted quantitative metrics (Vi) and qualitative metrics (Qi) to provide an overall AI visibility assessment."
                        variables={[
                          { symbol: "Vi", meaning: "Quantitative visibility metrics" },
                          { symbol: "Qi", meaning: "Qualitative assessment scores" },
                          { symbol: "Wi", meaning: "Weight factors for each metric" }
                        ]}
                      />
                    </div>
                    <p className="text-sm text-gray-600">
                      Comprehensive scoring system combining multiple AI visibility factors
                    </p>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">Citation Accuracy Rate</h3>
                      <FormulaTooltip
                        formula="CAR = (Accurate_Citations / Total_Citations) × 100"
                        explanation="Measures how accurately AI systems cite and reference your content when generating responses."
                        variables={[
                          { symbol: "CAR", meaning: "Citation Accuracy Rate percentage" },
                          { symbol: "Accurate_Citations", meaning: "Number of correct citations" },
                          { symbol: "Total_Citations", meaning: "Total citation instances" }
                        ]}
                      />
                    </div>
                    <p className="text-sm text-gray-600">
                      Track accuracy of AI citations and references to your content
                    </p>
                  </Card>
                </div>
              </div>

              {/* Website Selection and Run Button */}
              <div className="max-w-md mx-auto space-y-4">
                <Select onValueChange={(value) => setSelectedWebsiteId(parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a website to analyze" />
                  </SelectTrigger>
                  <SelectContent>
                    {websites.map((website) => (
                      <SelectItem key={website.id} value={website.id.toString()}>
                        {website.url}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button 
                  onClick={handleRunAnalysis} 
                  disabled={!selectedWebsiteId || isAnalyzing}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  size="lg"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Running AI Visibility Analysis...
                    </>
                  ) : (
                    <>
                      <Brain className="mr-2 h-4 w-4" />
                      Run AI Visibility Analysis
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">AI Visibility Report</h1>
                  <p className="text-gray-600">{analysisReport.websiteUrl}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant={getScoreBadgeVariant(analysisReport.overallScore)}>
                    Overall Score: {analysisReport.overallScore}/100
                  </Badge>
                  <Button 
                    onClick={handleRunAnalysis} 
                    disabled={isAnalyzing}
                    variant="outline"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Re-analyzing...
                      </>
                    ) : (
                      <>
                        <Zap className="mr-2 h-4 w-4" />
                        Refresh Analysis
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Dashboard */}
              <AIVisibilityDashboard report={analysisReport} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}