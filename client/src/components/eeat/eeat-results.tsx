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
import { 
  RiUserStarLine, 
  RiGraduationCapLine, 
  RiAwardLine, 
  RiShieldCheckLine,
  RiAlertLine,
  RiInformationLine,
  RiCheckLine,
  RiCloseLine
} from "react-icons/ri";

interface EeatResultsProps {
  results: {
    page: {
      id: number;
      websiteId: number;
      url: string;
      title: string;
      content: string;
      eeatScore: number;
    };
    eeatAnalysis: {
      experience: number;
      expertise: number;
      authoritativeness: number;
      trustworthiness: number;
      overallScore: number;
      authorIdentified: boolean;
      citationsPresent: boolean;
      credentialsDisplayed: boolean;
      factualAccuracy: string;
      recommendations: string[];
    };
  };
}

export function EeatResults({ results }: EeatResultsProps) {
  const { page, eeatAnalysis } = results;
  
  // Helper to get color based on score
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-amber-500";
    return "text-red-500";
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-amber-500";
    return "bg-red-500";
  };
  
  // Create EEAT component data for display
  const eeatComponents = [
    {
      name: "Experience",
      score: eeatAnalysis.experience,
      icon: <RiUserStarLine className="text-primary-500" />,
      color: "bg-primary-500",
      description: "First-hand knowledge of the topic"
    },
    {
      name: "Expertise",
      score: eeatAnalysis.expertise,
      icon: <RiGraduationCapLine className="text-secondary-500" />,
      color: "bg-secondary-500",
      description: "Demonstrated knowledge in the field"
    },
    {
      name: "Authoritativeness",
      score: eeatAnalysis.authoritativeness,
      icon: <RiAwardLine className="text-info-500" />,
      color: "bg-info-500",
      description: "Recognition as an authority"
    },
    {
      name: "Trustworthiness",
      score: eeatAnalysis.trustworthiness,
      icon: <RiShieldCheckLine className="text-warning-500" />,
      color: "bg-warning-500",
      description: "Accuracy and transparency"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded-lg p-4">
          <div className="text-sm text-gray-500 mb-1">Overall E-E-A-T Score</div>
          <div className={`text-3xl font-semibold mb-2 ${getScoreColor(eeatAnalysis.overallScore)}`}>
            {eeatAnalysis.overallScore}
          </div>
          <Progress 
            value={eeatAnalysis.overallScore} 
            className="h-2"
            indicatorClassName={getProgressColor(eeatAnalysis.overallScore)}
          />
          <div className="mt-2 text-sm text-gray-600">
            {eeatAnalysis.overallScore >= 80 
              ? "Excellent E-E-A-T signals"
              : eeatAnalysis.overallScore >= 60
                ? "Moderate E-E-A-T signals"
                : "Weak E-E-A-T signals"}
          </div>
        </div>
        
        <div className="border rounded-lg p-4">
          <div className="text-sm text-gray-500 mb-2">Key E-E-A-T Indicators</div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="mr-2">
                  {eeatAnalysis.authorIdentified ? (
                    <RiCheckLine className="text-green-500" />
                  ) : (
                    <RiCloseLine className="text-red-500" />
                  )}
                </div>
                <span className="text-sm">Author identified</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="mr-2">
                  {eeatAnalysis.citationsPresent ? (
                    <RiCheckLine className="text-green-500" />
                  ) : (
                    <RiCloseLine className="text-red-500" />
                  )}
                </div>
                <span className="text-sm">Citations present</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="mr-2">
                  {eeatAnalysis.credentialsDisplayed ? (
                    <RiCheckLine className="text-green-500" />
                  ) : (
                    <RiCloseLine className="text-red-500" />
                  )}
                </div>
                <span className="text-sm">Credentials displayed</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="mr-2">
                  {eeatAnalysis.factualAccuracy === "high" ? (
                    <RiCheckLine className="text-green-500" />
                  ) : eeatAnalysis.factualAccuracy === "medium" ? (
                    <RiInformationLine className="text-amber-500" />
                  ) : (
                    <RiCloseLine className="text-red-500" />
                  )}
                </div>
                <span className="text-sm">Factual accuracy</span>
              </div>
              <Badge variant={
                eeatAnalysis.factualAccuracy === "high" 
                  ? "success" 
                  : eeatAnalysis.factualAccuracy === "medium"
                    ? "warning"
                    : "destructive"
              }>
                {eeatAnalysis.factualAccuracy === "high" 
                  ? "High" 
                  : eeatAnalysis.factualAccuracy === "medium"
                    ? "Medium"
                    : "Low"}
              </Badge>
            </div>
          </div>
        </div>
      </div>
      
      <div>
        <h3 className="text-lg font-medium mb-3">E-E-A-T Component Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {eeatComponents.map((component, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-center mb-2">
                {component.icon}
                <div className="ml-2 font-medium">{component.name}</div>
              </div>
              <div className={`text-2xl font-semibold mb-1 ${getScoreColor(component.score)}`}>
                {component.score}
              </div>
              <Progress value={component.score} className="h-2" indicatorClassName={component.color} />
              <div className="mt-2 text-xs text-gray-500">{component.description}</div>
            </div>
          ))}
        </div>
      </div>
      
      <div>
        <h3 className="text-lg font-medium mb-3">Recommendations</h3>
        <div className="space-y-3">
          {eeatAnalysis.recommendations.map((recommendation, index) => (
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
