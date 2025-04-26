import React, { useState, useRef, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X, Clock, ArrowUp } from "lucide-react";
import { useSearchHistory } from '@/hooks/use-search-history';

interface PersistentSearchProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  category?: string;
  initialValue?: string;
  className?: string;
}

export function PersistentSearch({
  placeholder = "Search...",
  onSearch,
  category,
  initialValue = "",
  className = "",
}: PersistentSearchProps) {
  const [inputValue, setInputValue] = useState(initialValue);
  const [showHistory, setShowHistory] = useState(false);
  const { 
    addToHistory, 
    getRecentQueries, 
    removeFromHistory 
  } = useSearchHistory(10);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const recentSearches = getRecentQueries(5, category);
  
  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowHistory(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSearch(inputValue);
      addToHistory(inputValue, category);
      setShowHistory(false);
    }
  };
  
  const handleSelectHistory = (query: string) => {
    setInputValue(query);
    onSearch(query);
    setShowHistory(false);
    addToHistory(query, category); // Move to top by adding again
  };
  
  return (
    <div className={`relative ${className}`} ref={searchRef}>
      <form onSubmit={handleSubmit} className="relative">
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => recentSearches.length > 0 && setShowHistory(true)}
          className="pr-20"
        />
        
        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center">
          {inputValue && (
            <Button 
              size="icon" 
              variant="ghost" 
              type="button"
              onClick={() => setInputValue('')}
              className="h-7 w-7 mr-1"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Clear</span>
            </Button>
          )}
          <Button 
            type="submit" 
            size="icon" 
            variant="ghost"
            className="h-7 w-7"
          >
            <Search className="h-4 w-4" />
            <span className="sr-only">Search</span>
          </Button>
        </div>
      </form>
      
      {/* Search history dropdown */}
      {showHistory && recentSearches.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border rounded-md shadow-lg z-10 overflow-hidden">
          <div className="p-2 border-b text-xs text-gray-500 dark:text-gray-400 flex justify-between items-center">
            <span className="flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              Recent Searches
            </span>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 px-2 text-xs"
              onClick={() => setShowHistory(false)}
            >
              <X className="h-3 w-3 mr-1" />
              Close
            </Button>
          </div>
          <ul className="max-h-60 overflow-auto">
            {recentSearches.map((query, index) => (
              <li 
                key={index} 
                className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex justify-between items-center"
                onClick={() => handleSelectHistory(query)}
              >
                <span className="truncate">{query}</span>
                <div className="flex items-center">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 w-6 opacity-50 hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromHistory(query);
                    }}
                  >
                    <X className="h-3 w-3" />
                    <span className="sr-only">Remove</span>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 w-6 opacity-50 hover:opacity-100 ml-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInputValue(query);
                      inputRef.current?.focus();
                    }}
                  >
                    <ArrowUp className="h-3 w-3" />
                    <span className="sr-only">Use</span>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}