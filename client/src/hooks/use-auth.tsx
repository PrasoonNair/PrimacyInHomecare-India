import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authService, type LoginCredentials, type AuthResponse } from "@/lib/auth";
import type { User } from "@/types";

interface AuthContextType {
  user: any | null; // Enhanced user with role information
  currentRole: string;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refetchUser: () => void;
  switchRole: (roleId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<any | null>(authService.getStoredUser());
  const [currentRole, setCurrentRole] = useState<string>("district-manager"); // Default role
  const [isInitializing, setIsInitializing] = useState(true);
  const queryClient = useQueryClient();

  // Check authentication on mount (restore session if exists)
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Only check if there's an existing valid session (no auto-login)
        const existingAuth = await authService.checkAuth();
        if (existingAuth) {
          setUser(existingAuth.user);
          queryClient.setQueryData(["auth", "me"], existingAuth.user);
        }
      } catch (error) {
        console.error("Session restoration failed:", error);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeAuth();
  }, [queryClient]);

  // Query to get current user from server
  const {
    data: serverUser,
    isLoading,
    refetch: refetchUser
  } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => authService.getCurrentUser(),
    enabled: authService.isAuthenticated() && !isInitializing,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials): Promise<AuthResponse> => {
      return authService.login(credentials);
    },
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(["auth", "me"], data.user);
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
    },
    onError: (error) => {
      console.error("Login failed:", error);
    }
  });

  // Logout function
  const logout = () => {
    authService.logout();
    setUser(null);
    queryClient.clear();
    queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
  };

  // Login function
  const login = async (username: string, password: string) => {
    await loginMutation.mutateAsync({ username, password });
  };

  // Role switching function
  const switchRole = (roleId: string) => {
    setCurrentRole(roleId);
    localStorage.setItem("currentRole", roleId);
    // Refresh dashboard data for the new role
    queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
  };

  // Update user state when server data changes
  useEffect(() => {
    if (serverUser) {
      setUser(serverUser);
    } else if (!authService.isAuthenticated()) {
      setUser(null);
    }
  }, [serverUser]);

  // Check authentication status on mount and load saved role
  useEffect(() => {
    const storedUser = authService.getStoredUser();
    const isAuth = authService.isAuthenticated();
    const savedRole = localStorage.getItem("currentRole");
    
    if (storedUser && isAuth) {
      setUser(storedUser);
    } else {
      setUser(null);
    }
    
    if (savedRole) {
      setCurrentRole(savedRole);
    }
  }, []);

  const value: AuthContextType = {
    user,
    currentRole,
    isLoading: isInitializing || isLoading || loginMutation.isPending,
    isAuthenticated: !!user && authService.isAuthenticated(),
    login,
    logout,
    refetchUser,
    switchRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// HOC for protected routes
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
  return function AuthenticatedComponent(props: P) {
    const { user, isLoading } = useAuth();

    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      );
    }

    if (!user) {
      return <div>Please log in to access this page.</div>;
    }

    return <Component {...props} />;
  };
}

// Hook for checking specific permissions
export function usePermissions() {
  const { user } = useAuth();

  const hasPermission = (permission: string): boolean => {
    return authService.hasPermission(user, permission);
  };

  const canAccessScope = (scope: "franchise" | "district" | "branch"): boolean => {
    return authService.canAccessScope(user, scope);
  };

  const getUserScope = () => {
    if (!user) return null;
    
    if (user.branchId) return "branch";
    if (user.districtId) return "district";
    if (user.franchiseId) return "franchise";
    return "organization";
  };

  return {
    hasPermission,
    canAccessScope,
    getUserScope,
    user
  };
}
