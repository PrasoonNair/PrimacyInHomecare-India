import { Bell, Menu, AlertTriangle, HeartPulse } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { RoleSwitcher } from "@/components/role-switcher";
import { NotificationCenter } from "@/components/notifications/notification-center";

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
    <header className="glass border-b border-border/20 sticky top-0 z-50 backdrop-blur-xl">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Mobile menu button */}
        <button 
          onClick={onToggleSidebar}
          className="lg:hidden text-muted-foreground hover:text-foreground transition-all duration-200 hover:bg-accent/50 rounded-lg p-2"
          data-testid="button-mobile-menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        {/* Logo and System Title */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground p-3 rounded-xl shadow-lg">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full animate-pulse"></div>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-xl font-bold text-foreground tracking-tight" data-testid="text-app-title">
              CareConnect India
            </h1>
            <p className="text-sm text-muted-foreground font-medium">In-Home Care Management</p>
          </div>
        </div>

        {/* Emergency and User Controls */}
        <div className="flex items-center space-x-3">
          {/* Emergency Button */}
          <Button 
            variant="destructive" 
            size="sm"
            className="pulse-glow font-semibold shadow-lg"
            data-testid="button-emergency"
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Emergency</span>
          </Button>
          
          {/* Notifications */}
          <div className="relative">
            <NotificationCenter />
          </div>

          {/* Role Switcher */}
          <div className="bg-muted/50 rounded-lg p-1">
            <RoleSwitcher 
              currentRole={currentRole} 
              onRoleChange={switchRole}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
