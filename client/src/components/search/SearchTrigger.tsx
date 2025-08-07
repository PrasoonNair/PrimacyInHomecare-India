import React, { useEffect, useState } from 'react';
import { Search, Command } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SearchTriggerProps {
  onClick: () => void;
  className?: string;
}

const SearchTrigger: React.FC<SearchTriggerProps> = ({ onClick, className = '' }) => {
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(navigator.platform.toUpperCase().indexOf('MAC') >= 0);
  }, []);

  // Handle global keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K on Mac, Ctrl+K on Windows/Linux
      if ((isMac ? e.metaKey : e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onClick();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClick, isMac]);

  return (
    <Button
      variant="outline"
      onClick={onClick}
      className={`flex items-center gap-2 text-gray-600 hover:text-gray-900 ${className}`}
      data-testid="button-search-trigger"
    >
      <Search className="w-4 h-4" />
      <span className="hidden sm:inline">Search...</span>
      <Badge 
        variant="secondary" 
        className="hidden md:flex items-center gap-1 text-xs bg-gray-100 text-gray-600"
      >
        {isMac ? (
          <>
            <Command className="w-3 h-3" />
            K
          </>
        ) : (
          <>
            Ctrl+K
          </>
        )}
      </Badge>
    </Button>
  );
};

export default SearchTrigger;