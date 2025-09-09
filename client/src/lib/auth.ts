import { apiRequest } from "./api";
import type { User } from "@/types";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

class AuthService {
  private tokenKey = "careconnect_token";
  private userKey = "careconnect_user";

  // Check if user is already authenticated (for session restoration)
  async checkAuth(): Promise<AuthResponse | null> {
    // Check if already authenticated
    if (this.isAuthenticated()) {
      const user = this.getStoredUser();
      const token = this.getToken();
      if (user && token) {
        // Verify token is still valid by checking with server
        try {
          const response = await apiRequest("GET", "/api/auth/me");
          const validatedUser = await response.json();
          
          // Update stored user with fresh data
          localStorage.setItem(this.userKey, JSON.stringify(validatedUser));
          return { token, user: validatedUser };
        } catch (error) {
          // Token is invalid, clear storage
          this.logout();
          return null;
        }
      }
    }
    return null;
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiRequest("POST", "/api/auth/login", credentials);
    const data = await response.json();
    
    // Store token and user data
    localStorage.setItem(this.tokenKey, data.token);
    localStorage.setItem(this.userKey, JSON.stringify(data.user));
    
    return data;
  }

  async logout(): Promise<void> {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    // Optionally call logout endpoint
    // await apiRequest("POST", "/api/auth/logout");
  }

  async getCurrentUser(): Promise<User | null> {
    const token = this.getToken();
    if (!token) return null;

    try {
      const response = await apiRequest("GET", "/api/auth/me");
      const user = await response.json();
      
      // Update stored user data
      localStorage.setItem(this.userKey, JSON.stringify(user));
      
      return user;
    } catch (error) {
      // If token is invalid, clear stored data
      this.logout();
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getStoredUser(): User | null {
    const userData = localStorage.getItem(this.userKey);
    if (!userData) return null;
    
    try {
      return JSON.parse(userData);
    } catch {
      return null;
    }
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    const user = this.getStoredUser();
    return !!(token && user);
  }

  // Helper method to get authorization headers
  getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    if (!token) return {};
    
    return {
      Authorization: `Bearer ${token}`
    };
  }

  // Helper method to check if user has specific permissions
  hasPermission(user: User | null, permission: string): boolean {
    if (!user || !user.roleId) return false;
    
    // This would need to be implemented based on the role system
    // For now, return true for authenticated users
    return true;
  }

  // Helper method to check if user can access specific scope
  canAccessScope(user: User | null, scope: "franchise" | "district" | "branch"): boolean {
    if (!user) return false;
    
    switch (scope) {
      case "franchise":
        return !!user.franchiseId;
      case "district":
        return !!user.districtId;
      case "branch":
        return !!user.branchId;
      default:
        return false;
    }
  }
}

export const authService = new AuthService();
