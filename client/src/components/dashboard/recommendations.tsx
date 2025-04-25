import { Recommendation } from "@/types";
import { RiCodeBoxLine, RiUserLine, RiFileListLine, RiLinksLine } from "react-icons/ri";
import { getPriorityColor } from "@/lib/utils";
import { Link } from "wouter";

interface RecommendationsProps {
  recommendations: Recommendation[];
  className?: string;
}

export function Recommendations({ recommendations, className }: RecommendationsProps) {
  // Sort recommendations by priority
  const sortedRecommendations = [...recommendations].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return (
      priorityOrder[a.priority as keyof typeof priorityOrder] - 
      priorityOrder[b.priority as keyof typeof priorityOrder]
    );
  });

  // Get icon based on recommendation type
  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case "schema":
        return <RiCodeBoxLine className="text-xl" />;
      case "eeat":
        return <RiUserLine className="text-xl" />;
      case "content":
        return <RiFileListLine className="text-xl" />;
      case "links":
        return <RiLinksLine className="text-xl" />;
      default:
        return <RiCodeBoxLine className="text-xl" />;
    }
  };

  // Get background color based on priority
  const getBackgroundColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-info-50 border border-info-500 border-opacity-20";
      case "medium":
        return "bg-warning-50 border border-warning-500 border-opacity-20";
      case "low":
        return "bg-gray-50 border border-gray-200";
      default:
        return "bg-gray-50 border border-gray-200";
    }
  };

  // Get icon background color
  const getIconBgColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-info-500 bg-opacity-10 text-info-500";
      case "medium":
        return "bg-warning-500 bg-opacity-10 text-warning-500";
      case "low":
        return "bg-gray-200 text-gray-500";
      default:
        return "bg-gray-200 text-gray-500";
    }
  };

  return (
    <div className={className}>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-medium text-gray-900">Priority Recommendations</h3>
          <div className="text-sm text-gray-500">Highest impact improvements</div>
        </div>
        <Link href="/recommendations">
          <a className="text-sm text-primary-500 hover:text-primary-600 font-medium">
            View All
          </a>
        </Link>
      </div>

      <div className="space-y-4">
        {sortedRecommendations.length === 0 ? (
          <div className="p-4 border border-gray-200 rounded-md text-center">
            <p className="text-gray-500">No recommendations at this time.</p>
          </div>
        ) : (
          sortedRecommendations.slice(0, 4).map((recommendation) => (
            <div
              key={recommendation.id}
              className={`flex items-center gap-4 p-3 rounded-md ${getBackgroundColor(recommendation.priority)}`}
            >
              <div
                className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getIconBgColor(recommendation.priority)}`}
              >
                {getRecommendationIcon(recommendation.type)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900">{recommendation.title}</h4>
                <p className="text-xs text-gray-500 mt-0.5">{recommendation.description}</p>
              </div>
              <div className="flex-shrink-0">
                <div className={`text-xs inline-flex items-center px-2 py-1 rounded ${getPriorityColor(recommendation.priority)} font-medium`}>
                  {recommendation.priority.charAt(0).toUpperCase() + recommendation.priority.slice(1)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Recommendations;
