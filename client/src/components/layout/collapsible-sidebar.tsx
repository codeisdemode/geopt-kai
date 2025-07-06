import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CollapsibleSidebarProps {
  children: React.ReactNode;
  className?: string;
  defaultCollapsed?: boolean;
}

export function CollapsibleSidebar({ 
  children, 
  className,
  defaultCollapsed = false 
}: CollapsibleSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  return (
    <div 
      className={cn(
        "relative bg-white shadow-md transition-all duration-300 ease-in-out",
        isCollapsed ? "w-16" : "w-64",
        className
      )}
    >
      {/* Collapse/Expand Button */}
      <Button
        variant="ghost"
        size="sm"
        className="absolute right-2 top-4 z-20 h-8 w-8 rounded-full border border-gray-300 bg-white shadow-md hover:bg-gray-50 hover:shadow-lg"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {isCollapsed ? (
          <ChevronRight className="h-4 w-4 text-gray-600" />
        ) : (
          <ChevronLeft className="h-4 w-4 text-gray-600" />
        )}
      </Button>

      {/* Sidebar Content */}
      <div className={cn(
        "h-full transition-all duration-300 ease-in-out",
        isCollapsed && "opacity-0 pointer-events-none"
      )}>
        {children}
      </div>

      {/* Collapsed State Content */}
      {isCollapsed && (
        <div className="flex flex-col items-center p-4 space-y-4 mt-16">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <div className="w-5 h-5 bg-blue-600 rounded" />
          </div>
          <div className="flex flex-col space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-8 h-2 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}