import React from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle, Calculator } from 'lucide-react';

interface FormulaTooltipProps {
  formula: string;
  explanation: string;
  variables?: { symbol: string; meaning: string }[];
  children?: React.ReactNode;
  className?: string;
}

export function FormulaTooltip({ 
  formula, 
  explanation, 
  variables = [], 
  children,
  className = ""
}: FormulaTooltipProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {children || (
            <button className={`inline-flex items-center text-blue-600 hover:text-blue-800 ${className}`}>
              <HelpCircle className="h-4 w-4" />
            </button>
          )}
        </TooltipTrigger>
        <TooltipContent className="max-w-sm p-4 bg-white border shadow-lg">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <Calculator className="h-4 w-4" />
              Mathematical Formula
            </div>
            
            <div className="bg-gray-50 p-2 rounded font-mono text-sm border">
              {formula}
            </div>
            
            <p className="text-sm text-gray-700">{explanation}</p>
            
            {variables.length > 0 && (
              <div className="space-y-1">
                <div className="text-xs font-medium text-gray-900">Variables:</div>
                {variables.map((variable, index) => (
                  <div key={index} className="text-xs text-gray-600">
                    <span className="font-mono bg-gray-100 px-1 rounded">{variable.symbol}</span>
                    {' = '}
                    {variable.meaning}
                  </div>
                ))}
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}