import { useState, useCallback, useEffect } from 'react';
import { useLocalStorage } from './use-local-storage';

interface SearchHistoryItem {
  query: string;
  timestamp: number;
  category?: string;
}

export function useSearchHistory(maxHistorySize: number = 20) {
  const [searchHistory, setSearchHistory] = useLocalStorage<SearchHistoryItem[]>(
    'geopt-search-history',
    []
  );

  // Add a new search query to history
  const addToHistory = useCallback(
    (query: string, category?: string) => {
      if (!query.trim()) return;
      
      setSearchHistory((prevHistory) => {
        // Remove any existing entry with the same query (for the same category if provided)
        const filteredHistory = category
          ? prevHistory.filter(
              (item) => 
                !(item.query === query && item.category === category)
            )
          : prevHistory.filter((item) => item.query !== query);
        
        // Add the new query to the beginning
        const newHistory = [
          { query, timestamp: Date.now(), category },
          ...filteredHistory,
        ];
        
        // Limit the history size
        return newHistory.slice(0, maxHistorySize);
      });
    },
    [setSearchHistory, maxHistorySize]
  );

  // Get recent queries, optionally filtered by category
  const getRecentQueries = useCallback(
    (limit?: number, category?: string) => {
      let filteredHistory = category
        ? searchHistory.filter((item) => item.category === category)
        : searchHistory;
      
      // Sort by timestamp (newest first)
      filteredHistory = [...filteredHistory].sort(
        (a, b) => b.timestamp - a.timestamp
      );
      
      // Return just the query strings
      return filteredHistory
        .slice(0, limit || filteredHistory.length)
        .map((item) => item.query);
    },
    [searchHistory]
  );

  // Remove a query from history
  const removeFromHistory = useCallback(
    (query: string, category?: string) => {
      setSearchHistory((prevHistory) => {
        return prevHistory.filter((item) => {
          if (category) {
            return !(item.query === query && item.category === category);
          }
          return item.query !== query;
        });
      });
    },
    [setSearchHistory]
  );

  // Clear all history or history for a specific category
  const clearHistory = useCallback(
    (category?: string) => {
      if (category) {
        setSearchHistory((prevHistory) => 
          prevHistory.filter((item) => item.category !== category)
        );
      } else {
        setSearchHistory([]);
      }
    },
    [setSearchHistory]
  );

  return {
    searchHistory,
    addToHistory,
    getRecentQueries,
    removeFromHistory,
    clearHistory,
  };
}