import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  RiBarChartBoxLine, RiDashboardLine, RiGlobalLine, 
  RiRobotLine, RiFileList3Line, RiCodeBoxLine, 
  RiAwardLine, RiSpyLine, RiUserSettingsLine, 
  RiSettings3Line, RiLightbulbLine, RiMessage2Line,
  RiBrainLine, RiSearchLine
} from "react-icons/ri";
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from "@/hooks/use-auth";
import { GeoptLogo } from "@/components/ui/geopt-logo";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const MenuItem = ({ href, icon: Icon, children }: { href: string; icon: React.ElementType; children: React.ReactNode }) => {
    const isActive = href === "/" ? location === href : location.startsWith(href);
    
    return (
      <Link 
        href={href}
        className={cn(
          "flex items-center px-3 py-2 rounded-md mb-1 cursor-pointer transition-colors",
          isActive
            ? "text-primary-500 bg-primary-50 font-medium"
            : "text-gray-700 hover:bg-gray-50",
          isCollapsed && "justify-center"
        )}
        title={isCollapsed ? children as string : undefined}
      >
        <Icon className={cn("text-lg", isCollapsed ? "mr-0" : "mr-3")} />
        {!isCollapsed && <span>{children}</span>}
      </Link>
    );
  };

  return (
    <aside className={cn(
      "hidden md:flex flex-col bg-white border-r border-gray-200 transition-all duration-300 relative",
      isCollapsed ? "w-16" : "w-64",
      className
    )}>
      {/* Collapse Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-6 bg-white border border-gray-200 rounded-full w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors z-10"
        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>
      
      <div className={cn("p-4 border-b border-gray-100", isCollapsed && "px-2")}>
        {!isCollapsed ? (
          <div className="flex items-center justify-center text-lg font-semibold text-primary-500">
            Dashboard
          </div>
        ) : (
          <div className="flex items-center justify-center text-lg font-semibold text-primary-500">
            <RiDashboardLine className="w-6 h-6" />
          </div>
        )}
      </div>
      
      <nav className={cn("flex-1 space-y-1", isCollapsed ? "px-2 py-4" : "p-4")}>
        {!isCollapsed && <div className="text-xs uppercase text-gray-500 font-medium mb-2 pl-2">Main</div>}
        <MenuItem href="/dashboard" icon={RiDashboardLine}>Dashboard</MenuItem>
        <MenuItem href="/websites" icon={RiGlobalLine}>Websites</MenuItem>
        <MenuItem href="/recommendations" icon={RiLightbulbLine}>Recommendations</MenuItem>
        <MenuItem href="/simulator" icon={RiRobotLine}>AI Simulator</MenuItem>
        <MenuItem href="/reports" icon={RiFileList3Line}>Reports</MenuItem>
        
        {!isCollapsed && <div className="text-xs uppercase text-gray-500 font-medium mt-6 mb-2 pl-2">Analysis</div>}
        <MenuItem href="/geo-analysis" icon={RiBrainLine}>GEO Analysis</MenuItem>
        <MenuItem href="/ai-visibility-analysis" icon={RiSpyLine}>AI Visibility</MenuItem>
        <MenuItem href="/heatmap-analysis" icon={RiBarChartBoxLine}>Heatmap Analysis</MenuItem>
        <MenuItem href="/evaluation-dashboard" icon={RiBarChartBoxLine}>Evaluation</MenuItem>
        <MenuItem href="/geo-audit" icon={RiSearchLine}>GEO Audit</MenuItem>
        <MenuItem href="/schema-analysis" icon={RiCodeBoxLine}>Schema Analysis</MenuItem>
        <MenuItem href="/eeat-analysis" icon={RiAwardLine}>E-E-A-T Analysis</MenuItem>
        <MenuItem href="/competitive-analysis" icon={RiSpyLine}>Competitive Analysis</MenuItem>
        <MenuItem href="/prompt-monitoring" icon={RiMessage2Line}>Prompt Monitoring</MenuItem>
        
        {!isCollapsed && <div className="text-xs uppercase text-gray-500 font-medium mt-6 mb-2 pl-2">Settings</div>}
        <MenuItem href="/account" icon={RiUserSettingsLine}>Account</MenuItem>
        <MenuItem href="/preferences" icon={RiSettings3Line}>Preferences</MenuItem>
      </nav>
      
      <div className={cn("border-t border-gray-200", isCollapsed ? "p-2" : "p-4")}>
        {!isCollapsed ? (
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="ml-2">
              <div className="text-sm font-medium text-gray-900">{user?.name || 'User'}</div>
              <div className="text-xs text-gray-500 truncate">{user?.email || ''}</div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
