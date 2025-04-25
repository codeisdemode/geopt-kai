import { useState } from "react";
import { MobileSidebar } from "@/components/ui/mobile-sidebar";
import { Link } from "wouter";
import { RiNotification3Line, RiQuestionLine, RiSearchLine } from "react-icons/ri";

interface HeaderProps {
  className?: string;
}

export function Header({ className }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className={`bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between ${className}`}>
      <div className="flex items-center md:hidden gap-3">
        <MobileSidebar />
        <Link href="/">
          <div className="font-semibold text-xl text-gray-900 cursor-pointer">Geopt</div>
        </Link>
      </div>
      
      <div className="md:flex items-center gap-4 hidden">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <RiSearchLine className="text-gray-400" />
          </span>
          <input 
            type="text" 
            placeholder="Search..." 
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500 w-64" 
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
        
        <div className="md:hidden">
          <img src="https://i.pravatar.cc/32?img=68" className="w-8 h-8 rounded-full" alt="User" />
        </div>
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
