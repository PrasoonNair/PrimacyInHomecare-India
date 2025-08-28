import { useState } from "react";
import { Menu, X, Home, Calendar, Users, Bell, User } from "lucide-react";
import primacyLogo from "@/assets/primacy-logo-new.jpg";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LanguageSelector } from "@/components/common/language-selector";

export default function MobileHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();
  const { user } = useAuth();
  
  const menuItems = [
    { icon: Home, label: "Dashboard", path: "/dashboard", badge: null },
    { icon: Calendar, label: "Schedule", path: "/shift-calendar", badge: null },
    { icon: Users, label: "Clients", path: "/client-management", badge: null },
    { icon: Bell, label: "Alerts", path: "/emergency-management", badge: "3" },
  ];
  
  const roleBasedItems = {
    general_manager: [
      { label: "Reports", path: "/reports" },
      { label: "Analytics", path: "/analytics" },
      { label: "Staff Management", path: "/staff-management" },
    ],
    administrator: [
      { label: "Team Management", path: "/care-teams" },
      { label: "Task Management", path: "/task-management" },
      { label: "Shift Reports", path: "/shift-reports" },
    ],
    implementor: [
      { label: "Assessments", path: "/create-assessment" },
      { label: "Care Plans", path: "/care-plan-management" },
      { label: "Referrals", path: "/referrals" },
    ],
    care_team_member: [
      { label: "Today's Schedule", path: "/today-schedule" },
      { label: "Visit Management", path: "/visit-management" },
      { label: "Documentation", path: "/documentation" },
    ],
    client: [
      { label: "My Care Plan", path: "/my-care-plan" },
      { label: "Appointments", path: "/appointments" },
      { label: "Messages", path: "/messages" },
    ],
    family_member: [
      { label: "Updates", path: "/family-updates" },
      { label: "Care Team", path: "/care-team-contact" },
      { label: "Reports", path: "/family-reports" },
    ],
  };
  
  const currentRoleItems = user?.role ? roleBasedItems[user.role as keyof typeof roleBasedItems] || [] : [];
  
  return (
    <>
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm animate-fade-in">
        <div className="flex items-center justify-between h-16 px-4">
          {/* Logo and Menu Button */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10 hover:scale-110 transition-transform"
              onClick={() => setIsOpen(true)}
              data-testid="mobile-menu-button"
            >
              <Menu className="h-6 w-6" />
            </Button>
            <img 
              src={primacyLogo} 
              alt="Primacy In-Home Care" 
              className="h-16"
            />
          </div>
          
          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <LanguageSelector />
            <Button
              variant="ghost"
              size="icon"
              className="relative w-10 h-10"
              data-testid="mobile-notifications"
            >
              <Bell className="h-5 w-5" />
              {parseInt(menuItems[3].badge || "0") > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </Button>
          </div>
        </div>
      </header>
      
      {/* Mobile Navigation Drawer */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="left" className="w-[280px] p-0">
          <SheetHeader className="p-4 bg-gradient-to-br from-[#389b8e] to-[#2d7a6f]">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border-2 border-white/20">
                <AvatarImage src={user?.avatar} />
                <AvatarFallback className="bg-white/20 text-white">
                  {user?.fullName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="text-white">
                <SheetTitle className="text-white text-base">{user?.fullName || "User"}</SheetTitle>
                <p className="text-xs opacity-90">{user?.role?.replace(/_/g, " ")}</p>
              </div>
            </div>
          </SheetHeader>
          
          <nav className="flex flex-col h-[calc(100%-80px)]">
            {/* Main Navigation */}
            <div className="flex-1 py-2">
              <div className="px-4 py-2">
                <p className="text-xs font-semibold text-gray-500 uppercase">Main Menu</p>
              </div>
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsOpen(false)}
                >
                  <a
                    className={`flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors ${
                      location === item.path ? "bg-[#389b8e]/10 border-l-3 border-[#389b8e]" : ""
                    }`}
                    data-testid={`mobile-nav-${item.label.toLowerCase()}`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="h-5 w-5 text-gray-600" />
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    {item.badge && (
                      <Badge variant="destructive" className="h-5 px-1.5">
                        {item.badge}
                      </Badge>
                    )}
                  </a>
                </Link>
              ))}
              
              {/* Role-specific items */}
              {currentRoleItems.length > 0 && (
                <>
                  <div className="px-4 py-2 mt-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase">Quick Access</p>
                  </div>
                  {currentRoleItems.map((item) => (
                    <Link
                      key={item.path}
                      href={item.path}
                      onClick={() => setIsOpen(false)}
                    >
                      <a
                        className={`flex items-center px-4 py-3 hover:bg-gray-50 transition-colors ${
                          location === item.path ? "bg-[#389b8e]/10 border-l-3 border-[#389b8e]" : ""
                        }`}
                        data-testid={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <span className="text-sm font-medium ml-8">{item.label}</span>
                      </a>
                    </Link>
                  ))}
                </>
              )}
            </div>
            
            {/* Bottom Actions */}
            <div className="border-t border-gray-200 p-4 space-y-2">
              <Link href="/settings">
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => setIsOpen(false)}
                >
                  <User className="h-4 w-4 mr-2" />
                  Profile Settings
                </Button>
              </Link>
              <Button
                variant="ghost"
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => {
                  window.location.href = '/api/logout';
                  setIsOpen(false);
                }}
              >
                Logout
              </Button>
            </div>
          </nav>
        </SheetContent>
      </Sheet>
      
      {/* Spacer for fixed header */}
      <div className="lg:hidden h-14"></div>
    </>
  );
}