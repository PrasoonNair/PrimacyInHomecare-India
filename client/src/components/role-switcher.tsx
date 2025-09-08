import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, User, Building2, MapPin, Heart, Stethoscope, UserCog, Shield, Users, Home } from "lucide-react";

interface Role {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  level: string;
}

const availableRoles: Role[] = [
  {
    id: "super-admin",
    name: "Super Admin",
    description: "System-wide oversight",
    icon: <Shield className="h-4 w-4" />,
    level: "National"
  },
  {
    id: "franchise-owner",
    name: "Franchise Owner",
    description: "Multi-district management",
    icon: <Building2 className="h-4 w-4" />,
    level: "Franchise"
  },
  {
    id: "district-manager",
    name: "District Manager",
    description: "Multi-branch coordination",
    icon: <MapPin className="h-4 w-4" />,
    level: "District"
  },
  {
    id: "branch-manager",
    name: "Branch Manager",
    description: "Local operations",
    icon: <Home className="h-4 w-4" />,
    level: "Branch"
  },
  {
    id: "support-coordinator",
    name: "Support Coordinator",
    description: "Care planning & coordination",
    icon: <UserCog className="h-4 w-4" />,
    level: "Clinical"
  },
  {
    id: "admin",
    name: "Admin",
    description: "Intake & scheduling",
    icon: <User className="h-4 w-4" />,
    level: "Administrative"
  },
  {
    id: "nurse",
    name: "Nurse",
    description: "Clinical care delivery",
    icon: <Stethoscope className="h-4 w-4" />,
    level: "Clinical"
  },
  {
    id: "carer",
    name: "Carer",
    description: "Direct care provision",
    icon: <Heart className="h-4 w-4" />,
    level: "Operational"
  },
  {
    id: "family-member",
    name: "Family Member",
    description: "Client family access",
    icon: <Users className="h-4 w-4" />,
    level: "Family"
  }
];

interface RoleSwitcherProps {
  currentRole: string;
  onRoleChange: (roleId: string) => void;
}

export function RoleSwitcher({ currentRole, onRoleChange }: RoleSwitcherProps) {
  const currentRoleData = availableRoles.find(role => role.id === currentRole);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className="flex items-center space-x-2 min-w-[200px] justify-between"
          data-testid="button-role-switcher"
        >
          <div className="flex items-center space-x-2">
            {currentRoleData?.icon}
            <div className="text-left">
              <div className="text-sm font-medium">{currentRoleData?.name}</div>
              <div className="text-xs text-muted-foreground">{currentRoleData?.level}</div>
            </div>
          </div>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuLabel>Switch Role Perspective</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {/* Management Roles */}
        <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
          MANAGEMENT
        </DropdownMenuLabel>
        {availableRoles
          .filter(role => ["super-admin", "franchise-owner", "district-manager", "branch-manager"].includes(role.id))
          .map((role) => (
            <DropdownMenuItem
              key={role.id}
              onClick={() => onRoleChange(role.id)}
              className="flex items-center justify-between p-3 cursor-pointer"
              data-testid={`menu-item-role-${role.id}`}
            >
              <div className="flex items-center space-x-3">
                {role.icon}
                <div>
                  <div className="text-sm font-medium">{role.name}</div>
                  <div className="text-xs text-muted-foreground">{role.description}</div>
                </div>
              </div>
              {currentRole === role.id && (
                <Badge variant="secondary" className="text-xs">Active</Badge>
              )}
            </DropdownMenuItem>
          ))}
        
        <DropdownMenuSeparator />
        
        {/* Clinical & Admin Roles */}
        <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
          CLINICAL & ADMIN
        </DropdownMenuLabel>
        {availableRoles
          .filter(role => ["support-coordinator", "admin", "nurse"].includes(role.id))
          .map((role) => (
            <DropdownMenuItem
              key={role.id}
              onClick={() => onRoleChange(role.id)}
              className="flex items-center justify-between p-3 cursor-pointer"
              data-testid={`menu-item-role-${role.id}`}
            >
              <div className="flex items-center space-x-3">
                {role.icon}
                <div>
                  <div className="text-sm font-medium">{role.name}</div>
                  <div className="text-xs text-muted-foreground">{role.description}</div>
                </div>
              </div>
              {currentRole === role.id && (
                <Badge variant="secondary" className="text-xs">Active</Badge>
              )}
            </DropdownMenuItem>
          ))}
        
        <DropdownMenuSeparator />
        
        {/* Operational & Family Roles */}
        <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
          OPERATIONAL & FAMILY
        </DropdownMenuLabel>
        {availableRoles
          .filter(role => ["carer", "family-member"].includes(role.id))
          .map((role) => (
            <DropdownMenuItem
              key={role.id}
              onClick={() => onRoleChange(role.id)}
              className="flex items-center justify-between p-3 cursor-pointer"
              data-testid={`menu-item-role-${role.id}`}
            >
              <div className="flex items-center space-x-3">
                {role.icon}
                <div>
                  <div className="text-sm font-medium">{role.name}</div>
                  <div className="text-xs text-muted-foreground">{role.description}</div>
                </div>
              </div>
              {currentRole === role.id && (
                <Badge variant="secondary" className="text-xs">Active</Badge>
              )}
            </DropdownMenuItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}