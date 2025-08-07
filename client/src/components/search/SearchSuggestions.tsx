import React from 'react';
import { Clock, TrendingUp, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SearchSuggestionsProps {
  recent: string[];
  popular: string[];
  autocomplete: string[];
  query: string;
  onSelect: (suggestion: string) => void;
}

const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  recent,
  popular,
  autocomplete,
  query,
  onSelect
}) => {
  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    
    const index = text.toLowerCase().indexOf(query.toLowerCase());
    if (index === -1) return text;
    
    return (
      <>
        <span className="font-medium">{text.slice(0, index + query.length)}</span>
        {text.slice(index + query.length)}
      </>
    );
  };

  return (
    <div className="space-y-4">
      {/* Recent Searches */}
      {recent.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Recent Searches
          </h4>
          <div className="space-y-1">
            {recent.map((term, index) => (
              <div
                key={`recent-${index}`}
                className="p-2 rounded-md hover:bg-gray-50 cursor-pointer text-sm text-gray-600 transition-colors"
                onClick={() => onSelect(term)}
                data-testid={`recent-search-${index}`}
              >
                {highlightMatch(term, query)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Popular Searches */}
      {popular.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Popular Searches
          </h4>
          <div className="flex flex-wrap gap-2">
            {popular.map((term, index) => (
              <Badge
                key={`popular-${index}`}
                variant="secondary"
                className="cursor-pointer hover:bg-blue-100 hover:text-blue-700 transition-colors"
                onClick={() => onSelect(term)}
                data-testid={`popular-search-${index}`}
              >
                {term}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Autocomplete Suggestions */}
      {autocomplete.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Suggestions</h4>
          <div className="space-y-1">
            {autocomplete.map((suggestion, index) => (
              <div
                key={`autocomplete-${index}`}
                className="p-2 rounded-md hover:bg-gray-50 cursor-pointer text-sm text-gray-600 flex items-center gap-2 transition-colors"
                onClick={() => onSelect(suggestion)}
                data-testid={`autocomplete-${index}`}
              >
                <Search className="w-3 h-3 text-gray-400" />
                <span>{highlightMatch(suggestion, query)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchSuggestions;