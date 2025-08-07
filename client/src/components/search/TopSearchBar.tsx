import React from 'react';
import { Search, Command, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';

interface TopSearchBarProps {
  onSearchClick: () => void;
  className?: string;
}

const TopSearchBar: React.FC<TopSearchBarProps> = ({ onSearchClick, className = '' }) => {
  const { user } = useAuth();
  const isMac = typeof navigator !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0;

  return (
    <Card className={`p-4 mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 border-blue-200 dark:border-gray-600 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 flex-1">
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Quick Search</h2>
          </div>
          
          <div className="flex-1 max-w-2xl">
            <Button
              variant="outline"
              onClick={onSearchClick}
              className="w-full justify-start text-left h-12 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 group"
              data-testid="button-top-search"
            >
              <Search className="w-4 h-4 mr-3 text-gray-400 group-hover:text-gray-600 dark:text-gray-500 dark:group-hover:text-gray-300" />
              <span className="text-gray-500 dark:text-gray-400 flex-1">
                Search features, pages, clients, or actions...
              </span>
              <Badge 
                variant="secondary" 
                className="ml-auto bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center gap-1"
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
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-3 ml-4">
          {user && (
            <Badge variant="outline" className="bg-green-50 dark:bg-green-900 text-green-700 dark:text-green-300 border-green-200 dark:border-green-700">
              {user.role.replace('_', ' ').toUpperCase()}
            </Badge>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Quick access to all platform features
          </div>
        </div>
      </div>
    </Card>
  );
};

export default TopSearchBar;