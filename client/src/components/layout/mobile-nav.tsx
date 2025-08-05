import { Link, useLocation } from "wouter";
import { LayoutDashboard, FileText, Users, BarChart3, CheckSquare, MoreHorizontal } from "lucide-react";

export default function MobileNav() {
  const [location] = useLocation();

  const navItems = [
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
