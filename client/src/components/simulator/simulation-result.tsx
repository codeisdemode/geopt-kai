import { Simulation } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { RiRobotLine, RiMessage2Line, RiSearchLine, RiCheckboxCircleLine, RiErrorWarningLine, RiInformationLine } from "react-icons/ri";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface SimulationResultProps {
  simulation: Simulation;
  showFull?: boolean;
}

export function SimulationResult({ simulation, showFull = false }: SimulationResultProps) {
  // Get icon based on platform
  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "google sge":
        return <RiSearchLine className="text-xs" />;
      case "bing chat":
        return <RiMessage2Line className="text-xs" />;
      case "perplexity":
        return <RiSearchLine className="text-xs" />;
      default:
        return <RiRobotLine className="text-xs" />;
    }
  };

  // Get background color for platform
  const getPlatformBgColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "google sge":
        return "bg-primary-500";
      case "bing chat":
        return "bg-secondary-500";
      case "perplexity":
        return "bg-accent-500";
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
    <div className="border border-gray-200 rounded-md overflow-hidden">
      <div className="p-4 bg-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className={`w-6 h-6 ${getPlatformBgColor(simulation.platform)} rounded-full flex items-center justify-center text-white text-xs`}>
              {getPlatformIcon(simulation.platform)}
            </div>
            <span className="text-sm font-medium text-gray-700">
              {simulation.platform} Simulation
            </span>
          </div>
          <Badge variant={simulation.included ? "success" : "destructive"}>
            {simulation.included ? "Included" : "Not Included"}
          </Badge>
        </div>
        
        <div className="text-sm font-medium text-gray-900 mb-3">"{simulation.query}"</div>
        
        <div className={`flex items-center gap-2 p-2 ${statusInfo.bgClass} rounded-md text-xs mb-3`}>
          {statusInfo.icon}
          <span className="text-gray-700">{statusInfo.text}</span>
        </div>
        
        <div className="mt-2 prose max-w-none text-sm text-gray-700">
          <h4 className="text-sm font-medium mb-2">Simulation Result:</h4>
          <p className="whitespace-pre-line">{simulation.result}</p>
        </div>
        
        <div className="mt-4 text-xs text-gray-500 flex justify-between items-center">
          <span>Simulation date: {formatDate(simulation.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}
