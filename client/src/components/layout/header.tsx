import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LanguageSelector } from "@/components/common/language-selector";
import SearchTrigger from "@/components/search/SearchTrigger";
import GlobalSearch from "@/components/search/GlobalSearch";
import { Heart, Bell, Contrast, Mic, Settings, LogOut } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useI18n } from "@/lib/i18n";

export default function Header() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [location, navigate] = useLocation();
  const [highContrast, setHighContrast] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const toggleHighContrast = () => {
    setHighContrast(!highContrast);
    document.body.classList.toggle('high-contrast');
  };

  const toggleTextToSpeech = () => {
    // Implement basic text-to-speech functionality
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance('Text-to-speech activated for accessibility');
      speechSynthesis.speak(utterance);
    } else {
      console.log('Text-to-speech not supported in this browser');
    }
  };

  const getNavItems = () => {
    const baseItems = [
      { path: "/", label: t("dashboard"), isActive: location === "/" },
      { path: "/referrals", label: t("referrals"), isActive: location === "/referrals" },
      { path: "/care-teams", label: t("careTeams"), isActive: location === "/care-teams" },
      { path: "/task-management", label: t("taskManagement"), isActive: location === "/task-management" },
      { path: "/reports", label: t("reports"), isActive: location === "/reports" },
    ];

    // Add HR Matrix for HR users - placed after Reports
    if (user?.role === 'hr') {
      baseItems.push({ path: "/hr-matrix", label: "Matrix", isActive: location === "/hr-matrix" });
    }

    baseItems.push({ path: "/shift-reports", label: t("shiftReports"), isActive: location === "/shift-reports" });
    
    return baseItems;
  };

  const navItems = getNavItems();

  return (
    <header className="bg-white shadow-material-1 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Navigation */}
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">PRIMACY IN-HOME CARE</h1>
                <p className="text-xs text-gray-500 font-medium">Management System</p>
              </div>
            </div>
            
            {/* Main Navigation */}
            <nav className="hidden md:flex space-x-6">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`pb-4 px-1 text-sm font-medium border-b-2 transition-colors ${
                    item.isActive
                      ? "text-primary-500 border-primary-500"
                      : "text-gray-500 hover:text-gray-700 border-transparent"
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right side controls */}
          <div className="flex items-center space-x-4">
            {/* Search Trigger */}
            <SearchTrigger onClick={() => setIsSearchOpen(true)} />
            
            {/* Language Selector */}
            <LanguageSelector />

            {/* Accessibility Controls */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleHighContrast}
              className={`p-2 rounded-lg transition-all duration-200 ${highContrast ? 'bg-gray-200 shadow-inner' : 'hover:bg-gray-100 hover:shadow-md'}`}
              data-testid="button-toggle-contrast"
              title="Toggle High Contrast"
            >
              <Contrast className="w-5 h-5" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTextToSpeech}
              className="p-2 rounded-lg hover:bg-gray-100 hover:shadow-md transition-all duration-200"
              data-testid="button-toggle-speech"
              title="Text-to-Speech"
            >
              <Mic className="w-5 h-5" />
            </Button>

            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-2 rounded-lg hover:bg-gray-100 relative"
                  data-testid="button-notifications"
                >
                  <Bell className="w-5 h-5" />
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                  >
                    3
                  </Badge>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <div className="p-3 border-b">
                  <h3 className="font-medium">Notifications</h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  <DropdownMenuItem className="p-3 flex-col items-start">
                    <div className="flex items-center w-full justify-between mb-1">
                      <span className="font-medium text-sm">Critical Alert</span>
                      <span className="text-xs text-gray-500">2 min ago</span>
                    </div>
                    <p className="text-xs text-gray-600">Missed visit detected for Mrs. Sharma</p>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="p-3 flex-col items-start">
                    <div className="flex items-center w-full justify-between mb-1">
                      <span className="font-medium text-sm">Certification Expiry</span>
                      <span className="text-xs text-gray-500">1 hour ago</span>
                    </div>
                    <p className="text-xs text-gray-600">3 team members have expiring certifications</p>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="p-3 flex-col items-start">
                    <div className="flex items-center w-full justify-between mb-1">
                      <span className="font-medium text-sm">New Referral</span>
                      <span className="text-xs text-gray-500">3 hours ago</span>
                    </div>
                    <p className="text-xs text-gray-600">Urgent referral from Dr. Patel</p>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Profile */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-3 p-2" data-testid="button-user-menu">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-gray-900">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {user?.role?.replace('_', ' ')} • {user?.district}
                    </p>
                  </div>
                  <Avatar className="w-10 h-10">
                    <AvatarImage 
                      src={user?.profileImageUrl || undefined} 
                      alt={`${user?.firstName || ''} ${user?.lastName || ''}`}
                      className="object-cover"
                    />
                    <AvatarFallback>
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem data-testid="menu-profile">
                  <Settings className="w-4 h-4 mr-2" />
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => window.location.href = '/api/logout'}
                  data-testid="menu-logout"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {t("logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      
      {/* Global Search Dialog */}
      <GlobalSearch 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        onNavigate={(route) => navigate(route)} 
      />
    </header>
  );
}
