import { Bell, Menu, AlertTriangle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { RoleSwitcher } from "@/components/role-switcher";

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenClientModal: () => void;
}

export default function Header({ onToggleSidebar, onOpenClientModal }: HeaderProps) {
  const { user, currentRole, switchRole } = useAuth();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Mobile menu button */}
        <button 
          onClick={onToggleSidebar}
          className="lg:hidden text-muted-foreground hover:text-foreground"
          data-testid="button-mobile-menu"
        >
          <Menu className="w-6 h-6" />
        </button>
        
        {/* Logo and System Title */}
        <div className="flex items-center space-x-3">
          <div className="bg-primary text-primary-foreground p-2 rounded-lg">
            <i className="fas fa-heart-pulse text-xl"></i>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-foreground" data-testid="text-app-title">
              CareConnect India
            </h1>
            <p className="text-xs text-muted-foreground">In-Home Care Management</p>
          </div>
        </div>

        {/* Emergency and User Controls */}
        <div className="flex items-center space-x-4">
          {/* Emergency Button */}
          <Button 
            variant="destructive" 
            size="sm"
            className="animate-pulse"
            data-testid="button-emergency"
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Emergency</span>
          </Button>
          
          {/* Notifications */}
          <div className="relative">
            <button 
              className="text-muted-foreground hover:text-foreground relative"
              data-testid="button-notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-destructive text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                3
              </span>
            </button>
          </div>

          {/* Role Switcher */}
          <RoleSwitcher 
            currentRole={currentRole} 
            onRoleChange={switchRole}
          />
        </div>
      </div>
    </header>
  );
}
