import { useState } from "react";
import { MobileSidebar } from "@/components/ui/mobile-sidebar";
import { Link, useLocation } from "wouter";
import { RiNotification3Line, RiQuestionLine, RiSearchLine, RiUser3Line, RiLogoutBoxRLine, 
         RiSettings4Line, RiVipCrownLine } from "react-icons/ri";
import { useAuth } from "@/hooks/use-auth";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { GeoptLogo } from "@/components/ui/geopt-logo";

interface HeaderProps {
  className?: string;
}

export function Header({ className }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const { user, logoutMutation } = useAuth();
  const [, navigate] = useLocation();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const getInitials = (name: string) => {
    return name.split(' ')
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase();
  };

  const goToSubscription = () => {
    navigate("/subscription");
  };

  return (
    <header className={`bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between ${className}`}>
      <div className="flex items-center gap-3">
        <div className="md:hidden">
          <MobileSidebar />
        </div>
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer">
            <GeoptLogo className="w-52" />
          </div>
        </Link>
      </div>
      
      <div className="flex-1 flex justify-end pr-6 md:w-64 md:ml-6">
        <div className="relative w-full max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <RiSearchLine className="text-gray-400" />
          </span>
          <input 
            type="text" 
            placeholder="Search..." 
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500 w-full" 
          />
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <button 
          type="button" 
          className="md:hidden text-gray-600 hover:text-gray-900"
          onClick={() => setSearchOpen(!searchOpen)}
        >
          <RiSearchLine className="text-xl" />
        </button>
        
        <button type="button" className="relative text-gray-600 hover:text-gray-900">
          <RiNotification3Line className="text-xl" />
          <span className="absolute top-0 right-0 bg-error-500 w-2 h-2 rounded-full"></span>
        </button>
        
        <button type="button" className="text-gray-600 hover:text-gray-900">
          <RiQuestionLine className="text-xl" />
        </button>
        
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 rounded-full p-0">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.avatar || undefined} alt={user.name} />
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span>{user.name}</span>
                  <span className="text-xs font-normal text-gray-500">{user.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate("/profile")}>
                <RiUser3Line className="mr-2" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/settings")}>
                <RiSettings4Line className="mr-2" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={goToSubscription}>
                <RiVipCrownLine className="mr-2" />
                <span>Subscription</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <RiLogoutBoxRLine className="mr-2" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button variant="default" size="sm" onClick={() => navigate("/auth")}>
            Sign In
          </Button>
        )}
      </div>
      
      {searchOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white p-4 border-b border-gray-200 md:hidden">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <RiSearchLine className="text-gray-400" />
            </span>
            <input 
              type="text" 
              placeholder="Search..." 
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500 w-full" 
              autoFocus
              onBlur={() => setSearchOpen(false)}
            />
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
