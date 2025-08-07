import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GlobalSearch from './GlobalSearch';
import { useLocation } from 'wouter';

interface QuickSearchButtonProps {
  className?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'default' | 'lg';
}

const QuickSearchButton: React.FC<QuickSearchButtonProps> = ({ 
  className = '', 
  variant = 'outline',
  size = 'default' 
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [, navigate] = useLocation();

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setIsSearchOpen(true)}
        className={`flex items-center gap-2 ${className}`}
        data-testid="button-quick-search"
      >
        <Search className="w-4 h-4" />
        <span className="hidden sm:inline">Quick Search</span>
      </Button>

      <GlobalSearch 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        onNavigate={(route) => navigate(route)} 
      />
    </>
  );
};

export default QuickSearchButton;