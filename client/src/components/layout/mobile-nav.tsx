import { Link, useLocation } from "wouter";
import { LayoutDashboard, FileText, Users, BarChart3, CheckSquare, Grid3X3 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function MobileNav() {
  const [location] = useLocation();
  const { user } = useAuth();

  const baseNavItems = [
    {
      path: "/",
      label: "Dashboard",
      icon: <LayoutDashboard className="w-5 h-5" />,
      isActive: location === "/",
    },
    {
      path: "/referrals",
      label: "Referrals",
      icon: <FileText className="w-5 h-5" />,
      isActive: location === "/referrals",
    },
    {
      path: "/care-teams",
      label: "Teams",
      icon: <Users className="w-5 h-5" />,
      isActive: location === "/care-teams",
    },
    {
      path: "/task-management",
      label: "Tasks",
      icon: <CheckSquare className="w-5 h-5" />,
      isActive: location === "/task-management",
    },
    {
      path: "/reports",
      label: "Reports",
      icon: <BarChart3 className="w-5 h-5" />,
      isActive: location === "/reports",
    },
  ];

  // Add HR Matrix for HR users
  const navItems = user?.role === 'hr' 
    ? [
        ...baseNavItems.slice(0, 4), // Dashboard, Referrals, Teams, Tasks
        {
          path: "/hr-matrix",
          label: "Matrix",
          icon: <Grid3X3 className="w-5 h-5" />,
          isActive: location === "/hr-matrix",
        },
        baseNavItems[4] // Reports
      ]
    : baseNavItems;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden pb-safe">
      <div className="grid grid-cols-5 h-16">
        {navItems.map((item, index) => (
          <Link
            key={index}
            href={item.path}
            className={`flex flex-col items-center justify-center transition-colors ${
              item.isActive
                ? "text-primary-500"
                : "text-gray-400"
            }`}
            data-testid={`mobile-nav-${item.label.toLowerCase()}`}
          >
            {item.icon}
            <span className="text-xs mt-1">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
