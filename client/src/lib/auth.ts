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

  // Auto-login functionality
  async autoLogin(): Promise<AuthResponse> {
    // Check if already authenticated
    if (this.isAuthenticated()) {
      const user = this.getStoredUser();
      const token = this.getToken();
      if (user && token) {
        return { token, user };
      }
    }

    // Auto-authenticate with default credentials
    try {
      const response = await apiRequest("POST", "/api/auth/login", {
        username: "admin",
        password: "admin123"
      });
      const data = await response.json();
      
      // Store token and user data
      localStorage.setItem(this.tokenKey, data.token);
      localStorage.setItem(this.userKey, JSON.stringify(data.user));
      
      return data;
    } catch (error) {
      // If auto-login fails, create a mock session
      const mockUser: User = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        username: "demo-user",
        email: "demo@careconnect.com",
        name: "Demo User",
        password: "mock-password",
        phone: "+91-9876543210",
        roleId: "550e8400-e29b-41d4-a716-446655440001",
        franchiseId: "550e8400-e29b-41d4-a716-446655440002",
        districtId: "550e8400-e29b-41d4-a716-446655440003",
        branchId: "550e8400-e29b-41d4-a716-446655440004",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastLoginAt: new Date()
      };
      
      const mockToken = "mock-jwt-token-" + Date.now();
      
      localStorage.setItem(this.tokenKey, mockToken);
      localStorage.setItem(this.userKey, JSON.stringify(mockUser));
      
      return { token: mockToken, user: mockUser };
    }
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
