import { Badge } from "@/components/ui/badge";
import { Crown, Shield, Briefcase, User, Users } from "lucide-react";

interface RoleBadgeProps {
  role: string;
  size?: "sm" | "default" | "lg";
}

const roleConfig = {
  general_manager: {
    label: "Super Administrator",
    icon: Crown,
    color: "bg-purple-100 text-purple-800 hover:bg-purple-200",
  },
  super_admin: {
    label: "Super Admin",
    icon: Crown,
    color: "bg-purple-100 text-purple-800 hover:bg-purple-200",
  },
  administrator: {
    label: "Administrator", 
    icon: Shield,
    color: "bg-blue-100 text-blue-800 hover:bg-blue-200",
  },
  implementor: {
    label: "Implementor",
    icon: Briefcase, 
    color: "bg-green-100 text-green-800 hover:bg-green-200",
  },
  care_team_member: {
    label: "Care Team Member",
    icon: Briefcase,
    color: "bg-indigo-100 text-indigo-800 hover:bg-indigo-200",
  },
  client: {
    label: "Client",
    icon: User,
    color: "bg-orange-100 text-orange-800 hover:bg-orange-200", 
  },
  family_member: {
    label: "Family Member",
    icon: Users,
    color: "bg-teal-100 text-teal-800 hover:bg-teal-200",
  },
  hr: {
    label: "HR Manager",
    icon: Users,
    color: "bg-pink-100 text-pink-800 hover:bg-pink-200",
  },
  finance: {
    label: "Finance Manager",
    icon: Briefcase,
    color: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
  },
};

export default function RoleBadge({ role, size = "default" }: RoleBadgeProps) {
  const config = roleConfig[role as keyof typeof roleConfig];
  
  if (!config) {
    return (
      <Badge variant="secondary" className={size === "sm" ? "text-xs" : ""}>
        {role}
      </Badge>
    );
  }

  const Icon = config.icon;
  const iconSize = size === "sm" ? "w-3 h-3" : size === "lg" ? "w-5 h-5" : "w-4 h-4";

  return (
    <Badge 
      className={`${config.color} ${size === "sm" ? "text-xs px-2 py-1" : ""}`}
      data-testid={`role-badge-${role}`}
    >
      <Icon className={`${iconSize} mr-1`} />
      {config.label}
    </Badge>
  );
}