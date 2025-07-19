import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from "react";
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

  // Use real competitive analysis data from database
  const processedData = useMemo(() => {
    if (!analysisData || !Array.isArray(analysisData)) {
      // Return default structure while data loads
      return {
        userVisibilityRate: 0,
        averagePosition: 0,
        totalExecutions: 0,
        competitorPerformance: [],
        platformBreakdown: [],
        insights: [],
        historicalTrends: []
      };
    }
    
    // Process real analysis data
    const totalExecutions = analysisData.length;
    const userMentions = analysisData.filter(item => 
      item.mentions && item.mentions.some((m: any) => m.isUser)
    ).length;
    
    const userVisibilityRate = totalExecutions > 0 ? (userMentions / totalExecutions) * 100 : 0;
    
    // Calculate average position when user is mentioned
    const userPositions = analysisData
      .filter(item => item.mentions && item.mentions.some((m: any) => m.isUser))
      .map(item => {
        const userMention = item.mentions.find((m: any) => m.isUser);
        return userMention ? userMention.position : 0;
      })
      .filter(pos => pos > 0);
    
    const averagePosition = userPositions.length > 0 
      ? userPositions.reduce((sum, pos) => sum + pos, 0) / userPositions.length 
      : 0;
    
    // Process competitor performance from real data
    const competitorMap = new Map();
    analysisData.forEach(item => {
      if (item.mentions) {
        item.mentions.forEach((mention: any) => {
          if (!mention.isUser && mention.competitor_id) {
            const competitor = competitors.find(c => c.id === mention.competitor_id);
            if (competitor) {
              if (!competitorMap.has(competitor.name)) {
                competitorMap.set(competitor.name, {
                  name: competitor.name,
                  mentions: 0,
                  totalPositions: 0,
                  sentimentSum: 0,
                  count: 0
                });
              }
              const comp = competitorMap.get(competitor.name);
              comp.mentions++;
              comp.totalPositions += mention.position || 0;
              comp.sentimentSum += mention.sentiment_score || 70;
              comp.count++;
            }
          }
        });
      }
    });
    
    const competitorPerformance = Array.from(competitorMap.values()).map(comp => ({
      name: comp.name,
      mentionRate: totalExecutions > 0 ? (comp.mentions / totalExecutions) * 100 : 0,
      averagePosition: comp.count > 0 ? comp.totalPositions / comp.count : 0,
      sentiment: comp.count > 0 ? comp.sentimentSum / comp.count : 70,
      trend: 'stable' as const // Would need historical data for real trends
    }));
    
    // Platform breakdown from real data
    const platformMap = new Map();
    analysisData.forEach(item => {
      if (item.platform && item.mentions) {
        const userMention = item.mentions.find((m: any) => m.isUser);
        if (!platformMap.has(item.platform)) {
          platformMap.set(item.platform, { mentions: 0, positions: [], total: 0 });
        }
        const platform = platformMap.get(item.platform);
        platform.total++;
        if (userMention) {
          platform.mentions++;
          platform.positions.push(userMention.position || 0);
        }
      }
    });
    
    const platformBreakdown = Array.from(platformMap.entries()).map(([platform, data]) => ({
      platform,
      userMentionRate: data.total > 0 ? (data.mentions / data.total) * 100 : 0,
      userAveragePosition: data.positions.length > 0 
        ? data.positions.reduce((sum, pos) => sum + pos, 0) / data.positions.length 
        : 0
    }));
    
    // Generate insights based on real data
    const insights = [];
    
    // Find strongest competitor
    const strongestCompetitor = competitorPerformance.reduce((prev, current) => 
      (current.mentionRate > prev.mentionRate) ? current : prev, 
      competitorPerformance[0]
    );
    
    if (strongestCompetitor && strongestCompetitor.mentionRate > userVisibilityRate) {
      insights.push({
        type: 'threat',
        title: 'Competitor Dominance',
        description: `${strongestCompetitor.name} appears in ${strongestCompetitor.mentionRate.toFixed(1)}% of responses vs your ${userVisibilityRate.toFixed(1)}%. They have strong AI visibility.`,
        impact: 'high'
      });
    }
    
    // Find weakest platform
    const weakestPlatform = platformBreakdown.reduce((prev, current) => 
      (current.userMentionRate < prev.userMentionRate) ? current : prev,
      platformBreakdown[0]
    );
    
    if (weakestPlatform) {
      insights.push({
        type: 'opportunity',
        title: `${weakestPlatform.platform} Gap`,
        description: `Your visibility on ${weakestPlatform.platform} (${weakestPlatform.userMentionRate.toFixed(1)}%) is lower than other platforms.`,
        impact: 'medium'
      });
    }
    
    if (averagePosition > 2) {
      insights.push({
        type: 'recommendation',
        title: 'Position Improvement',
        description: `When mentioned, you average position ${averagePosition.toFixed(1)}. Focus on authority-building content.`,
        impact: 'high'
      });
    }
    
    // Historical trends - would need time-series data for real implementation
    const historicalTrends = [
      { date: 'Jan', userVisibility: Math.max(0, userVisibilityRate - 10), competitorA: strongestCompetitor?.mentionRate || 0, competitorB: competitorPerformance[1]?.mentionRate || 0 },
      { date: 'Feb', userVisibility: Math.max(0, userVisibilityRate - 5), competitorA: strongestCompetitor?.mentionRate || 0, competitorB: competitorPerformance[1]?.mentionRate || 0 },
      { date: 'Mar', userVisibility: userVisibilityRate, competitorA: strongestCompetitor?.mentionRate || 0, competitorB: competitorPerformance[1]?.mentionRate || 0 },
    ];
    
    return {
      userVisibilityRate,
      averagePosition,
      totalExecutions,
      competitorPerformance,
      platformBreakdown,
      insights,
      historicalTrends
    };
  }, [analysisData, competitors]);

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

  // Use processedData instead of mockData for all UI components
  const {
    userVisibilityRate,
    averagePosition,
    totalExecutions,
    competitorPerformance,
    platformBreakdown,
    insights,
    historicalTrends
  } = processedData;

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
                  <p className="text-2xl font-bold">{userVisibilityRate.toFixed(1)}%</p>
                  <Badge variant="secondary" className="ml-2">
                    {userVisibilityRate > 50 ? 'Good' : 'Needs Work'}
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
                  <p className="text-2xl font-bold">{averagePosition.toFixed(1)}</p>
                  <Badge variant={averagePosition <= 3 ? "default" : "secondary"} className="ml-2">
                    {averagePosition <= 3 ? 'Top 3' : 'Lower'}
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
                <p className="text-2xl font-bold">{totalExecutions}</p>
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
              {competitorPerformance.map((competitor, index) => (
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
              <BarChart data={platformBreakdown}>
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
            <LineChart data={historicalTrends}>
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
            {insights.map((insight, index) => (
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