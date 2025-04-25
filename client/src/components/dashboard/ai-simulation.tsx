import { useState } from "react";
import { Simulation } from "@/types";
import { RiRobotLine, RiMessage2Line, RiSearchLine, RiCheckboxCircleLine, RiErrorWarningLine, RiInformationLine } from "react-icons/ri";
import { formatDate } from "@/lib/utils";
import { Link } from "wouter";

interface AISimulationProps {
  simulations: Simulation[];
  className?: string;
}

export function AISimulation({ simulations, className }: AISimulationProps) {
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
        bgClass: "bg-success-50"
      };
    } else {
      return {
        icon: <RiErrorWarningLine className="text-error-500" />,
        text: "Your content was not included in the AI response",
        bgClass: "bg-error-50"
      };
    }
  };

  return (
    <div className={className}>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-medium text-gray-900">AI Simulation Results</h3>
          <div className="text-sm text-gray-500">Recent AI response previews</div>
        </div>
        <Link href="/simulator">
          <a className="text-sm text-primary-500 hover:text-primary-600 font-medium">
            Run New Simulation
          </a>
        </Link>
      </div>

      <div className="space-y-4">
        {simulations.length === 0 ? (
          <div className="p-4 border border-gray-200 rounded-md text-center">
            <p className="text-gray-500">No simulations have been run yet.</p>
          </div>
        ) : (
          simulations.slice(0, 3).map((simulation) => {
            const statusInfo = getResultStatus(simulation.included);
            
            return (
              <div key={simulation.id} className="p-4 border border-gray-200 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-6 h-6 ${getPlatformBgColor(simulation.platform)} rounded-full flex items-center justify-center text-white text-xs`}>
                    {getPlatformIcon(simulation.platform)}
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    {simulation.platform} Simulation
                  </span>
                </div>
                <div className="text-sm font-medium text-gray-900 mb-1">"{simulation.query}"</div>
                <div className="text-xs text-gray-500 mb-3">Simulated on {simulation.platform}</div>
                <div className={`flex items-center gap-2 p-2 ${statusInfo.bgClass} rounded-md text-xs`}>
                  {statusInfo.icon}
                  <span className="text-gray-700">{statusInfo.text}</span>
                </div>
                <div className="mt-3 text-xs text-gray-500 flex justify-between">
                  <span>Simulation date: {formatDate(simulation.createdAt)}</span>
                  <Link href={`/simulator/${simulation.id}`}>
                    <a className="text-primary-500 hover:text-primary-600">View Details</a>
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default AISimulation;
