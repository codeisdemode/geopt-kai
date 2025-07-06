import { useState } from 'react';
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';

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
        "relative bg-white shadow-md transition-all duration-300 ease-in-out flex-shrink-0",
        isCollapsed ? "w-16" : "w-64",
        className
      )}
    >
      {/* Always visible toggle button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute right-2 top-2 z-50 p-2 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600 transition-colors"
        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </button>

      {/* Sidebar Content - Full Width */}
      {!isCollapsed && (
        <div className="h-full overflow-hidden">
          {children}
        </div>
      )}

      {/* Collapsed State */}
      {isCollapsed && (
        <div className="flex flex-col items-center p-2 pt-16 space-y-4">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Menu className="h-4 w-4 text-blue-600" />
          </div>
          <div className="flex flex-col space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-6 h-1 bg-gray-300 rounded" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}