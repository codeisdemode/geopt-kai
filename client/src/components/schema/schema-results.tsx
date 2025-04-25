import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { RiCheckLine, RiCloseLine, RiAlertLine, RiInformationLine } from "react-icons/ri";

interface SchemaResultsProps {
  results: {
    page: {
      id: number;
      websiteId: number;
      url: string;
      title: string;
      hasSchema: boolean;
      schemaTypes: string[];
    };
    schemaAnalysis: {
      hasSchema: boolean;
      schemaTypes: string[];
      completeness: number;
    };
  };
}

export function SchemaResults({ results }: SchemaResultsProps) {
  const { page, schemaAnalysis } = results;
  
  // Calculate scores
  const completenessScore = schemaAnalysis.completeness;
  const typeScore = schemaAnalysis.schemaTypes.length > 0 ? 100 : 0;
  const overallScore = schemaAnalysis.hasSchema ? 
    Math.round((completenessScore + typeScore) / 2) : 0;
  
  // Determine status
  const getScoreStatus = (score: number) => {
    if (score >= 80) return { label: "Good", color: "bg-green-500" };
    if (score >= 60) return { label: "Needs Improvement", color: "bg-yellow-500" };
    return { label: "Poor", color: "bg-red-500" };
  };
  
  const completenessStatus = getScoreStatus(completenessScore);
  const overallStatus = getScoreStatus(overallScore);
  
  // Recommendations based on analysis
  const getRecommendations = () => {
    const recommendations = [];
    
    if (!schemaAnalysis.hasSchema) {
      recommendations.push("Add structured data markup to your page using JSON-LD format");
    }
    
    if (schemaAnalysis.schemaTypes.length === 0 && schemaAnalysis.hasSchema) {
      recommendations.push("Ensure your schema markup includes valid @type declarations");
    }
    
    if (completenessScore < 80 && schemaAnalysis.hasSchema) {
      recommendations.push("Enhance your existing schema with more properties for better AI understanding");
    }
    
    if (!schemaAnalysis.schemaTypes.includes("Organization") && !schemaAnalysis.schemaTypes.includes("Person")) {
      recommendations.push("Add Organization or Person schema to establish E-E-A-T signals");
    }
    
    if (page.title.includes("Article") && !schemaAnalysis.schemaTypes.includes("Article")) {
      recommendations.push("Add Article schema markup for better visibility in AI content searches");
    }
    
    if (recommendations.length === 0) {
      recommendations.push("Your schema implementation is solid! Continue monitoring for any new schema types relevant to your content.");
    }
    
    return recommendations;
  };
  
  const recommendations = getRecommendations();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border rounded-lg p-4">
          <div className="text-sm text-gray-500 mb-1">Schema Present</div>
          <div className="flex items-center">
            {schemaAnalysis.hasSchema ? (
              <>
                <RiCheckLine className="text-green-500 mr-2 text-xl" />
                <span className="font-medium">Yes</span>
              </>
            ) : (
              <>
                <RiCloseLine className="text-red-500 mr-2 text-xl" />
                <span className="font-medium">No</span>
              </>
            )}
          </div>
        </div>
        
        <div className="border rounded-lg p-4">
          <div className="text-sm text-gray-500 mb-1">Schema Types</div>
          <div className="font-medium">
            {schemaAnalysis.schemaTypes.length > 0 ? (
              <span>{schemaAnalysis.schemaTypes.length} types detected</span>
            ) : (
              <span className="text-red-500">No types found</span>
            )}
          </div>
        </div>
        
        <div className="border rounded-lg p-4">
          <div className="text-sm text-gray-500 mb-1">Overall Score</div>
          <div className="font-medium">{overallScore}/100</div>
          <div className="mt-2">
            <Progress value={overallScore} className="h-2" />
          </div>
          <div className="mt-1 text-xs">
            <Badge variant={overallScore >= 80 ? "success" : overallScore >= 60 ? "warning" : "destructive"}>
              {overallStatus.label}
            </Badge>
          </div>
        </div>
      </div>
      
      {schemaAnalysis.schemaTypes.length > 0 && (
        <div>
          <h3 className="text-lg font-medium mb-3">Detected Schema Types</h3>
          <div className="flex flex-wrap gap-2">
            {schemaAnalysis.schemaTypes.map((type, index) => (
              <Badge key={index} variant="outline" className="px-3 py-1">
                {type}
              </Badge>
            ))}
          </div>
        </div>
      )}
      
      <div>
        <h3 className="text-lg font-medium mb-3">Schema Completeness</h3>
        <div className="mb-2">
          <div className="flex justify-between mb-1">
            <span className="text-sm">Completeness score</span>
            <span className="text-sm font-medium">{completenessScore}%</span>
          </div>
          <Progress value={completenessScore} className="h-2" />
        </div>
        <div className="text-sm text-gray-500 mt-2">
          {completenessStatus.label} - {
            completenessScore >= 80 
              ? "Your schema has good property coverage"
              : completenessScore >= 60
                ? "Your schema could benefit from more properties"
                : "Your schema is missing important properties"
          }
        </div>
      </div>
      
      <div>
        <h3 className="text-lg font-medium mb-3">Recommendations</h3>
        <div className="space-y-3">
          {recommendations.map((recommendation, index) => (
            <Alert key={index} className="bg-blue-50 border-blue-200">
              <RiInformationLine className="h-4 w-4 text-blue-500" />
              <AlertDescription>{recommendation}</AlertDescription>
            </Alert>
          ))}
        </div>
      </div>
    </div>
  );
}
