import { Website, Metric, Recommendation, Simulation, Page } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { formatDate, truncateUrl } from "@/lib/utils";
import { 
  RiGlobalLine, RiEyeLine, RiCodeBoxLine, 
  RiAwardLine, RiChat1Line, RiRefreshLine, RiRobotLine,
  RiFileList3Line, RiExternalLinkLine
} from "react-icons/ri";
import { Link } from "wouter";
import { VisibilityChart } from "@/components/dashboard/visibility-chart";
import { EEATChart } from "@/components/dashboard/eeat-chart";
import { Recommendations } from "@/components/dashboard/recommendations";
import { AISimulation } from "@/components/dashboard/ai-simulation";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

// Component to fetch and display website pages
function PagesContent({ websiteId }: { websiteId: number }) {
  const { data: pages, isLoading } = useQuery<Page[]>({
    queryKey: ['/api/websites', websiteId, 'pages'],
    queryFn: async () => {
      const res = await fetch(`/api/websites/${websiteId}/pages`);
      if (!res.ok) throw new Error('Failed to fetch pages');
      return res.json();
    }
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!pages || pages.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">
          No pages found. Try indexing your website again.
        </p>
        <Link href={`/website-indexing?websiteId=${websiteId}`}>
          <Button className="mt-4">Start Indexing</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pages.map((page) => (
        <div key={page.id} className="p-4 border border-gray-200 rounded-md hover:bg-gray-50">
          <div className="flex items-start gap-3">
            <div className="mt-1 text-gray-500">
              <RiFileList3Line className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium">{page.title}</h3>
              <div className="flex items-center text-sm text-gray-500 mt-1">
                <a 
                  href={page.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center hover:text-primary truncate"
                >
                  {truncateUrl(page.url, 60)}
                  <RiExternalLinkLine className="ml-1 flex-shrink-0" />
                </a>
              </div>
              
              <div className="mt-2 flex flex-wrap gap-2">
                {page.hasSchema && (
                  <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-md">
                    Has Schema
                  </span>
                )}
                {page.eeatScore && (
                  <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-50 text-green-700 rounded-md">
                    E-E-A-T: {page.eeatScore.toFixed(0)}
                  </span>
                )}
                {page.schemaTypes && page.schemaTypes.length > 0 && page.schemaTypes.slice(0, 2).map((type, index) => (
                  <span key={index} className="inline-flex items-center px-2 py-1 text-xs font-medium bg-purple-50 text-purple-700 rounded-md">
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface WebsiteDetailProps {
  website: Website;
  metrics: Metric[];
  recommendations: Recommendation[];
  simulations: Simulation[];
  onRefresh?: () => void;
}

export function WebsiteDetail({
  website,
  metrics,
  recommendations,
  simulations,
  onRefresh,
}: WebsiteDetailProps) {
  // Helper function to handle both snake_case and camelCase property naming
  const getNormalizedMetric = (metric: any, snakeCase: string, camelCase: string) => {
    return metric ? (metric[snakeCase] !== undefined ? metric[snakeCase] : metric[camelCase]) : null;
  };

  // Helper function for Website properties
  const getNormalizedWebsiteProperty = (website: any, snakeCase: string, camelCase: string) => {
    return website ? (website[snakeCase] !== undefined ? website[snakeCase] : website[camelCase]) : null;
  };

  // Format data for AI Visibility Chart
  const visibilityChartData = metrics.map((metric) => ({
    date: new Date(metric.date).toISOString(),
    value: getNormalizedMetric(metric, "ai_visibility_score", "aiVisibilityScore"),
  }));

  // Format data for EEAT Chart
  const eeatChartData = [
    { name: "Experience", value: 89, color: "#0062FF" },
    { name: "Expertise", value: 76, color: "#6929C4" },
    { name: "Authoritativeness", value: 82, color: "#1192E8" },
    { name: "Trustworthiness", value: 78, color: "#FF832B" },
  ];

  // Get latest metric (if available)
  const latestMetric = metrics.length > 0 ? metrics[0] : null;
  
  // For debugging
  console.log("All metrics:", metrics);
  console.log("Latest metric:", latestMetric);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <RiGlobalLine className="text-2xl text-gray-600" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{truncateUrl(website.url, 50)}</h1>
            <p className="text-gray-500">Added on {formatDate(website.createdAt)}</p>
          </div>
        </div>
        <Button
          onClick={onRefresh}
          variant="outline"
          className="flex items-center gap-2"
        >
          <RiRefreshLine />
          Refresh Analysis
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-600">AI Visibility Score</span>
              <RiEyeLine className="text-primary-500" />
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {latestMetric && (() => {
                const value = getNormalizedMetric(latestMetric, "ai_visibility_score", "aiVisibilityScore");
                return value !== null && value !== undefined ? value.toFixed(0) : "-";
              })()}
            </div>
            <div className="text-xs text-gray-500 mt-1">100 is optimal</div>
            {latestMetric && (() => {
              const value = getNormalizedMetric(latestMetric, "ai_visibility_score", "aiVisibilityScore");
              return value !== null && value !== undefined;
            })() && (
              <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="bg-primary-500 h-full rounded-full"
                  style={{ width: `${getNormalizedMetric(latestMetric, "ai_visibility_score", "aiVisibilityScore")}%` }}
                ></div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-600">Schema Coverage</span>
              <RiCodeBoxLine className="text-secondary-500" />
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {latestMetric && (() => {
                const value = getNormalizedMetric(latestMetric, "semantic_coverage", "semanticCoverage");
                return value !== null && value !== undefined ? `${value.toFixed(0)}%` : "-";
              })()}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {(() => {
                const pageCount = getNormalizedWebsiteProperty(website, "page_count", "pageCount");
                return pageCount !== undefined ? pageCount : 0;
              })()} pages indexed
            </div>
            {latestMetric && (() => {
              const value = getNormalizedMetric(latestMetric, "semantic_coverage", "semanticCoverage");
              return value !== null && value !== undefined;
            })() && (
              <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="bg-secondary-500 h-full rounded-full"
                  style={{ width: `${getNormalizedMetric(latestMetric, "semantic_coverage", "semanticCoverage")}%` }}
                ></div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-600">E-E-A-T Score</span>
              <RiAwardLine className="text-info-500" />
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {latestMetric && (() => {
                const value = getNormalizedMetric(latestMetric, "eeat_score", "eeatScore");
                return value !== null && value !== undefined ? value.toFixed(0) : "-";
              })()}
            </div>
            <div className="text-xs text-gray-500 mt-1">Above industry average</div>
            {latestMetric && (() => {
              const value = getNormalizedMetric(latestMetric, "eeat_score", "eeatScore");
              return value !== null && value !== undefined;
            })() && (
              <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="bg-info-500 h-full rounded-full"
                  style={{ width: `${getNormalizedMetric(latestMetric, "eeat_score", "eeatScore")}%` }}
                ></div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-600">AI Mentions</span>
              <RiChat1Line className="text-warning-500" />
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {latestMetric && (() => {
                const value = getNormalizedMetric(latestMetric, "mentions_count", "mentionsCount");
                return value !== null && value !== undefined ? value : "-";
              })()}
            </div>
            <div className="text-xs text-gray-500 mt-1">Past 30 days</div>
            {latestMetric && (() => {
              const value = getNormalizedMetric(latestMetric, "mentions_count", "mentionsCount");
              return value !== null && value !== undefined;
            })() && (
              <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="bg-warning-500 h-full rounded-full"
                  style={{ 
                    width: `${Math.min((getNormalizedMetric(latestMetric, "mentions_count", "mentionsCount") / 100) * 100, 100)}%` 
                  }}
                ></div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pages">Pages</TabsTrigger>
          <TabsTrigger value="schema">Schema Analysis</TabsTrigger>
          <TabsTrigger value="simulations">AI Simulations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>AI Visibility Trend</CardTitle>
                <CardDescription>Last 30 days performance</CardDescription>
              </CardHeader>
              <CardContent>
                <VisibilityChart data={visibilityChartData} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>E-E-A-T Components</CardTitle>
                <CardDescription>Category breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <EEATChart data={eeatChartData} />
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Priority Recommendations</CardTitle>
                <CardDescription>Highest impact improvements</CardDescription>
              </CardHeader>
              <CardContent>
                <Recommendations recommendations={recommendations} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Simulation Results</CardTitle>
                <CardDescription>Recent AI response previews</CardDescription>
              </CardHeader>
              <CardContent>
                <AISimulation simulations={simulations} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pages">
          <Card>
            <CardHeader>
              <CardTitle>Website Pages</CardTitle>
              <CardDescription>
                {(() => {
                  const pageCount = getNormalizedWebsiteProperty(website, "page_count", "pageCount");
                  return pageCount !== undefined ? pageCount : 0;
                })()} pages indexed from {truncateUrl(website.url)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {(() => {
                const pageCount = getNormalizedWebsiteProperty(website, "page_count", "pageCount");
                return pageCount !== undefined && pageCount > 0;
              })() ? (
                <PagesContent websiteId={website.id} />
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">
                    No pages have been indexed yet. Start indexing to analyze your website content.
                  </p>
                  <Link href={`/website-indexing?websiteId=${website.id}`}>
                    <Button className="bg-primary hover:bg-primary/90">Start Indexing</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schema">
          <Card>
            <CardHeader>
              <CardTitle>Schema Analysis</CardTitle>
              <CardDescription>
                Structured data evaluation for {truncateUrl(website.url)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">
                  Run a schema analysis to evaluate structured data on your website.
                </p>
                <Link href={`/schema-analysis?websiteId=${website.id}`}>
                  <Button>Run Schema Analysis</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="simulations">
          <Card>
            <CardHeader>
              <CardTitle>AI Simulations</CardTitle>
              <CardDescription>
                Test how AI search engines see your content
              </CardDescription>
            </CardHeader>
            <CardContent>
              {simulations.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">
                    No simulations have been run yet. Simulate AI search queries to see how your content performs.
                  </p>
                  <Link href={`/simulator?websiteId=${website.id}`}>
                    <Button>Run AI Simulation</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {simulations.map((simulation) => (
                    <div key={simulation.id} className="p-4 border border-gray-200 rounded-md">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center text-white text-xs">
                            <RiRobotLine />
                          </div>
                          <span className="text-sm font-medium">{simulation.platform}</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {formatDate(simulation.createdAt)}
                        </span>
                      </div>
                      <div className="text-sm font-medium">"{simulation.query}"</div>
                      <div className="mt-2 text-sm">
                        <p>{simulation.result}</p>
                      </div>
                      <div className="mt-3 flex justify-end">
                        <Link href={`/simulator/${simulation.id}`}>
                          <Button variant="outline" size="sm">View Details</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default WebsiteDetail;
