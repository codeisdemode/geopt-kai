import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  RiBarChartBoxLine, RiDashboardLine, RiGlobalLine, 
  RiRobotLine, RiFileList3Line, RiCodeBoxLine, 
  RiAwardLine, RiSpyLine, RiUserSettingsLine, 
  RiSettings3Line, RiMenuLine
} from "react-icons/ri";
import { useAuth } from "@/hooks/use-auth";

export function MobileSidebar() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const { user } = useAuth();
  
  const MenuItem = ({ href, icon: Icon, children, onClick }: { 
    href: string; 
    icon: React.ElementType; 
    children: React.ReactNode;
    onClick?: () => void;
  }) => {
    const isActive = href === "/" ? location === href : location.startsWith(href);
    
    return (
      <Link 
        href={href}
        onClick={onClick}
        className={`flex items-center px-3 py-2 rounded-md mb-1 ${
          isActive
            ? "text-primary-500 bg-primary-50 font-medium"
            : "text-gray-700 hover:bg-gray-50"
        }`}
      >
        <Icon className="mr-3 text-lg" />
        <span>{children}</span>
      </Link>
    );
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" className="text-gray-600 hover:text-gray-900 md:hidden">
          <RiMenuLine className="text-xl" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 w-64">
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-500 rounded flex items-center justify-center">
              <RiBarChartBoxLine className="text-white" />
            </div>
            <span className="font-semibold text-xl text-gray-900">Geopt</span>
          </div>
          
          <nav className="flex-1 p-4 space-y-1">
            <div className="text-xs uppercase text-gray-500 font-medium mb-2 pl-2">Main</div>
            <MenuItem href="/dashboard" icon={RiDashboardLine} onClick={() => setOpen(false)}>Dashboard</MenuItem>
            <MenuItem href="/websites" icon={RiGlobalLine} onClick={() => setOpen(false)}>Websites</MenuItem>
            <MenuItem href="/simulator" icon={RiRobotLine} onClick={() => setOpen(false)}>AI Simulator</MenuItem>
            <MenuItem href="/reports" icon={RiFileList3Line} onClick={() => setOpen(false)}>Reports</MenuItem>
            
            <div className="text-xs uppercase text-gray-500 font-medium mt-6 mb-2 pl-2">Analysis</div>
            <MenuItem href="/schema-analysis" icon={RiCodeBoxLine} onClick={() => setOpen(false)}>Schema Analysis</MenuItem>
            <MenuItem href="/eeat-analysis" icon={RiAwardLine} onClick={() => setOpen(false)}>E-E-A-T Analysis</MenuItem>
            <MenuItem href="/competitive-analysis" icon={RiSpyLine} onClick={() => setOpen(false)}>Competitive Analysis</MenuItem>
            
            <div className="text-xs uppercase text-gray-500 font-medium mt-6 mb-2 pl-2">Settings</div>
            <MenuItem href="/account" icon={RiUserSettingsLine} onClick={() => setOpen(false)}>Account</MenuItem>
            <MenuItem href="/preferences" icon={RiSettings3Line} onClick={() => setOpen(false)}>Preferences</MenuItem>
          </nav>
          
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="ml-2">
                <div className="text-sm font-medium text-gray-900">{user?.name || 'User'}</div>
                <div className="text-xs text-gray-500 truncate">{user?.email || ''}</div>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default MobileSidebar;
