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

  // Helper function to handle both snake_case and camelCase property naming
  const getNormalizedMetric = (website: any, snakeCase: string, camelCase: string) => {
    if (!website || !website.metrics) return 0;
    
    const metrics = website.metrics;
    const value = metrics[snakeCase] !== undefined ? metrics[snakeCase] : metrics[camelCase];
    return value !== undefined && value !== null ? value : 0;
  };

  // Calculate averages from all websites for the dashboard
  const getAverageMetrics = () => {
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
      avgVisibility,
      avgCoverage,
      avgEeat,
      avgMentions,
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

  // Fetch recommendations
  const allRecommendations: Recommendation[] = websites.flatMap(
    (website) => website.recommendations || []
  );

  // Fetch simulations
  const allSimulations: Simulation[] = websites.flatMap(
    (website) => website.simulations || []
  );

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
                <Button variant="outline" className="flex items-center">
                  <RiCalendarLine className="mr-2" />
                  Last 30 days
                  <i className="ri-arrow-down-s-line ml-2"></i>
                </Button>
                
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
                <VisibilityChart data={visibilityChartData} />
              </div>
              
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <EEATChart data={eeatChartData} />
              </div>
            </div>
            
            {/* Website Table */}
            <div className="bg-white border border-gray-200 rounded-lg mb-6 overflow-hidden">
              <WebsiteTable websites={websites as Website[]} />
            </div>
            
            {/* Recommendations and Simulations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <Recommendations recommendations={allRecommendations} />
              </div>
              
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <AISimulation simulations={allSimulations} />
              </div>
            </div>
        </main>
      </div>
    </div>
    </>
  );
}
