import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { apiRequest } from '@/lib/queryClient';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Eye, 
  Target, 
  Zap, 
  Shield, 
  Clock, 
  Star, 
  FileText,
  Settings,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface FeatureVector {
  V_i: number; // AI Visibility Score
  E_i: number; // E-E-A-T Score
  S_i: number; // Schema Alignment Score
  Q_i: number; // Query Intent Match Score
  F_i: number; // Freshness Score
  A_i: number; // Authority Signal Score
  T_i: number; // Format Signal Score
}

interface ContentSegment {
  id: string;
  domPath: string;
  textContent: string;
  elementType: string;
  featureVector: FeatureVector;
  saliencyScore: number;
  heatmapColor: string;
  heatmapIntensity: number;
  recommendations: Array<{
    type: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    description: string;
    expectedImprovement: number;
    focusArea: string;
  }>;
}

interface HeatmapAnalysisResult {
  websiteId: number;
  websiteUrl: string;
  analysisDate: string;
  segments: ContentSegment[];
  overallSaliency: number;
  distributionStats: {
    meanSaliency: number;
    medianSaliency: number;
    standardDeviation: number;
    topPerformingSegments: number;
    underperformingSegments: number;
  };
  heatmapThresholds: {
    excellent: number;
    good: number;
    fair: number;
    poor: number;
  };
  recommendations: Array<{
    category: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    description: string;
    affectedSegments: number;
    potentialImpact: number;
    implementation: string;
  }>;
}

interface WeightVector {
  w_V: number; // AI Visibility Weight
  w_E: number; // E-E-A-T Weight
  w_S: number; // Schema Alignment Weight
  w_Q: number; // Query Intent Weight
  w_F: number; // Freshness Weight
  w_A: number; // Authority Weight
  w_T: number; // Format Signal Weight
}

interface AIVisibilityHeatmapProps {
  websiteId: number;
}

export function AIVisibilityHeatmap({ websiteId }: AIVisibilityHeatmapProps) {
  const queryClient = useQueryClient();
  
  // Default weights optimized for AI visibility
  const [customWeights, setCustomWeights] = useState<WeightVector>({
    w_V: 0.25, // AI Visibility - highest weight
    w_Q: 0.20, // Query Intent - second highest
    w_F: 0.15, // Freshness
    w_E: 0.15, // E-E-A-T
    w_T: 0.10, // Format Signal
    w_S: 0.10, // Schema Alignment
    w_A: 0.05  // Authority Signal
  });

  const [selectedSegment, setSelectedSegment] = useState<ContentSegment | null>(null);
  const [activeView, setActiveView] = useState<'heatmap' | 'analytics' | 'recommendations'>('heatmap');

  // Fetch heatmap analysis
  const { data: analysis, isLoading, error } = useQuery<HeatmapAnalysisResult>({
    queryKey: ['/api/websites', websiteId, 'heatmap-analysis'],
    queryFn: async () => {
      console.log('Running heatmap analysis for website:', websiteId);
      const response = await apiRequest('POST', `/api/websites/${websiteId}/heatmap-analysis`, { customWeights });
      const result = await response.json();
      console.log('Heatmap analysis result:', result);
      return result;
    },
    enabled: !!websiteId
  });

  // Mutation for re-running analysis with new weights
  const analysisMutation = useMutation({
    mutationFn: async (weights: WeightVector) => {
      const response = await apiRequest('POST', `/api/websites/${websiteId}/heatmap-analysis`, { customWeights: weights });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ['/api/websites', websiteId, 'heatmap-analysis'] 
      });
    }
  });

  const handleWeightChange = (scoreType: keyof WeightVector, value: number[]) => {
    setCustomWeights(prev => ({
      ...prev,
      [scoreType]: value[0] / 100
    }));
  };

  const handleRerunAnalysis = () => {
    analysisMutation.mutate(customWeights);
  };

  const getScoreIcon = (scoreType: string) => {
    switch (scoreType) {
      case 'V_i': return <Eye className="h-4 w-4" />;
      case 'E_i': return <Shield className="h-4 w-4" />;
      case 'S_i': return <FileText className="h-4 w-4" />;
      case 'Q_i': return <Target className="h-4 w-4" />;
      case 'F_i': return <Clock className="h-4 w-4" />;
      case 'A_i': return <Star className="h-4 w-4" />;
      case 'T_i': return <Zap className="h-4 w-4" />;
      default: return <Eye className="h-4 w-4" />;
    }
  };

  const getScoreLabel = (scoreType: string) => {
    switch (scoreType) {
      case 'V_i': return 'AI Visibility';
      case 'E_i': return 'E-E-A-T';
      case 'S_i': return 'Schema Alignment';
      case 'Q_i': return 'Query Intent';
      case 'F_i': return 'Freshness';
      case 'A_i': return 'Authority';
      case 'T_i': return 'Format Signal';
      default: return scoreType;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const formatScore = (score: number) => {
    return Math.round(score * 100);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            AI Visibility Heatmap
          </CardTitle>
          <CardDescription>
            Analyzing content segments for AI visibility optimization...
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="animate-pulse space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Failed to analyze webpage heatmap. Please ensure the website has been crawled first.
        </AlertDescription>
      </Alert>
    );
  }

  if (!analysis) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          No analysis data available. Please try running the analysis again.
        </AlertDescription>
      </Alert>
    );
  }

  const segmentChartData = analysis.segments.slice(0, 10).map((segment, index) => ({
    name: `Segment ${index + 1}`,
    saliency: formatScore(segment.saliencyScore),
    element: segment.elementType,
    color: segment.heatmapColor
  }));

  const scoreDistributionData = [
    { name: 'Excellent (>80)', value: analysis.distributionStats.topPerformingSegments, color: '#ff4444' },
    { name: 'Good (60-80)', value: analysis.segments.filter(s => s.saliencyScore >= 0.6 && s.saliencyScore < 0.8).length, color: '#ff8800' },
    { name: 'Fair (40-60)', value: analysis.segments.filter(s => s.saliencyScore >= 0.4 && s.saliencyScore < 0.6).length, color: '#ffcc00' },
    { name: 'Poor (<40)', value: analysis.distributionStats.underperformingSegments, color: '#4488ff' }
  ];

  const featureVectorData = selectedSegment ? Object.entries(selectedSegment.featureVector).map(([key, value]) => ({
    score: key,
    value: formatScore(value),
    label: getScoreLabel(key)
  })) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                AI Visibility Heatmap
              </CardTitle>
              <CardDescription>
                Mathematical analysis of content segments for AI search optimization
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                Overall Score: {formatScore(analysis.overallSaliency)}%
              </Badge>
              <Button 
                onClick={handleRerunAnalysis} 
                disabled={analysisMutation.isPending}
                size="sm"
              >
                <Settings className="h-4 w-4 mr-2" />
                {analysisMutation.isPending ? 'Analyzing...' : 'Rerun Analysis'}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Main Analysis Interface */}
      <Tabs value={activeView} onValueChange={(value) => setActiveView(value as any)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="heatmap">Heatmap View</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        {/* Heatmap View */}
        <TabsContent value="heatmap" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Weight Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Weight Configuration</CardTitle>
                <CardDescription>
                  Adjust the importance of each scoring factor
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(customWeights).map(([key, value]) => (
                  <div key={key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="flex items-center gap-2 text-sm">
                        {getScoreIcon(key.replace('w_', '') + '_i')}
                        {getScoreLabel(key.replace('w_', '') + '_i')}
                      </Label>
                      <span className="text-sm font-medium">
                        {Math.round(value * 100)}%
                      </span>
                    </div>
                    <Slider
                      value={[value * 100]}
                      onValueChange={(newValue) => handleWeightChange(key as keyof WeightVector, newValue)}
                      max={50}
                      min={0}
                      step={1}
                      className="w-full"
                    />
                  </div>
                ))}
                <Separator />
                <Button 
                  onClick={handleRerunAnalysis} 
                  disabled={analysisMutation.isPending}
                  className="w-full"
                  size="sm"
                >
                  Apply Weights
                </Button>
              </CardContent>
            </Card>

            {/* Segment Heatmap */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Content Segments Heatmap</CardTitle>
                <CardDescription>
                  Click on a segment to view detailed analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {analysis.segments.map((segment, index) => (
                    <div
                      key={segment.id}
                      className="p-3 rounded border cursor-pointer hover:shadow-md transition-shadow"
                      style={{ 
                        backgroundColor: `${segment.heatmapColor}20`,
                        borderColor: segment.heatmapColor 
                      }}
                      onClick={() => setSelectedSegment(segment)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {segment.elementType}
                            </Badge>
                            <span className="text-sm font-medium">
                              Segment {index + 1}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {segment.textContent.substring(0, 100)}...
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold" style={{ color: segment.heatmapColor }}>
                            {formatScore(segment.saliencyScore)}%
                          </div>
                          <Progress 
                            value={segment.saliencyScore * 100} 
                            className="w-16 h-2"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Selected Segment Detail */}
          {selectedSegment && (
            <Card>
              <CardHeader>
                <CardTitle>Segment Analysis Detail</CardTitle>
                <CardDescription>
                  Mathematical breakdown of segment scoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">Feature Vector Breakdown</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={featureVectorData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="score" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip 
                          labelFormatter={(label) => getScoreLabel(label)}
                          formatter={(value) => [`${value}%`, 'Score']}
                        />
                        <Bar dataKey="value" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3">Recommendations</h4>
                    <div className="space-y-2">
                      {selectedSegment.recommendations.slice(0, 3).map((rec, index) => (
                        <Alert key={index}>
                          <CheckCircle className="h-4 w-4" />
                          <AlertDescription>
                            <div className="flex justify-between items-start">
                              <span className="text-sm">{rec.description}</span>
                              <Badge variant={getPriorityColor(rec.priority) as any} className="ml-2">
                                {rec.priority}
                              </Badge>
                            </div>
                          </AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Analytics View */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Distribution Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Score Distribution</CardTitle>
                <CardDescription>
                  Performance distribution across all segments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold">
                        {formatScore(analysis.distributionStats.meanSaliency)}%
                      </div>
                      <div className="text-sm text-gray-600">Mean Score</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">
                        {formatScore(analysis.distributionStats.medianSaliency)}%
                      </div>
                      <div className="text-sm text-gray-600">Median Score</div>
                    </div>
                  </div>
                  
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={scoreDistributionData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {scoreDistributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Top Segments Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Segments</CardTitle>
                <CardDescription>
                  Highest scoring content segments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={segmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip 
                      formatter={(value, name, props) => [
                        `${value}%`, 
                        'Saliency Score',
                        `Element: ${props.payload.element}`
                      ]}
                    />
                    <Bar dataKey="saliency" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Recommendations View */}
        <TabsContent value="recommendations" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {analysis.recommendations.map((rec, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{rec.category}</CardTitle>
                      <CardDescription>{rec.description}</CardDescription>
                    </div>
                    <Badge variant={getPriorityColor(rec.priority) as any}>
                      {rec.priority}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-sm">
                      <strong>Implementation:</strong> {rec.implementation}
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Affected Segments: {rec.affectedSegments}</span>
                      <span>Potential Impact: {formatScore(rec.potentialImpact)}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}