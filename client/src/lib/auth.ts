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

  // Auto-login for testing - always return authenticated test user
  async checkAuth(): Promise<AuthResponse | null> {
    // Auto-login with test user for development
    const testUser = {
      id: "test-user-1",
      username: "admin@demo",
      fullName: "Test Admin User",
      email: "admin@demo.com",
      roleId: "super-admin",
      isActive: true,
      franchiseId: "franchise-1",
      districtId: "district-1", 
      branchId: "branch-1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      role: {
        id: "super-admin",
        code: "super-admin",
        name: "Super Administrator",
        permissions: ["*"]
      },
      permissions: ["*"]
    };
    
    const testToken = "test-token-auto-login";
    
    // Store in localStorage for consistency
    localStorage.setItem(this.tokenKey, testToken);
    localStorage.setItem(this.userKey, JSON.stringify(testUser));
    
    return { token: testToken, user: testUser };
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
    // Return test user for auto-login
    const testUser = {
      id: "test-user-1",
      username: "admin@demo",
      fullName: "Test Admin User",
      email: "admin@demo.com",
      roleId: "super-admin",
      isActive: true,
      franchiseId: "franchise-1",
      districtId: "district-1", 
      branchId: "branch-1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      role: {
        id: "super-admin",
        code: "super-admin",
        name: "Super Administrator",
        permissions: ["*"]
      },
      permissions: ["*"]
    };
    
    localStorage.setItem(this.userKey, JSON.stringify(testUser));
    return testUser;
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
    // Always return true for auto-login in test mode
    return true;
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
