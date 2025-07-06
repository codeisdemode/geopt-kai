import React from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Lightbulb, TrendingUp, Zap } from 'lucide-react';

interface ResearchInfoPanelProps {
  title: string;
  description: string;
  type?: 'research' | 'tip' | 'insight' | 'feature';
  className?: string;
}

export function ResearchInfoPanel({ 
  title, 
  description, 
  type = 'research',
  className = ""
}: ResearchInfoPanelProps) {
  const getIcon = () => {
    switch (type) {
      case 'research': return <BookOpen className="h-4 w-4" />;
      case 'tip': return <Lightbulb className="h-4 w-4" />;
      case 'insight': return <TrendingUp className="h-4 w-4" />;
      case 'feature': return <Zap className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  const getBadgeText = () => {
    switch (type) {
      case 'research': return 'Research-Backed';
      case 'tip': return 'Pro Tip';
      case 'insight': return 'AI Insight';
      case 'feature': return 'Platform Feature';
      default: return 'Research-Backed';
    }
  };

  const getBadgeVariant = () => {
    switch (type) {
      case 'research': return 'default';
      case 'tip': return 'secondary';
      case 'insight': return 'outline';
      case 'feature': return 'destructive';
      default: return 'default';
    }
  };

  return (
    <Alert className={`border-blue-200 bg-blue-50 ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <div className="mt-0.5">
            {getIcon()}
          </div>
          <div className="flex-1">
            <AlertDescription>
              <div className="flex items-center gap-2 mb-2">
                <strong className="text-blue-900">{title}</strong>
                <Badge variant={getBadgeVariant() as any} className="text-xs">
                  {getBadgeText()}
                </Badge>
              </div>
              <p className="text-blue-800">{description}</p>
            </AlertDescription>
          </div>
        </div>
      </div>
    </Alert>
  );
}