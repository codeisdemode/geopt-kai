import { useState } from "react";
import { Website } from "@/types";
import { Link } from "wouter";
import { truncateUrl } from "@/lib/utils";
import { RiGlobalLine, RiSearchLine, RiRefreshLine, RiMore2Line, RiAlertLine, RiCheckLine } from "react-icons/ri";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { formatTimeAgo } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";

interface WebsiteTableProps {
  websites: Website[];
  className?: string;
}

type TabType = 'websites' | 'recommendations' | 'issues' | 'schema';

export function WebsiteTable({ websites, className }: WebsiteTableProps) {
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<TabType>('websites');
  const itemsPerPage = 3;
  const totalPages = Math.ceil(websites.length / itemsPerPage);

  // Fetch recommendations for all websites
  const { data: allRecommendations = [] } = useQuery({
    queryKey: ["/api/recommendations", "all"],
    queryFn: async () => {
      if (websites.length === 0) return [];
      
      const recommendationPromises = websites.map(website => 
        fetch(`/api/websites/${website.id}/recommendations`).then(res => res.json())
      );
      
      const recommendationArrays = await Promise.all(recommendationPromises);
      return recommendationArrays.flat();
    },
    enabled: websites.length > 0,
  });

  // Mock issues data for now
  const mockIssues = [
    {
      id: 1,
      type: 'Schema Missing',
      website: websites[0]?.url || 'N/A',
      severity: 'high',
      description: 'FAQ schema not implemented'
    },
    {
      id: 2,
      type: 'Author Information',
      website: websites[1]?.url || 'N/A',
      severity: 'medium',
      description: 'Author bio missing E-A-T signals'
    }
  ];

  // Helper function to handle both snake_case and camelCase property naming
  const getNormalizedMetric = (website: any, snakeCase: string, camelCase: string) => {
    if (!website || !website.metrics) return null;
    
    const metrics = website.metrics;
    return metrics[snakeCase] !== undefined ? metrics[snakeCase] : metrics[camelCase];
  };

  // Helper function for Website properties
  const getNormalizedWebsiteProperty = (website: any, snakeCase: string, camelCase: string) => {
    if (!website) return null;
    return website[snakeCase] !== undefined ? website[snakeCase] : website[camelCase];
  };

  const paginatedWebsites = websites.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  return (
    <div className={className}>
      <div className="border-b border-gray-200">
        <div className="flex overflow-x-auto hide-scrollbar">
          <button 
            className={`px-6 py-3 border-b-2 font-medium transition-colors ${
              activeTab === 'websites' 
                ? 'border-primary-500 text-primary-500' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('websites')}
          >
            Websites
          </button>
          <button 
            className={`px-6 py-3 border-b-2 font-medium transition-colors ${
              activeTab === 'recommendations' 
                ? 'border-primary-500 text-primary-500' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('recommendations')}
          >
            Recommendations
          </button>
          <button 
            className={`px-6 py-3 border-b-2 font-medium transition-colors ${
              activeTab === 'issues' 
                ? 'border-primary-500 text-primary-500' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('issues')}
          >
            Issues
          </button>
          <button 
            className={`px-6 py-3 border-b-2 font-medium transition-colors ${
              activeTab === 'schema' 
                ? 'border-primary-500 text-primary-500' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('schema')}
          >
            Schema Analysis
          </button>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'websites' && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Website
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  AI Visibility
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Schema Coverage
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  E-E-A-T Score
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Crawled
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedWebsites.map((website) => (
                <tr key={website.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8 bg-gray-100 rounded-md flex items-center justify-center text-gray-500">
                        <RiGlobalLine />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {truncateUrl(website.url)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {getNormalizedWebsiteProperty(website, "page_count", "pageCount") || 0} pages indexed
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900 mr-2">
                        {(() => {
                          const value = getNormalizedMetric(website, "ai_visibility_score", "aiVisibilityScore");
                          return value !== null && value !== undefined ? value.toFixed(0) : "-";
                        })()}
                      </span>
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="bg-primary-500 h-full rounded-full"
                          style={{
                            width: `${getNormalizedMetric(website, "ai_visibility_score", "aiVisibilityScore") || 0}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900 mr-2">
                        {(() => {
                          const value = getNormalizedMetric(website, "semantic_coverage", "semanticCoverage");
                          return value !== null && value !== undefined ? value.toFixed(0) + '%' : "-";
                        })()}
                      </span>
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="bg-secondary-500 h-full rounded-full"
                          style={{
                            width: `${getNormalizedMetric(website, "semantic_coverage", "semanticCoverage") || 0}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900 mr-2">
                        {(() => {
                          const value = getNormalizedMetric(website, "eeat_score", "eeatScore");
                          return value !== null && value !== undefined ? value.toFixed(0) : "-";
                        })()}
                      </span>
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="bg-info-500 h-full rounded-full"
                          style={{
                            width: `${getNormalizedMetric(website, "eeat_score", "eeatScore") || 0}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {website.updatedAt ? formatTimeAgo(website.updatedAt) : "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <Link href={`/websites/${website.id}`} className="text-primary-500 hover:text-primary-600">
                        <RiSearchLine />
                      </Link>
                      <button type="button" className="text-gray-500 hover:text-gray-600">
                        <RiRefreshLine />
                      </button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button type="button" className="text-gray-500 hover:text-gray-600">
                            <RiMore2Line />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem asChild>
                            <Link href={`/websites/${website.id}`} className="w-full">
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/schema-analysis?websiteId=${website.id}`} className="w-full">
                              Run Schema Analysis
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/simulator?websiteId=${website.id}`} className="w-full">
                              Run AI Simulation
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'recommendations' && (
        <div className="p-6">
          <div className="space-y-4">
            {allRecommendations.length > 0 ? (
              allRecommendations.map((rec: any) => (
                <div key={rec.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{rec.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                      <div className="flex items-center gap-3 mt-3">
                        <span className={`px-2 py-1 text-xs rounded ${
                          rec.priority === 'high' ? 'bg-red-100 text-red-700' :
                          rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {rec.priority} priority
                        </span>
                        <span className="text-xs text-gray-500">
                          {websites.find(w => w.id === rec.website_id)?.url || 'Website'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <RiCheckLine className="text-green-500" />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No recommendations available</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'issues' && (
        <div className="p-6">
          <div className="space-y-4">
            {mockIssues.map((issue) => (
              <div key={issue.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{issue.type}</h4>
                    <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className={`px-2 py-1 text-xs rounded ${
                        issue.severity === 'high' ? 'bg-red-100 text-red-700' :
                        issue.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {issue.severity} severity
                      </span>
                      <span className="text-xs text-gray-500">
                        {truncateUrl(issue.website)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <RiAlertLine className="text-red-500" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'schema' && (
        <div className="p-6">
          <div className="text-center py-8">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Schema Analysis</h3>
            <p className="text-gray-600 mb-4">
              Analyze your website's structured data for AI optimization
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {websites.map((website) => (
                <div key={website.id} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900">{truncateUrl(website.url)}</h4>
                  <p className="text-sm text-gray-600 mt-1">Run comprehensive schema analysis</p>
                  <Link 
                    href={`/schema-analysis?websiteId=${website.id}`}
                    className="mt-3 inline-flex items-center px-3 py-1 text-sm bg-primary-500 text-white rounded hover:bg-primary-600"
                  >
                    Analyze Schema
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="px-6 py-3 flex items-center justify-between border-t border-gray-200 bg-gray-50">
        <div className="text-sm text-gray-500">
          Showing {paginatedWebsites.length} of {websites.length} websites
        </div>
        <div className="flex gap-2">
          <button
            className="px-3 py-1 border border-gray-300 rounded bg-white text-gray-500 hover:bg-gray-50 text-sm disabled:opacity-50"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }).map((_, index) => (
            <button
              key={index}
              className={`px-3 py-1 border border-gray-300 rounded bg-white hover:bg-gray-50 text-sm ${
                page === index + 1
                  ? "text-gray-900 font-medium"
                  : "text-gray-500"
              }`}
              onClick={() => setPage(index + 1)}
            >
              {index + 1}
            </button>
          ))}
          <button
            className="px-3 py-1 border border-gray-300 rounded bg-white text-gray-500 hover:bg-gray-50 text-sm disabled:opacity-50"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
