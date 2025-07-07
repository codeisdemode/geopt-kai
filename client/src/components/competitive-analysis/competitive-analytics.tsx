import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Trophy, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Target,
  AlertTriangle,
  Lightbulb,
  Star
} from 'lucide-react';

interface CompetitiveAnalyticsProps {
  organizationId: number;
  promptTemplateId?: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export function CompetitiveAnalytics({ organizationId, promptTemplateId }: CompetitiveAnalyticsProps) {
  // Fetch competitive analysis data
  const { data: analysisData, isLoading } = useQuery({
    queryKey: ['/api/competitive-analysis', organizationId, promptTemplateId],
    queryFn: () => {
      const params = new URLSearchParams({ organizationId: organizationId.toString() });
      if (promptTemplateId) params.append('promptTemplateId', promptTemplateId.toString());
      return fetch(`/api/competitive-analysis?${params}`).then(res => res.json());
    },
  });

  // Fetch competitors for context
  const { data: competitors = [] } = useQuery({
    queryKey: ['/api/competitors', organizationId],
    queryFn: () => fetch(`/api/competitors?organizationId=${organizationId}`).then(res => res.json()),
  });

  if (isLoading) {
    return <div>Loading competitive analytics...</div>;
  }

  // Mock data for demonstration - replace with real data from analysisData
  const mockData = {
    userVisibilityRate: 45.2,
    averagePosition: 3.8,
    totalExecutions: 127,
    competitorPerformance: [
      { name: 'Competitor A', mentionRate: 67.3, averagePosition: 2.1, sentiment: 85, trend: 'up' },
      { name: 'Competitor B', mentionRate: 52.8, averagePosition: 3.5, sentiment: 72, trend: 'stable' },
      { name: 'Competitor C', mentionRate: 38.9, averagePosition: 4.2, sentiment: 68, trend: 'down' },
    ],
    platformBreakdown: [
      { platform: 'ChatGPT', userMentionRate: 51.2, userAveragePosition: 3.2 },
      { platform: 'Claude', userMentionRate: 48.7, userAveragePosition: 3.8 },
      { platform: 'Perplexity', userMentionRate: 39.1, userAveragePosition: 4.1 },
      { platform: 'Google SGE', userMentionRate: 41.8, userAveragePosition: 3.9 },
    ],
    insights: [
      {
        type: 'threat',
        title: 'Competitor Dominance',
        description: 'Competitor A appears in 67% of responses vs your 45%. They have strong AI visibility.',
        impact: 'high'
      },
      {
        type: 'opportunity',
        title: 'Perplexity Gap',
        description: 'Your visibility on Perplexity (39%) is significantly lower than other platforms.',
        impact: 'medium'
      },
      {
        type: 'recommendation',
        title: 'Position Improvement',
        description: 'When mentioned, you average position 3.8. Focus on authority-building content.',
        impact: 'high'
      }
    ],
    historicalTrends: [
      { date: 'Jan', userVisibility: 38, competitorA: 62, competitorB: 48 },
      { date: 'Feb', userVisibility: 42, competitorA: 65, competitorB: 51 },
      { date: 'Mar', userVisibility: 45, competitorA: 67, competitorB: 53 },
    ]
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <Target className="h-4 w-4 text-gray-600" />;
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'threat': return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'opportunity': return <Lightbulb className="h-5 w-5 text-yellow-600" />;
      case 'recommendation': return <Star className="h-5 w-5 text-blue-600" />;
      default: return <Target className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Trophy className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Visibility Rate</p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold">{mockData.userVisibilityRate}%</p>
                  <Badge variant="secondary" className="ml-2">
                    {mockData.userVisibilityRate > 50 ? 'Good' : 'Needs Work'}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Target className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Position</p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold">{mockData.averagePosition}</p>
                  <Badge variant={mockData.averagePosition <= 3 ? "default" : "secondary"} className="ml-2">
                    {mockData.averagePosition <= 3 ? 'Top 3' : 'Lower'}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Tests</p>
                <p className="text-2xl font-bold">{mockData.totalExecutions}</p>
                <p className="text-xs text-gray-500">across all platforms</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Market Position</p>
                <p className="text-2xl font-bold">#3</p>
                <p className="text-xs text-gray-500">in competitive landscape</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Competitive Landscape */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Competitor Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockData.competitorPerformance.map((competitor, index) => (
                <div key={competitor.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{competitor.name}</span>
                      {getTrendIcon(competitor.trend)}
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{competitor.mentionRate}%</div>
                      <div className="text-xs text-gray-500">Pos {competitor.averagePosition}</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Progress value={competitor.mentionRate} className="h-2" />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Mention Rate</span>
                      <span>Sentiment: {competitor.sentiment}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Platform Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={mockData.platformBreakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="platform" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="userMentionRate" fill="#8884d8" name="Your Mention Rate %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Historical Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Competitive Trends Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockData.historicalTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="userVisibility" 
                stroke="#8884d8" 
                strokeWidth={3}
                name="Your Visibility %"
              />
              <Line 
                type="monotone" 
                dataKey="competitorA" 
                stroke="#82ca9d" 
                strokeWidth={2}
                name="Competitor A %"
              />
              <Line 
                type="monotone" 
                dataKey="competitorB" 
                stroke="#ffc658" 
                strokeWidth={2}
                name="Competitor B %"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Insights and Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Competitive Intelligence Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {mockData.insights.map((insight, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-start space-x-3">
                  {getInsightIcon(insight.type)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{insight.title}</h4>
                      <Badge 
                        variant={insight.impact === 'high' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {insight.impact}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}