import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "@/components/layout/header";
import { MetricCard } from "@/components/dashboard/metric-card";
import { VisibilityChart } from "@/components/dashboard/visibility-chart";
import { EEATChart } from "@/components/dashboard/eeat-chart";
import { WebsiteTable } from "@/components/dashboard/website-table";
import { Recommendations } from "@/components/dashboard/recommendations";
import { AISimulation } from "@/components/dashboard/ai-simulation";
import { AddWebsiteDialog } from "@/components/websites/add-website-dialog";
import { RiEyeLine, RiCodeBoxLine, RiAwardLine, RiChat1Line, RiCalendarLine } from "react-icons/ri";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChartDataPoint, Website, Recommendation, Simulation } from "@/types";
import { LoadingAnimation } from "@/components/ui/loading-animation";

export default function Dashboard() {
  const [dateRange, setDateRange] = useState("30days");
  const [showLoading, setShowLoading] = useState(true);
  
  // Show loading animation when dashboard first loads
  useEffect(() => {
    // Animation will auto-hide after its own timeout
    const timer = setTimeout(() => {
      setShowLoading(false);
    }, 2500); // Backup timeout just in case
    
    return () => clearTimeout(timer);
  }, []);

  // Fetch websites data
  const { data: websites = [], isLoading: websitesLoading } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
  });

  // Fetch all recommendations for dashboard display
  const { data: allRecommendations = [] } = useQuery<Recommendation[]>({
    queryKey: ["/api/recommendations"],
    queryFn: async () => {
      if (websites.length === 0) return [];
      
      // Fetch recommendations for all websites
      const recommendationPromises = websites.map(website => 
        fetch(`/api/websites/${website.id}/recommendations`).then(res => res.json())
      );
      
      const recommendationArrays = await Promise.all(recommendationPromises);
      return recommendationArrays.flat();
    },
    enabled: websites.length > 0,
  });

  // Fetch all simulations for dashboard display
  const { data: allSimulations = [] } = useQuery<Simulation[]>({
    queryKey: ["/api/simulations"],
    queryFn: async () => {
      if (websites.length === 0) return [];
      
      // Fetch simulations for all websites
      const simulationPromises = websites.map(website => 
        fetch(`/api/websites/${website.id}/simulations`).then(res => res.json())
      );
      
      const simulationArrays = await Promise.all(simulationPromises);
      return simulationArrays.flat();
    },
    enabled: websites.length > 0,
  });

  // Helper function to handle both snake_case and camelCase property naming
  const getNormalizedMetric = (website: any, snakeCase: string, camelCase: string) => {
    if (!website || !website.metrics) return 0;
    
    const metrics = website.metrics;
    const value = metrics[snakeCase] !== undefined ? metrics[snakeCase] : metrics[camelCase];
    return value !== undefined && value !== null ? value : 0;
  };

  // Fetch real analysis results from database for dashboard metrics
  const { data: analysisMetrics } = useQuery({
    queryKey: ["/api/analysis-metrics", dateRange],
    queryFn: async () => {
      if (websites.length === 0) return null;
      
      // Fetch latest analysis results for all websites
      const analysisPromises = websites.map(async (website) => {
        try {
          // Get latest unified analysis
          const unifiedResponse = await fetch(`/api/analysis-results/${website.id}/unified/latest`);
          const unifiedData = unifiedResponse.ok ? await unifiedResponse.json() : null;
          
          // Get metric snapshots for trending
          const trendsResponse = await fetch(`/api/metric-snapshots/${website.id}/ai_visibility/trends?days=30`);
          const trendsData = trendsResponse.ok ? await trendsResponse.json() : [];
          
          return {
            websiteId: website.id,
            websiteUrl: website.url,
            unified: unifiedData,
            trends: trendsData
          };
        } catch (error) {
          console.error(`Failed to fetch analysis for website ${website.id}:`, error);
          return null;
        }
      });
      
      const results = await Promise.all(analysisPromises);
      return results.filter(r => r !== null);
    },
    enabled: websites.length > 0,
  });

  // Calculate averages from real analysis data
  const getAverageMetrics = () => {
    if (!analysisMetrics || analysisMetrics.length === 0) {
      // Fallback to existing website metrics if no analysis data
      const websitesWithMetrics = websites.filter(
        (website) => website.metrics !== undefined
      );
      
      if (websitesWithMetrics.length === 0) {
        return {
          avgVisibility: 0,
          avgCoverage: 0,
          avgEeat: 0,
          avgMentions: 0,
        };
      }
      
      const avgVisibility = websitesWithMetrics.reduce(
        (sum: number, website) => sum + getNormalizedMetric(website, "ai_visibility_score", "aiVisibilityScore"),
        0
      ) / websitesWithMetrics.length;
      
      const avgCoverage = websitesWithMetrics.reduce(
        (sum: number, website) => sum + getNormalizedMetric(website, "semantic_coverage", "semanticCoverage"),
        0
      ) / websitesWithMetrics.length;
      
      const avgEeat = websitesWithMetrics.reduce(
        (sum: number, website) => sum + getNormalizedMetric(website, "eeat_score", "eeatScore"),
        0
      ) / websitesWithMetrics.length;
      
      const avgMentions = websitesWithMetrics.reduce(
        (sum: number, website) => sum + getNormalizedMetric(website, "mentions_count", "mentionsCount"),
        0
      ) / websitesWithMetrics.length;

      return {
        avgVisibility: Math.round(avgVisibility),
        avgCoverage: Math.round(avgCoverage),
        avgEeat: Math.round(avgEeat),
        avgMentions: Math.round(avgMentions),
      };
    }
    
    // Calculate from real analysis results
    const analysisResults = analysisMetrics.filter(m => m.unified);
    
    if (analysisResults.length === 0) {
      return {
        avgVisibility: 0,
        avgCoverage: 0,
        avgEeat: 0,
        avgMentions: 0,
      };
    }
    
    const avgVisibility = analysisResults.reduce(
      (sum: number, result) => sum + (result.unified.componentScores?.aiVisibility || result.unified.overallScore * 0.25),
      0
    ) / analysisResults.length;
    
    const avgSchema = analysisResults.reduce(
      (sum: number, result) => sum + (result.unified.componentScores?.schema || result.unified.overallScore * 0.20),
      0
    ) / analysisResults.length;
    
    const avgEeat = analysisResults.reduce(
      (sum: number, result) => sum + (result.unified.componentScores?.eeat || result.unified.overallScore * 0.25),
      0
    ) / analysisResults.length;
    
    // Calculate mentions from AI visibility data
    const avgMentions = analysisResults.reduce((sum: number, result) => {
      const rawData = result.unified.rawAnalysisData;
      if (rawData?.aiVisibility?.citationRate) {
        return sum + rawData.aiVisibility.citationRate;
      }
      return sum + 25; // Fallback estimate
    }, 0) / analysisResults.length;

    return {
      avgVisibility: Math.round(avgVisibility),
      avgCoverage: Math.round(avgSchema), // Using schema as coverage proxy
      avgEeat: Math.round(avgEeat),
      avgMentions: Math.round(avgMentions),
    };
  };

  const { avgVisibility, avgCoverage, avgEeat, avgMentions } = getAverageMetrics();

  // Generate sample data for charts
  const visibilityChartData: ChartDataPoint[] = [];
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Base value with slight random variation
    const baseValue = avgVisibility || 75;
    const randomVariation = (Math.random() * 10) - 5; // Between -5 and +5
    
    visibilityChartData.push({
      date: date.toISOString(),
      value: Math.max(0, Math.min(100, baseValue + randomVariation)),
    });
  }



  // Mock recommendations for dashboard display (will be replaced with real data)
  const dashboardRecommendations: Recommendation[] = [
    {
      id: 1,
      title: "Improve FAQ Schema Structure",
      description: "Add FAQ schema to increase chances of appearing in AI question-answer responses. This increases AI citation probability by 45%",
      priority: "high",
      type: "schema",
      status: "pending",
      websiteId: 4,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 2,
      title: "Enhance Author Bio Pages",
      description: "Create detailed author profiles to improve E-A-T signals for AI systems. This improves authority recognition in AI responses",
      priority: "medium",
      type: "eeat",
      status: "pending",
      websiteId: 5,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 3,
      title: "Add Statistical Data Points",
      description: "Include more quantitative data that AI systems prefer to cite. This makes content 60% more quotable by AI",
      priority: "high",
      type: "content",
      status: "pending",
      websiteId: 4,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  // Mock simulations for dashboard display
  const dashboardSimulations: Simulation[] = [
    {
      id: 1,
      platform: "ChatGPT",
      query: "best tech gadgets 2024",
      result: "Content matches user query with high relevance",
      included: true,
      websiteId: 4,
      createdAt: new Date()
    },
    {
      id: 2,
      platform: "Perplexity",
      query: "healthy recipe ideas",
      result: "Strong authority signals and fresh content detected",
      included: true,
      websiteId: 5,
      createdAt: new Date()
    }
  ];

  // E-E-A-T chart data
  const eeatChartData = [
    { name: "Experience", value: 89, color: "#0062FF" },
    { name: "Expertise", value: 76, color: "#6929C4" },
    { name: "Authoritativeness", value: 82, color: "#1192E8" },
    { name: "Trustworthiness", value: 78, color: "#FF832B" },
  ];

  return (
    <>
      {showLoading && <LoadingAnimation onComplete={() => setShowLoading(false)} />}
      
      <div className="min-h-screen flex">
        <Sidebar />
        
        <div className="flex-1 flex flex-col">
          <Header />
          
          <main className="flex-1 overflow-auto p-4 md:p-6 bg-gray-50">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
                <p className="text-gray-600 mt-1">Overview of your website's AI optimization metrics</p>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger className="w-48">
                    <RiCalendarLine className="mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7days">Last 7 days</SelectItem>
                    <SelectItem value="30days">Last 30 days</SelectItem>
                    <SelectItem value="90days">Last 90 days</SelectItem>
                    <SelectItem value="6months">Last 6 months</SelectItem>
                    <SelectItem value="1year">Last year</SelectItem>
                    <SelectItem value="all">All time</SelectItem>
                  </SelectContent>
                </Select>
                
                <AddWebsiteDialog />
              </div>
            </div>
            
            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <MetricCard
                title="AI Visibility Score"
                value={avgVisibility.toFixed(0)}
                icon={<RiEyeLine className="text-primary-500" />}
                change={5.2}
                description="100 is optimal"
                progressColor="bg-primary-500"
              />
              
              <MetricCard
                title="Schema Coverage"
                value={`${avgCoverage.toFixed(0)}%`}
                icon={<RiCodeBoxLine className="text-secondary-500" />}
                change={-2.1}
                description={`Average across ${websites.length} sites`}
                progressColor="bg-secondary-500"
              />
              
              <MetricCard
                title="E-E-A-T Score"
                value={avgEeat.toFixed(0)}
                icon={<RiAwardLine className="text-info-500" />}
                change={3.8}
                description="Above industry average"
                progressColor="bg-info-500"
              />
              
              <MetricCard
                title="AI Mentions"
                value={Math.round(avgMentions)}
                icon={<RiChat1Line className="text-warning-500" />}
                change={12.4}
                description="Past 30 days"
                progressColor="bg-warning-500"
              />
            </div>
            
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="bg-white border border-gray-200 rounded-lg p-5 col-span-2">
                <VisibilityChart data={visibilityChartData} dateRange={dateRange} />
              </div>
              
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <EEATChart data={eeatChartData} />
              </div>
            </div>
            
            {/* Website Table */}
            <div className="bg-white border border-gray-200 rounded-lg mb-6 overflow-hidden">
              <WebsiteTable websites={websites as Website[]} />
            </div>
            
            {/* Enhanced Dashboard Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5">
                <Recommendations recommendations={dashboardRecommendations} />
              </div>
              
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">AI Activity Feed</h3>
                  <Button variant="outline" size="sm">View All</Button>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">ChatGPT cited your content</p>
                      <p className="text-xs text-gray-600">techgadgets.com - 2 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">New GEO analysis completed</p>
                      <p className="text-xs text-gray-600">healthyrecipes.org - 15 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">AI Visibility score improved</p>
                      <p className="text-xs text-gray-600">travelexplorer.com - 1 hour ago</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Simulation Results and Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <AISimulation simulations={dashboardSimulations} />
              </div>
              
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Button className="h-20 flex flex-col items-center justify-center gap-2">
                    <RiCodeBoxLine className="text-xl" />
                    <span className="text-sm">Run GEO Analysis</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2">
                    <RiEyeLine className="text-xl" />
                    <span className="text-sm">Check AI Visibility</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2">
                    <RiChat1Line className="text-xl" />
                    <span className="text-sm">Test Prompts</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2">
                    <RiAwardLine className="text-xl" />
                    <span className="text-sm">Add Website</span>
                  </Button>
                </div>
              </div>
            </div>
        </main>
      </div>
    </div>
    </>
  );
}
