import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Users, 
  FileText, 
  Calendar,
  Settings,
  LogOut,
  ChevronRight,
  Menu,
  X,
  Activity,
  Heart
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import primacyLogo from "@/assets/primacy-logo-new.jpg";

interface NavigationItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  description?: string;
}

export function UserFriendlyNavigation() {
  const [location, setLocation] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  const navigationItems: NavigationItem[] = [
    {
      label: "Dashboard",
      icon: <Home className="w-5 h-5" />,
      path: "/",
      description: "Return to main dashboard"
    },
    {
      label: "Care Teams",
      icon: <Users className="w-5 h-5" />,
      path: "/care-teams",
      description: "Manage care team members"
    },
    {
      label: "Shift Calendar",
      icon: <Calendar className="w-5 h-5" />,
      path: "/shift-calendar",
      description: "View and manage shifts"
    },
    {
      label: "Reports",
      icon: <FileText className="w-5 h-5" />,
      path: "/reports",
      description: "View analytics and reports"
    },
    {
      label: "Client Care",
      icon: <Heart className="w-5 h-5" />,
      path: "/client-management",
      description: "Manage client information"
    },
    {
      label: "System Health",
      icon: <Activity className="w-5 h-5" />,
      path: "/system-dashboard",
      description: "Monitor system status"
    },
    {
      label: "Settings",
      icon: <Settings className="w-5 h-5" />,
      path: "/settings",
      description: "Configure preferences"
    },
  ];

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <>
      {/* Mobile Navigation */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button 
            variant="ghost" 
            size="icon"
            className="lg:hidden fixed top-4 left-4 z-50 bg-white shadow-lg"
            data-testid="mobile-menu-toggle"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-80 p-0">
          <SheetHeader className="p-6 border-b">
            <img 
              src={primacyLogo} 
              alt="Primacy In-Home Care" 
              className="h-10 w-auto mb-2"
            />
            <SheetTitle>Navigation Menu</SheetTitle>
          </SheetHeader>
          <div className="p-4 space-y-2">
            {navigationItems.map((item) => (
              <Button
                key={item.path}
                variant={location === item.path ? "default" : "ghost"}
                className="w-full justify-start text-left hover:scale-105 transition-transform"
                onClick={() => {
                  setLocation(item.path);
                  setIsOpen(false);
                }}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              >
                {item.icon}
                <div className="ml-3 flex-1">
                  <div className="font-medium">{item.label}</div>
                  {item.description && (
                    <div className="text-xs opacity-70">{item.description}</div>
                  )}
                </div>
                <ChevronRight className="w-4 h-4 ml-auto" />
              </Button>
            ))}
            <hr className="my-4" />
            <Button
              variant="ghost"
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={handleLogout}
              data-testid="logout-button"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop Navigation Sidebar */}
      <div className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-64 bg-white border-r shadow-sm z-40">
        <div className="p-6 border-b">
          <img 
            src={primacyLogo} 
            alt="Primacy In-Home Care" 
            className="h-12 w-auto"
          />
          {user && (
            <div className="mt-4">
              <p className="text-sm text-gray-500">Logged in as</p>
              <p className="font-semibold">{user.fullName || user.username}</p>
              <p className="text-xs text-gray-500 capitalize">{user.role?.replace('_', ' ')}</p>
            </div>
          )}
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navigationItems.map((item) => (
            <Button
              key={item.path}
              variant={location === item.path ? "default" : "ghost"}
              className="w-full justify-start text-left hover:scale-105 transition-transform"
              onClick={() => setLocation(item.path)}
              data-testid={`desktop-nav-${item.label.toLowerCase().replace(' ', '-')}`}
            >
              {item.icon}
              <div className="ml-3 flex-1">
                <div className="font-medium">{item.label}</div>
                {item.description && (
                  <div className="text-xs opacity-70">{item.description}</div>
                )}
              </div>
            </Button>
          ))}
        </nav>
        <div className="p-4 border-t">
          <Button
            variant="ghost"
            className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={handleLogout}
            data-testid="desktop-logout-button"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </Button>
        </div>
      </div>
    </>
  );
}