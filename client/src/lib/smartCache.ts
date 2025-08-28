// LRU Cache implementation is at the bottom of the file

interface CacheOptions {
  ttl?: number;
  max?: number;
  updateAgeOnGet?: boolean;
}

interface PredictivePattern {
  key: string;
  relatedKeys: string[];
  confidence: number;
}

class SmartCacheManager {
  private cache: LRUCache<string, any>;
  private accessPatterns: Map<string, string[]> = new Map();
  private prefetchQueue: Set<string> = new Set();
  private userPatterns: Map<string, PredictivePattern[]> = new Map();
  
  constructor(options: CacheOptions = {}) {
    this.cache = new LRUCache({
      max: options.max || 500,
      ttl: options.ttl || 1000 * 60 * 5, // 5 minutes default
      updateAgeOnGet: options.updateAgeOnGet !== false,
      fetchMethod: async (key: string) => {
        // Background fetch for cache misses
        return this.fetchData(key);
      }
    });
    
    this.initializePredictiveEngine();
  }
  
  async get(key: string): Promise<any> {
    // Track access pattern
    this.updateAccessPattern(key);
    
    // Check cache
    const cached = this.cache.get(key);
    if (cached !== undefined) {
      // Predictively prefetch related data
      this.predictivePrefe

tch(key);
      return cached;
    }
    
    // Fetch and cache
    const data = await this.fetchData(key);
    this.cache.set(key, data);
    
    // Prefetch related data in background
    this.predictivePrefetch(key);
    
    return data;
  }
  
  async set(key: string, value: any, ttl?: number): Promise<void> {
    this.cache.set(key, value, { ttl });
  }
  
  private async fetchData(key: string): Promise<any> {
    // Determine the type of data to fetch based on key pattern
    if (key.startsWith('/api/')) {
      const response = await fetch(key);
      if (!response.ok) throw new Error(`Failed to fetch ${key}`);
      return response.json();
    }
    
    // For other types of data, return null
    return null;
  }
  
  private updateAccessPattern(key: string) {
    const userId = this.getCurrentUserId();
    const patterns = this.accessPatterns.get(userId) || [];
    patterns.push(key);
    
    // Keep only recent patterns
    if (patterns.length > 100) {
      patterns.shift();
    }
    
    this.accessPatterns.set(userId, patterns);
    
    // Update predictive patterns
    this.analyzePatternsForPrediction(userId, patterns);
  }
  
  private predictivePrefetch(key: string) {
    const relatedKeys = this.getPredictedRelatedKeys(key);
    
    relatedKeys.forEach(relatedKey => {
      if (!this.cache.has(relatedKey) && !this.prefetchQueue.has(relatedKey)) {
        this.prefetchQueue.add(relatedKey);
        
        // Prefetch in background
        setTimeout(async () => {
          try {
            const data = await this.fetchData(relatedKey);
            this.cache.set(relatedKey, data);
          } catch (error) {
            console.debug('Prefetch failed for', relatedKey);
          } finally {
            this.prefetchQueue.delete(relatedKey);
          }
        }, 100);
      }
    });
  }
  
  private getPredictedRelatedKeys(key: string): string[] {
    const relatedKeys: string[] = [];
    
    // Common patterns for healthcare app
    if (key.includes('/client/')) {
      const clientId = key.split('/client/')[1]?.split('/')[0];
      if (clientId) {
        relatedKeys.push(
          `/api/visits?clientId=${clientId}`,
          `/api/care-plans?clientId=${clientId}`,
          `/api/assessments?clientId=${clientId}`,
          `/api/documents?clientId=${clientId}`
        );
      }
    }
    
    if (key.includes('/referral/')) {
      const referralId = key.split('/referral/')[1]?.split('/')[0];
      if (referralId) {
        relatedKeys.push(
          `/api/referral/${referralId}/timeline`,
          `/api/referral/${referralId}/staff`,
          `/api/referral/${referralId}/status`
        );
      }
    }
    
    if (key.includes('/staff/')) {
      const staffId = key.split('/staff/')[1]?.split('/')[0];
      if (staffId) {
        relatedKeys.push(
          `/api/staff/${staffId}/schedule`,
          `/api/staff/${staffId}/clients`,
          `/api/staff/${staffId}/performance`
        );
      }
    }
    
    // Dashboard-specific prefetching
    if (key === '/api/dashboard') {
      relatedKeys.push(
        '/api/metrics',
        '/api/alerts',
        '/api/tasks',
        '/api/recent-activities'
      );
    }
    
    // User-specific patterns
    const userId = this.getCurrentUserId();
    const userPatterns = this.userPatterns.get(userId) || [];
    const relevantPattern = userPatterns.find(p => p.key === key);
    if (relevantPattern && relevantPattern.confidence > 0.7) {
      relatedKeys.push(...relevantPattern.relatedKeys);
    }
    
    return relatedKeys;
  }
  
  private analyzePatternsForPrediction(userId: string, patterns: string[]) {
    // Simple pattern analysis - can be enhanced with ML
    const sequences: Map<string, string[]> = new Map();
    
    for (let i = 0; i < patterns.length - 1; i++) {
      const current = patterns[i];
      const next = patterns[i + 1];
      
      const existing = sequences.get(current) || [];
      existing.push(next);
      sequences.set(current, existing);
    }
    
    // Convert to predictive patterns
    const predictivePatterns: PredictivePattern[] = [];
    
    sequences.forEach((nextKeys, key) => {
      // Count frequency of each next key
      const frequency: Map<string, number> = new Map();
      nextKeys.forEach(nextKey => {
        frequency.set(nextKey, (frequency.get(nextKey) || 0) + 1);
      });
      
      // Get most frequent
      const relatedKeys = Array.from(frequency.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .filter(([, count]) => count > 1)
        .map(([key]) => key);
      
      if (relatedKeys.length > 0) {
        predictivePatterns.push({
          key,
          relatedKeys,
          confidence: Math.min(frequency.get(relatedKeys[0])! / nextKeys.length, 1)
        });
      }
    });
    
    this.userPatterns.set(userId, predictivePatterns);
  }
  
  private getCurrentUserId(): string {
    // Get from session/auth context
    return sessionStorage.getItem('userId') || 'anonymous';
  }
  
  private initializePredictiveEngine() {
    // Load saved patterns from localStorage
    const savedPatterns = localStorage.getItem('cache-patterns');
    if (savedPatterns) {
      try {
        const patterns = JSON.parse(savedPatterns);
        Object.entries(patterns).forEach(([userId, userPattern]) => {
          this.userPatterns.set(userId, userPattern as PredictivePattern[]);
        });
      } catch (error) {
        console.debug('Failed to load cache patterns');
      }
    }
    
    // Save patterns periodically
    setInterval(() => {
      const patterns: Record<string, PredictivePattern[]> = {};
      this.userPatterns.forEach((value, key) => {
        patterns[key] = value;
      });
      localStorage.setItem('cache-patterns', JSON.stringify(patterns));
    }, 60000); // Save every minute
  }
  
  // Public methods for cache management
  clear() {
    this.cache.clear();
  }
  
  delete(key: string) {
    return this.cache.delete(key);
  }
  
  has(key: string) {
    return this.cache.has(key);
  }
  
  get size() {
    return this.cache.size;
  }
  
  get stats() {
    return {
      size: this.cache.size,
      maxSize: this.cache.max,
      prefetchQueue: this.prefetchQueue.size,
      patternCount: this.userPatterns.size
    };
  }
}

// Create singleton instance
export const smartCache = new SmartCacheManager({
  max: 500,
  ttl: 1000 * 60 * 5 // 5 minutes
});

// React hook for using smart cache
import { useCallback, useEffect, useState } from 'react';

export const useSmartCache = <T = any>(key: string, fetcher?: () => Promise<T>) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Try cache first
      let result = await smartCache.get(key);
      
      // If not in cache and fetcher provided, use fetcher
      if (result === null && fetcher) {
        result = await fetcher();
        await smartCache.set(key, result);
      }
      
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch data'));
    } finally {
      setLoading(false);
    }
  }, [key, fetcher]);
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  const refresh = useCallback(async () => {
    smartCache.delete(key);
    await fetchData();
  }, [key, fetchData]);
  
  return { data, loading, error, refresh };
};

// Prefetch helper for components
export const prefetchData = (keys: string[]) => {
  keys.forEach(key => {
    if (!smartCache.has(key)) {
      smartCache.get(key).catch(() => {
        // Silently handle prefetch errors
      });
    }
  });
};

// LRU Cache implementation (simplified version)
class LRUCache<K, V> {
  private cache: Map<K, { value: V; expires: number }> = new Map();
  private accessOrder: K[] = [];
  public max: number;
  private ttl: number;
  private updateAgeOnGet: boolean;
  private fetchMethod?: (key: K) => Promise<V>;
  
  constructor(options: {
    max: number;
    ttl: number;
    updateAgeOnGet: boolean;
    fetchMethod?: (key: K) => Promise<V>;
  }) {
    this.max = options.max;
    this.ttl = options.ttl;
    this.updateAgeOnGet = options.updateAgeOnGet;
    this.fetchMethod = options.fetchMethod;
  }
  
  get(key: K): V | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    
    if (Date.now() > entry.expires) {
      this.delete(key);
      return undefined;
    }
    
    if (this.updateAgeOnGet) {
      entry.expires = Date.now() + this.ttl;
    }
    
    // Update access order
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
    this.accessOrder.push(key);
    
    return entry.value;
  }
  
  set(key: K, value: V, options?: { ttl?: number }): void {
    const ttl = options?.ttl || this.ttl;
    
    // Remove oldest if at capacity
    if (!this.cache.has(key) && this.cache.size >= this.max) {
      const oldest = this.accessOrder.shift();
      if (oldest) {
        this.cache.delete(oldest);
      }
    }
    
    this.cache.set(key, {
      value,
      expires: Date.now() + ttl
    });
    
    // Update access order
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
    this.accessOrder.push(key);
  }
  
  has(key: K): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    
    if (Date.now() > entry.expires) {
      this.delete(key);
      return false;
    }
    
    return true;
  }
  
  delete(key: K): boolean {
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
    return this.cache.delete(key);
  }
  
  clear(): void {
    this.cache.clear();
    this.accessOrder = [];
  }
  
  get size(): number {
    return this.cache.size;
  }
}