import { apiRequest } from "./api";
import type { User } from "@/types";

export interface LoginCredentials {
  username: string;
  password: string;
  role?: string; // Optional role for demo mode
}

export interface AuthResponse {
  token: string;
  user: any; // Enhanced user with role information
}

class AuthService {
  private tokenKey = "careconnect_token";
  private userKey = "careconnect_user";
  private _hasLoggedAuthError = false;

  // Enhanced role-based demo authentication
  async checkAuth(): Promise<AuthResponse | null> {
    // First check for existing stored user to avoid repeated backend calls
    const existingUser = this.getStoredUser();
    if (existingUser) {
      return { token: '', user: existingUser };
    }

    try {
      // Try to get current user from backend (which will handle demo mode)
      const user = await this.getCurrentUser();
      if (user) {
        localStorage.setItem(this.userKey, JSON.stringify(user));
        return { token: '', user }; // Token is in HTTP-only cookie, not accessible here
      }
    } catch (error) {
      // Only log once to avoid spam
      if (!this._hasLoggedAuthError) {
        console.log('Authentication check failed:', error);
        this._hasLoggedAuthError = true;
      }
    }
    
    return null;
  }

  // Generate demo user based on role for comprehensive testing
  private generateDemoUser(roleCode: string) {
    const baseUser = {
      id: `demo-${roleCode}-user`,
      username: `${roleCode}@demo.com`,
      fullName: `Demo ${roleCode.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} User`,
      email: `${roleCode}@demo.com`,
      roleId: roleCode,
      isActive: true,
      lastLoginAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      role: {
        id: roleCode,
        code: roleCode,
        name: roleCode.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        permissions: this.getRolePermissions(roleCode)
      },
      permissions: this.getRolePermissions(roleCode)
    };

    // Add hierarchical assignments based on role
    switch (roleCode) {
      case 'super-admin':
        return { 
          ...baseUser, 
          organizationId: 'org-1',
          fullName: 'System Administrator'
        };
      case 'org-admin':
        return { 
          ...baseUser, 
          organizationId: 'org-1',
          fullName: 'Organization Administrator'
        };
      case 'franchise-owner':
        return { 
          ...baseUser, 
          organizationId: 'org-1', 
          franchiseId: 'franchise-1',
          fullName: 'Franchise Owner - Mumbai Region'
        };
      case 'district-manager':
        return { 
          ...baseUser, 
          organizationId: 'org-1', 
          franchiseId: 'franchise-1', 
          districtId: 'district-1',
          fullName: 'District Manager - Mumbai Central'
        };
      case 'branch-manager':
        return { 
          ...baseUser, 
          organizationId: 'org-1', 
          franchiseId: 'franchise-1', 
          districtId: 'district-1', 
          branchId: 'branch-1',
          fullName: 'Branch Manager - Bandra Branch'
        };
      case 'care-coordinator':
        return { 
          ...baseUser, 
          organizationId: 'org-1', 
          franchiseId: 'franchise-1', 
          districtId: 'district-1', 
          branchId: 'branch-1',
          fullName: 'Care Coordinator - Bandra Team'
        };
      case 'caregiver':
        return { 
          ...baseUser, 
          organizationId: 'org-1', 
          franchiseId: 'franchise-1', 
          districtId: 'district-1', 
          branchId: 'branch-1',
          staffId: 'staff-1',
          fullName: 'Senior Caregiver - Priya Sharma'
        };
      case 'family-member':
        return { 
          ...baseUser, 
          organizationId: 'org-1', 
          franchiseId: 'franchise-1', 
          districtId: 'district-1', 
          branchId: 'branch-1',
          clientId: 'client-1',
          familyMemberId: 'family-1',
          fullName: 'Family Member - Raj Patel'
        };
      default:
        return baseUser;
    }
  }

  private getRolePermissions(roleCode: string): string[] {
    switch (roleCode) {
      case 'super-admin':
        return ['*'];
      case 'org-admin':
        return ['manage_organizations', 'view_all_reports', 'manage_franchises', 'view_system_analytics'];
      case 'franchise-owner':
        return ['manage_franchise', 'view_franchise_reports', 'manage_districts', 'view_franchise_analytics'];
      case 'district-manager':
        return ['manage_district', 'view_district_reports', 'manage_branches', 'manage_district_staff'];
      case 'branch-manager':
        return ['manage_branch', 'view_branch_reports', 'manage_branch_staff', 'manage_clients'];
      case 'care-coordinator':
        return ['manage_care_plans', 'view_assigned_clients', 'manage_assessments', 'view_team_reports'];
      case 'caregiver':
        return ['view_assigned_clients', 'manage_care_notes', 'view_personal_schedule', 'update_care_status'];
      case 'family-member':
        return ['view_family_member_data', 'view_care_updates', 'manage_appointments', 'view_billing'];
      default:
        return ['view_basic_data'];
    }
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiRequest("POST", "/api/auth/login", credentials);
    const data = await response.json();
    
    // Store user data only (token is now in secure HTTP-only cookie)
    localStorage.setItem(this.userKey, JSON.stringify(data.user));
    
    // Store CSRF token for future requests
    if (data.csrfToken) {
      localStorage.setItem('csrf_token', data.csrfToken);
    }
    
    return data;
  }

  async logout(): Promise<void> {
    // Skip API call in demo mode to prevent continuous failed requests
    // try {
    //   await apiRequest("POST", "/api/auth/logout");
    // } catch (error) {
    //   console.error('Logout API call failed:', error);
    // }
    
    // Clear local storage
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    localStorage.removeItem('csrf_token');
    localStorage.removeItem('demo_role');
  }

  async getCurrentUser(): Promise<any | null> {
    // Check if we already have a stored user in demo mode
    const existingUser = this.getStoredUser();
    if (existingUser) {
      return existingUser;
    }

    try {
      // Make request to backend with demo role header
      const storedRole = localStorage.getItem('demo_role') || 'district-manager';
      const response = await apiRequest("GET", "/api/auth/me", null, {
        'X-Demo-Role': storedRole
      });
      
      if (response.ok) {
        const user = await response.json();
        localStorage.setItem(this.userKey, JSON.stringify(user));
        return user;
      }
    } catch (error) {
      // Only log once, not continuously
      if (!this._hasLoggedAuthError) {
        console.warn('Backend auth check failed, using local demo user:', error);
        this._hasLoggedAuthError = true;
      }
    }
    
    // Fallback to local demo user generation
    const storedRole = localStorage.getItem('demo_role') || 'district-manager';
    const testUser = this.generateDemoUser(storedRole);
    localStorage.setItem(this.userKey, JSON.stringify(testUser));
    return testUser;
  }

  // Method to switch demo role
  switchDemoRole(roleCode: string): any {
    localStorage.setItem('demo_role', roleCode);
    const newUser = this.generateDemoUser(roleCode);
    localStorage.setItem(this.userKey, JSON.stringify(newUser));
    return newUser;
  }

  getToken(): string | null {
    // Token is now in HTTP-only cookie, not accessible via JavaScript
    // This method kept for backward compatibility but returns null
    return null;
  }

  getStoredUser(): any | null {
    const userData = localStorage.getItem(this.userKey);
    if (!userData) return null;
    
    try {
      return JSON.parse(userData);
    } catch {
      return null;
    }
  }

  isAuthenticated(): boolean {
    // Check if user exists in localStorage (cookie auth)
    const user = this.getStoredUser();
    return !!user;
  }

  // Helper method to get CSRF token for state-changing requests
  getCSRFToken(): string | null {
    return localStorage.getItem('csrf_token');
  }
  
  // Helper method to get authorization headers (now includes CSRF token)
  getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    
    // Add CSRF token for state-changing requests
    const csrfToken = this.getCSRFToken();
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
      headers['X-Session-Id'] = this.getStoredUser()?.id || 'anonymous';
    }
    
    return headers;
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
