import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return 'N/A';
  
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch (error) {
    console.error("Error formatting date:", error);
    return 'Invalid date';
  }
}

export function formatTimeAgo(date: Date | string | null | undefined): string {
  if (!date) return 'N/A';
  
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  } catch (error) {
    console.error("Error formatting time ago:", error);
    return 'Invalid date';
  }
}

export function truncateUrl(url: string | null | undefined, maxLength = 30): string {
  if (!url) return 'N/A';
  
  try {
    let processedUrl = url.replace(/^https?:\/\//, "");
    if (processedUrl.length <= maxLength) return processedUrl;
    return processedUrl.substring(0, maxLength - 3) + "...";
  } catch (error) {
    console.error("Error truncating URL:", error);
    return 'Invalid URL';
  }
}

export function getScoreColor(score: number | null | undefined): string {
  if (score === null || score === undefined) return "text-gray-400";
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-amber-500";
  return "text-red-500";
}

export function getScoreBgColor(score: number | null | undefined): string {
  if (score === null || score === undefined) return "bg-gray-200";
  if (score >= 80) return "bg-green-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-red-500";
}

export function getPriorityColor(priority: string | null | undefined): string {
  if (!priority) return "text-gray-500 bg-gray-50";
  
  switch (priority.toLowerCase()) {
    case "high":
      return "text-red-500 bg-red-50";
    case "medium":
      return "text-amber-500 bg-amber-50";
    case "low":
      return "text-blue-500 bg-blue-50";
    default:
      return "text-gray-500 bg-gray-50";
  }
}

export function getWebsiteSchema(website: string | null | undefined): { iconName: string, schemaTypes: string[] } {
  if (!website) {
    return { iconName: "RiGlobalLine", schemaTypes: ["WebPage", "Organization"] };
  }
  
  // Default schema types
  const defaults = {
    blog: ["Article", "BlogPosting"],
    tech: ["Product", "Review", "Organization"],
    food: ["Recipe", "HowTo", "NutritionInformation"],
    travel: ["TouristAttraction", "TouristDestination", "Hotel"],
    news: ["NewsArticle", "Organization", "Person"],
    ecommerce: ["Product", "Offer", "Review"],
    medical: ["MedicalCondition", "MedicalWebPage", "Hospital"],
  };
  
  try {
    if (website.includes("techgadgets")) {
      return { iconName: "RiDeviceLine", schemaTypes: defaults.tech };
    }
    if (website.includes("recipe") || website.includes("food") || website.includes("healthy")) {
      return { iconName: "RiRestaurantLine", schemaTypes: defaults.food };
    }
    if (website.includes("travel") || website.includes("explorer")) {
      return { iconName: "RiFlightTakeoffLine", schemaTypes: defaults.travel };
    }
    if (website.includes("news") || website.includes("times") || website.includes("post")) {
      return { iconName: "RiNewspaperLine", schemaTypes: defaults.news };
    }
    
    // Default 
    return { iconName: "RiGlobalLine", schemaTypes: ["WebPage", "Organization"] };
  } catch (error) {
    console.error("Error in getWebsiteSchema:", error);
    return { iconName: "RiGlobalLine", schemaTypes: ["WebPage", "Organization"] };
  }
}
