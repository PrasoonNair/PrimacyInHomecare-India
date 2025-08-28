import { Home, Calendar, Plus, Bell, User } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";

export default function BottomNavigation() {
  const [location] = useLocation();
  const { user } = useAuth();
  
  // Define navigation items based on user role
  const getNavigationItems = () => {
    const baseItems = [
      { icon: Home, label: "Home", path: "/dashboard" },
      { icon: Calendar, label: "Schedule", path: "/shift-calendar" },
    ];
    
    const roleSpecificItems: Record<string, any[]> = {
      general_manager: [
        { icon: Plus, label: "Create", path: "/create-referral", isAction: true },
        { icon: Bell, label: "Alerts", path: "/emergency-management", badge: "3" },
        { icon: User, label: "Profile", path: "/profile" },
      ],
      administrator: [
        { icon: Plus, label: "Assign", path: "/care-worker-allocation", isAction: true },
        { icon: Bell, label: "Tasks", path: "/task-management", badge: "5" },
        { icon: User, label: "Teams", path: "/care-teams" },
      ],
      implementor: [
        { icon: Plus, label: "Assess", path: "/create-assessment", isAction: true },
        { icon: Bell, label: "Pending", path: "/referrals", badge: "2" },
        { icon: User, label: "Clients", path: "/client-management" },
      ],
      care_team_member: [
        { icon: Plus, label: "Check-in", path: "/visit-management", isAction: true },
        { icon: Bell, label: "Today", path: "/today-schedule", badge: "4" },
        { icon: User, label: "Profile", path: "/profile" },
      ],
      client: [
        { icon: Plus, label: "Request", path: "/request-service", isAction: true },
        { icon: Bell, label: "Updates", path: "/notifications" },
        { icon: User, label: "Care Plan", path: "/my-care-plan" },
      ],
      family_member: [
        { icon: Plus, label: "Message", path: "/messages", isAction: true },
        { icon: Bell, label: "Updates", path: "/family-updates" },
        { icon: User, label: "Reports", path: "/family-reports" },
      ],
    };
    
    const additionalItems = roleSpecificItems[user?.role || ""] || [
      { icon: Plus, label: "Action", path: "/", isAction: true },
      { icon: Bell, label: "Alerts", path: "/notifications" },
      { icon: User, label: "Profile", path: "/profile" },
    ];
    
    return [...baseItems, ...additionalItems];
  };
  
  const navItems = getNavigationItems();
  
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item, index) => {
          const isActive = location === item.path;
          const isCenter = index === 2; // Middle item (Plus button)
          
          if (isCenter && item.isAction) {
            return (
              <Link key={item.path} href={item.path}>
                <Button
                  className="relative -mt-6 h-14 w-14 rounded-full bg-gradient-to-br from-[#389b8e] to-[#2d7a6f] hover:from-[#2d7a6f] hover:to-[#389b8e] shadow-lg transform transition-all hover:scale-105"
                  data-testid={`bottom-nav-${item.label.toLowerCase()}`}
                >
                  <item.icon className="h-6 w-6 text-white" />
                </Button>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <a
                className={`flex flex-col items-center justify-center h-full px-3 py-2 transition-colors ${
                  isActive ? "text-[#389b8e]" : "text-gray-500"
                }`}
                data-testid={`bottom-nav-${item.label.toLowerCase()}`}
              >
                <div className="relative">
                  <item.icon className={`h-5 w-5 ${isActive ? "scale-110" : ""} transition-transform`} />
                  {item.badge && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-2 h-4 min-w-[16px] p-0 flex items-center justify-center text-[10px]"
                    >
                      {item.badge}
                    </Badge>
                  )}
                </div>
                <span className={`text-[10px] mt-1 ${isActive ? "font-semibold" : ""}`}>
                  {item.label}
                </span>
              </a>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}