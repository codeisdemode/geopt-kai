import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import {
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Eye, Brain,
  Users, Target, Star, MessageSquare, Shield, BookOpen, Zap, Clock
} from 'lucide-react';

interface QuantitativeMetrics {
  aiCitationRate: {
    total: number;
    byPlatform: {
      chatgpt: number;
      gemini: number;
      perplexity: number;
      bing: number;
      claude: number;
    };
    trend: 'increasing' | 'decreasing' | 'stable';
    weeklyChange: number;
  };
  citationAccuracy: {
    accurateQuotes: number;
    totalQuotes: number;
    accuracyRate: number;
    hallucinations: number;
    misattributions: number;
  };
  entityRecognition: {
    correctlyIdentified: number;
    totalEntities: number;
    recognitionRate: number;
    keyTermsFound: string[];
    missedEntities: string[];
  };
  snippetAppearances: {
    featuredAnswers: number;
    aiOverviews: number;
    browserResults: number;
    totalAppearances: number;
    platforms: string[];
  };
  aiTrafficMetrics: {
    totalVisitors: number;
    conversionRate: number;
    referralSources: {
      platform: string;
      visitors: number;
      conversions: number;
    }[];
    avgSessionDuration: number;
  };
  contentFreshness: {
    averageAge: number;
    decayRate: number;
    updateFrequency: number;
    stalenessScore: number;
    freshnessRank: 'excellent' | 'good' | 'fair' | 'poor';
  };
}

interface QualitativeMetrics {
  answerQuality: {
    accuracy: number;
    clarity: number;
    completeness: number;
    coherence: number;
    overallScore: number;
    reviewCount: number;
  };
  userSatisfaction: {
    npsScore: number;
    helpfulnessRating: number;
    taskSuccessRate: number;
    userFeedbackCount: number;
    satisfactionTrend: 'improving' | 'declining' | 'stable';
  };
  trustSafety: {
    biasScore: number;
    safetyScore: number;
    toneAppropriate: boolean;
    harmfulContent: number;
    misleadingClaims: number;
    overallTrustScore: number;
  };
  readabilityCoherence: {
    fleschScore: number;
    readabilityGrade: string;
    coherenceScore: number;
    jargonLevel: 'low' | 'medium' | 'high';
    clarityRating: number;
  };
  humanEvaluation: {
    expertReviews: number;
    crowdsourcedRatings: number;
    ragasScore: number;
    alignmentScore: number;
    contextPreservation: number;
  };
}

interface AIVisibilityReport {
  websiteId: number;
  websiteUrl: string;
  evaluationDate: Date;
  quantitative: QuantitativeMetrics;
  qualitative: QualitativeMetrics;
  overallScore: number;
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    category: 'quantitative' | 'qualitative' | 'hybrid';
    title: string;
    description: string;
    impact: string;
    timeframe: string;
  }[];
  trends: {
    metric: string;
    direction: 'up' | 'down' | 'stable';
    change: number;
    significance: 'high' | 'medium' | 'low';
  }[];
}

interface AIVisibilityDashboardProps {
  report: AIVisibilityReport;
}

export function AIVisibilityDashboard({ report }: AIVisibilityDashboardProps) {
  const { quantitative, qualitative, overallScore, recommendations, trends } = report;

  // Chart data preparation
  const platformData = Object.entries(quantitative.aiCitationRate.byPlatform).map(([platform, citations]) => ({
    platform: platform.charAt(0).toUpperCase() + platform.slice(1),
    citations,
    percentage: (citations / quantitative.aiCitationRate.total) * 100
  }));

  const qualityMetrics = [
    { metric: 'Accuracy', score: qualitative.answerQuality.accuracy },
    { metric: 'Clarity', score: qualitative.answerQuality.clarity },
    { metric: 'Completeness', score: qualitative.answerQuality.completeness },
    { metric: 'Coherence', score: qualitative.answerQuality.coherence },
  ];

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

  const getFreshnessColor = (rank: string) => {
    switch (rank) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'fair': return 'text-yellow-600';
      case 'poor': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="space-y-6">
      {/* Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall AI Visibility</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(overallScore)}`}>
              {overallScore}/100
            </div>
            <p className="text-xs text-muted-foreground">
              Comprehensive visibility score
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Citations</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quantitative.aiCitationRate.total}</div>
            <div className="flex items-center space-x-1">
              {quantitative.aiCitationRate.trend === 'increasing' ? (
                <TrendingUp className="h-3 w-3 text-green-600" />
              ) : quantitative.aiCitationRate.trend === 'decreasing' ? (
                <TrendingDown className="h-3 w-3 text-red-600" />
              ) : null}
              <p className="text-xs text-muted-foreground">
                {quantitative.aiCitationRate.weeklyChange > 0 ? '+' : ''}{quantitative.aiCitationRate.weeklyChange.toFixed(1)}% this week
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Citation Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(quantitative.citationAccuracy.accuracyRate)}`}>
              {quantitative.citationAccuracy.accuracyRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {quantitative.citationAccuracy.accurateQuotes}/{quantitative.citationAccuracy.totalQuotes} accurate quotes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">User Satisfaction</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(qualitative.userSatisfaction.taskSuccessRate)}`}>
              {qualitative.userSatisfaction.taskSuccessRate.toFixed(0)}%
            </div>
            <p className="text-xs text-muted-foreground">
              NPS: {qualitative.userSatisfaction.npsScore.toFixed(0)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue="quantitative" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="quantitative">Quantitative Metrics</TabsTrigger>
          <TabsTrigger value="qualitative">Qualitative Analysis</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="trends">Trends & Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="quantitative" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Citation Breakdown by Platform */}
            <Card>
              <CardHeader>
                <CardTitle>Citations by AI Platform</CardTitle>
                <CardDescription>Distribution of citations across different AI systems</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={platformData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ platform, percentage }) => `${platform}: ${percentage.toFixed(1)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="citations"
                    >
                      {platformData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* AI Traffic Sources */}
            <Card>
              <CardHeader>
                <CardTitle>AI Traffic Sources</CardTitle>
                <CardDescription>Visitor traffic from AI platforms</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={quantitative.aiTrafficMetrics.referralSources}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="platform" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="visitors" fill="#8884d8" name="Visitors" />
                    <Bar dataKey="conversions" fill="#82ca9d" name="Conversions" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Content Freshness Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Content Freshness Analysis</CardTitle>
                <CardDescription>Content aging and update frequency metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Freshness Rank</span>
                  <Badge variant={quantitative.contentFreshness.freshnessRank === 'excellent' ? 'default' : 
                                quantitative.contentFreshness.freshnessRank === 'good' ? 'secondary' : 'destructive'}>
                    {quantitative.contentFreshness.freshnessRank}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Average Content Age</span>
                    <span>{quantitative.contentFreshness.averageAge.toFixed(0)} days</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Update Frequency</span>
                    <span>Every {quantitative.contentFreshness.updateFrequency.toFixed(0)} days</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Staleness Score</span>
                    <span className={getFreshnessColor(quantitative.contentFreshness.freshnessRank)}>
                      {quantitative.contentFreshness.stalenessScore.toFixed(0)}/100
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Entity Recognition */}
            <Card>
              <CardHeader>
                <CardTitle>Entity Recognition Performance</CardTitle>
                <CardDescription>How well AI systems identify your key terms</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Recognition Rate</span>
                    <span className={getScoreColor(quantitative.entityRecognition.recognitionRate)}>
                      {quantitative.entityRecognition.recognitionRate.toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={quantitative.entityRecognition.recognitionRate} className="w-full" />
                </div>
                
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Successfully Identified Terms</h4>
                  <div className="flex flex-wrap gap-1">
                    {quantitative.entityRecognition.keyTermsFound.map((term, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {term}
                      </Badge>
                    ))}
                  </div>
                </div>

                {quantitative.entityRecognition.missedEntities.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-red-600">Missed Entities</h4>
                    <div className="flex flex-wrap gap-1">
                      {quantitative.entityRecognition.missedEntities.map((term, index) => (
                        <Badge key={index} variant="destructive" className="text-xs">
                          {term}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="qualitative" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Answer Quality Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Answer Quality Analysis</CardTitle>
                <CardDescription>AI response quality across multiple dimensions</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={qualityMetrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="metric" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Trust & Safety Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Trust & Safety Analysis</CardTitle>
                <CardDescription>Content safety and bias evaluation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Safety Score</span>
                    <div className={`text-lg font-bold ${getScoreColor(qualitative.trustSafety.safetyScore)}`}>
                      {qualitative.trustSafety.safetyScore.toFixed(0)}/100
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Bias Score</span>
                    <div className={`text-lg font-bold ${qualitative.trustSafety.biasScore <= 15 ? 'text-green-600' : 'text-red-600'}`}>
                      {qualitative.trustSafety.biasScore.toFixed(0)}/100
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Tone Appropriate</span>
                    <span className={qualitative.trustSafety.toneAppropriate ? 'text-green-600' : 'text-red-600'}>
                      {qualitative.trustSafety.toneAppropriate ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Harmful Content Instances</span>
                    <span className={qualitative.trustSafety.harmfulContent === 0 ? 'text-green-600' : 'text-red-600'}>
                      {qualitative.trustSafety.harmfulContent}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Misleading Claims</span>
                    <span className={qualitative.trustSafety.misleadingClaims === 0 ? 'text-green-600' : 'text-red-600'}>
                      {qualitative.trustSafety.misleadingClaims}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Readability & Coherence */}
            <Card>
              <CardHeader>
                <CardTitle>Readability Analysis</CardTitle>
                <CardDescription>Content clarity and comprehension metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Flesch Score</span>
                    <div className="text-lg font-bold">{qualitative.readabilityCoherence.fleschScore.toFixed(0)}</div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Reading Level</span>
                    <Badge variant="outline">{qualitative.readabilityCoherence.readabilityGrade}</Badge>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Coherence Score</span>
                    <span className={getScoreColor(qualitative.readabilityCoherence.coherenceScore)}>
                      {qualitative.readabilityCoherence.coherenceScore.toFixed(0)}/100
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Jargon Level</span>
                    <Badge variant={qualitative.readabilityCoherence.jargonLevel === 'low' ? 'default' : 
                                  qualitative.readabilityCoherence.jargonLevel === 'medium' ? 'secondary' : 'destructive'}>
                      {qualitative.readabilityCoherence.jargonLevel}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Human Evaluation Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Human Evaluation Insights</CardTitle>
                <CardDescription>Expert and crowdsourced review metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Expert Reviews</span>
                    <div className="text-lg font-bold">{qualitative.humanEvaluation.expertReviews}</div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Crowd Ratings</span>
                    <div className="text-lg font-bold">{qualitative.humanEvaluation.crowdsourcedRatings}</div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>RAGAS Score</span>
                    <span className={getScoreColor(qualitative.humanEvaluation.ragasScore)}>
                      {qualitative.humanEvaluation.ragasScore.toFixed(0)}/100
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Content Alignment</span>
                    <span className={getScoreColor(qualitative.humanEvaluation.alignmentScore)}>
                      {qualitative.humanEvaluation.alignmentScore.toFixed(0)}/100
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          {recommendations.map((rec, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{rec.title}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={rec.priority === 'high' ? 'destructive' : 
                                  rec.priority === 'medium' ? 'default' : 'secondary'}>
                      {rec.priority} priority
                    </Badge>
                    <Badge variant="outline">{rec.category}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">{rec.description}</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center text-green-600">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    Expected Impact: {rec.impact}
                  </div>
                  <div className="flex items-center text-blue-600">
                    <Clock className="h-4 w-4 mr-1" />
                    Timeframe: {rec.timeframe}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          {trends.map((trend, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {trend.direction === 'up' ? (
                    <TrendingUp className="h-5 w-5 text-green-600" />
                  ) : trend.direction === 'down' ? (
                    <TrendingDown className="h-5 w-5 text-red-600" />
                  ) : (
                    <div className="h-5 w-5 bg-gray-400 rounded-full" />
                  )}
                  {trend.metric} Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">
                      {trend.change > 0 ? '+' : ''}{trend.change.toFixed(1)}
                      {trend.metric.includes('Rate') || trend.metric.includes('Satisfaction') ? '%' : ''}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {trend.direction === 'up' ? 'Increasing' : trend.direction === 'down' ? 'Decreasing' : 'Stable'}
                    </p>
                  </div>
                  <Badge variant={trend.significance === 'high' ? 'default' : 
                               trend.significance === 'medium' ? 'secondary' : 'outline'}>
                    {trend.significance} impact
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}

          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Key Insight:</strong> Your AI visibility metrics show strong quantitative performance with {quantitative.aiCitationRate.total} total citations, 
              but qualitative metrics indicate room for improvement in content accuracy and user satisfaction. 
              Focus on enhancing content quality to maximize AI system trust and user engagement.
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>
    </div>
  );
}