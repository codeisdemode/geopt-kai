import { useLocalStorage } from './use-local-storage';

interface SearchHistoryItem {
  query: string;
  timestamp: number;
  category?: string;
}

export function useSearchHistory(maxItems: number = 20) {
  const [searchHistory, setSearchHistory] = useLocalStorage<SearchHistoryItem[]>(
    'geopt-search-history',
    []
  );

  const addToHistory = (query: string, category?: string) => {
    // Don't add empty queries
    if (!query.trim()) return;
    
    // Add to history, avoiding duplicates and maintaining recency
    setSearchHistory(prev => {
      const filtered = prev.filter(item => item.query !== query);
      return [
        { query, timestamp: Date.now(), category },
        ...filtered,
      ].slice(0, maxItems);
    });
  };

  const clearHistory = () => {
    setSearchHistory([]);
  };

  const removeFromHistory = (query: string) => {
    setSearchHistory(prev => prev.filter(item => item.query !== query));
  };

  const getRecentQueries = (limit?: number, category?: string) => {
    let filtered = searchHistory;
    
    if (category) {
      filtered = filtered.filter(item => item.category === category);
    }
    
    // Sort by timestamp (newest first)
    return filtered
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit || maxItems)
      .map(item => item.query);
  };

  return {
    searchHistory,
    addToHistory,
    clearHistory,
    removeFromHistory,
    getRecentQueries,
  };
}