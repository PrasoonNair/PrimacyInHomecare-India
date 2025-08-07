import { useState, useCallback, useEffect } from 'react';

interface SearchHistoryOptions {
  maxEntries?: number;
  storageKey?: string;
}

export const useSearchHistory = (options: SearchHistoryOptions = {}) => {
  const { maxEntries = 10, storageKey = 'search-history' } = options;
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // Load search history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        setSearchHistory(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.warn('Failed to load search history:', error);
    }
  }, [storageKey]);

  // Add a search term to history
  const addToHistory = useCallback((term: string) => {
    const normalizedTerm = term.trim().toLowerCase();
    
    if (!normalizedTerm || normalizedTerm.length < 2) return;

    setSearchHistory(prev => {
      // Remove existing entry if it exists
      const filtered = prev.filter(item => item.toLowerCase() !== normalizedTerm);
      
      // Add to front and limit entries
      const updated = [term.trim(), ...filtered].slice(0, maxEntries);
      
      // Save to localStorage
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch (error) {
        console.warn('Failed to save search history:', error);
      }
      
      return updated;
    });
  }, [maxEntries, storageKey]);

  // Clear search history
  const clearHistory = useCallback(() => {
    setSearchHistory([]);
    try {
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.warn('Failed to clear search history:', error);
    }
  }, [storageKey]);

  // Remove specific entry from history
  const removeFromHistory = useCallback((term: string) => {
    setSearchHistory(prev => {
      const filtered = prev.filter(item => item !== term);
      try {
        localStorage.setItem(storageKey, JSON.stringify(filtered));
      } catch (error) {
        console.warn('Failed to update search history:', error);
      }
      return filtered;
    });
  }, [storageKey]);

  return {
    searchHistory,
    addToHistory,
    clearHistory,
    removeFromHistory
  };
};