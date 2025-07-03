import { Simulation } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { RiRobotLine, RiMessage2Line, RiSearchLine, RiCheckboxCircleLine, RiErrorWarningLine, RiInformationLine, RiLightbulbLine } from "react-icons/ri";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

interface AIAnalysis {
  included: boolean;
  confidence: number;
  reasoning: string;
  suggestedResponse: string;
  improvements: string[];
  citations: string[];
  model: string;
}

interface SimulationResultProps {
  simulation: Simulation & { aiAnalysis?: AIAnalysis };
  showFull?: boolean;
}

export function SimulationResult({ simulation, showFull = false }: SimulationResultProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Parse AI analysis from result field if it's JSON
  let aiAnalysis: AIAnalysis | null = null;
  try {
    if (simulation.aiAnalysis) {
      aiAnalysis = simulation.aiAnalysis;
    } else if (typeof simulation.result === 'string' && simulation.result.startsWith('{')) {
      aiAnalysis = JSON.parse(simulation.result);
    }
  } catch (error) {
    // Fall back to displaying raw result if parsing fails
  }
  // Get icon based on platform
  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "google sge":
        return <RiSearchLine className="text-xs" />;
      case "bing chat":
        return <RiMessage2Line className="text-xs" />;
      case "perplexity":
        return <RiSearchLine className="text-xs" />;
      case "openai o3 advanced":
      case "o3":
        return <RiLightbulbLine className="text-xs" />;
      default:
        return <RiRobotLine className="text-xs" />;
    }
  };

  // Get background color for platform
  const getPlatformBgColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "google sge":
        return "bg-blue-500";
      case "bing chat":
        return "bg-green-500";
      case "perplexity":
        return "bg-purple-500";
      case "openai o3 advanced":
      case "o3":
        return "bg-orange-500";
      default:
        return "bg-gray-500";
    }
  };

  // Get simulation result status
  const getResultStatus = (included: boolean) => {
    if (included === true) {
      return {
        icon: <RiCheckboxCircleLine className="text-success-500" />,
        text: "Your content was included in the AI response",
        bgClass: "bg-success-50",
        textClass: "text-success-500"
      };
    } else {
      return {
        icon: <RiErrorWarningLine className="text-error-500" />,
        text: "Your content was not included in the AI response",
        bgClass: "bg-error-50",
        textClass: "text-error-500"
      };
    }
  };

  const statusInfo = getResultStatus(simulation.included);

  return (
    <Card className="w-full">
      <CardContent className="p-0">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 ${getPlatformBgColor(simulation.platform)} rounded-full flex items-center justify-center text-white`}>
                {getPlatformIcon(simulation.platform)}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">{simulation.platform}</h3>
                <p className="text-xs text-gray-500">{aiAnalysis?.model || 'Standard Analysis'}</p>
              </div>
            </div>
            <Badge variant={simulation.included ? "default" : "destructive"}>
              {simulation.included ? "Included" : "Not Included"}
            </Badge>
          </div>
          
          <div className="text-sm font-medium text-gray-900 mb-3">
            <span className="text-gray-500">Query:</span> "{simulation.query}"
          </div>
          
          {aiAnalysis && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-600">Confidence Score:</span>
                <div className="flex-1 max-w-32">
                  <Progress value={aiAnalysis.confidence * 100} className="h-2" />
                </div>
                <span className="text-xs font-medium text-gray-900">
                  {Math.round(aiAnalysis.confidence * 100)}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Analysis Results */}
        <div className="p-4 space-y-4">
          {aiAnalysis ? (
            <>
              {/* Status */}
              <div className={`flex items-start gap-3 p-3 ${statusInfo.bgClass} rounded-lg`}>
                <div className="pt-0.5">{statusInfo.icon}</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 mb-1">{statusInfo.text}</p>
                  <p className="text-xs text-gray-600">{aiAnalysis.reasoning}</p>
                </div>
              </div>

              {/* AI Response Preview */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-1">
                  <RiMessage2Line className="h-4 w-4" />
                  Suggested AI Response
                </h4>
                <div className="bg-gray-50 p-3 rounded-lg border-l-4 border-blue-500">
                  <p className="text-sm text-gray-700 italic">"{aiAnalysis.suggestedResponse}"</p>
                </div>
              </div>

              {/* Citations */}
              {aiAnalysis.citations && aiAnalysis.citations.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-1">
                    <RiSearchLine className="h-4 w-4" />
                    Potential Citations
                  </h4>
                  <div className="space-y-1">
                    {aiAnalysis.citations.map((citation, index) => (
                      <div key={index} className="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded">
                        [{index + 1}] {citation}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Improvements */}
              {aiAnalysis.improvements && aiAnalysis.improvements.length > 0 && (
                <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
                  <CollapsibleTrigger asChild>
                    <Button variant="outline" size="sm" className="w-full justify-between">
                      <span className="flex items-center gap-1">
                        <RiLightbulbLine className="h-4 w-4" />
                        Optimization Recommendations ({aiAnalysis.improvements.length})
                      </span>
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-3">
                    <div className="space-y-2">
                      {aiAnalysis.improvements.map((improvement, index) => (
                        <div key={index} className="flex items-start gap-2 p-2 bg-blue-50 rounded-lg">
                          <span className="text-xs font-medium text-blue-600 bg-blue-100 rounded-full w-5 h-5 flex items-center justify-center mt-0.5">
                            {index + 1}
                          </span>
                          <p className="text-xs text-blue-800">{improvement}</p>
                        </div>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              )}
            </>
          ) : (
            /* Fallback for old format */
            <div className="space-y-3">
              <div className={`flex items-center gap-2 p-3 ${statusInfo.bgClass} rounded-lg`}>
                {statusInfo.icon}
                <span className="text-sm text-gray-700">{statusInfo.text}</span>
              </div>
              <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                {simulation.result}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="text-xs text-gray-500 pt-2 border-t border-gray-100">
            <span>Analyzed on {formatDate(simulation.createdAt)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
