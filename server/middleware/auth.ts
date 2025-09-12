import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { storage } from '../storage';
import { DEMO_UUIDS } from '../demo-constants';

// Lazy validation and caching of JWT_SECRET
let _cachedJwtSecret: string | null = null;

export function getJwtSecret(): string {
  if (_cachedJwtSecret) {
    return _cachedJwtSecret;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('❌ SECURITY ERROR: JWT_SECRET environment variable is required but not set. Please set a strong JWT_SECRET in your environment variables.');
  }
  if (secret.length < 32) {
    throw new Error(`❌ SECURITY ERROR: JWT_SECRET must be at least 32 characters long. Current length: ${secret.length}. Please use a cryptographically strong secret (recommended: 64+ characters).`);
  }
  if (secret === 'your-secret-key' || secret === 'change-me' || secret === 'default') {
    console.warn('⚠️  WARNING: JWT_SECRET uses a default value - not recommended for production');
  }
  
  _cachedJwtSecret = secret;
  console.log('✅ JWT_SECRET validation passed');
  return secret;
}

// Define role hierarchy and permissions
export const ROLES = {
  SUPER_ADMIN: {
    code: 'super-admin',
    level: 1,
    permissions: ['*'] // All permissions
  },
  ORGANIZATION_ADMIN: {
    code: 'org-admin',
    level: 2,
    permissions: [
      'manage_franchises',
      'view_all_reports',
      'manage_kpis',
      'manage_workflows',
      'manage_forms',
      'view_analytics'
    ]
  },
  FRANCHISE_OWNER: {
    code: 'franchise-owner',
    level: 3,
    permissions: [
      'manage_districts',
      'view_franchise_reports',
      'manage_franchise_staff',
      'approve_care_plans',
      'view_franchise_analytics'
    ]
  },
  DISTRICT_MANAGER: {
    code: 'district-manager',
    level: 4,
    permissions: [
      'manage_branches',
      'view_district_reports',
      'manage_district_staff',
      'WRITE_STAFF',
      'MANAGE_STAFF',
      'review_care_plans',
      'view_district_analytics',
      'VIEW_ANALYTICS',  // Added for business intelligence dashboard access
      'manage_clients',
      'view_assigned_clients',
      'READ_CLIENTS',    // Added for client detail access
      'view_family_member_data',
      'manage_rosters',
      'view_rosters'
    ]
  },
  BRANCH_MANAGER: {
    code: 'branch-manager',
    level: 5,
    permissions: [
      'manage_branch_staff',
      'manage_clients',
      'READ_CLIENTS',
      'manage_rosters',
      'create_care_plans',
      'view_branch_reports'
    ]
  },
  CARE_COORDINATOR: {
    code: 'care-coordinator',
    level: 6,
    permissions: [
      'manage_assessments',
      'create_care_plans',
      'manage_rosters',
      'READ_CLIENTS',
      'view_client_reports'
    ]
  },
  CAREGIVER: {
    code: 'caregiver',
    level: 7,
    permissions: [
      'view_assigned_clients',
      'READ_CLIENTS',
      'create_care_notes',
      'view_rosters',
      'update_timesheets'
    ]
  },
  FAMILY_MEMBER: {
    code: 'family-member',
    level: 8,
    permissions: [
      'view_family_member_data',
      'view_care_plans',
      'view_invoices'
    ]
  }
};

// Enhanced user interface with hierarchy
export interface UserWithHierarchy {
  id: string;
  username: string;
  fullName: string;
  email: string;
  roleId: string;
  isActive: boolean;
  lastLoginAt: Date;
  createdAt: Date;
  updatedAt: Date;
  role: {
    id: string;
    code: string;
    name: string;
    permissions: string[];
    level: number;
  };
  permissions: string[];
  level: number;
  organizationId?: string;
  franchiseId?: string;
  districtId?: string;
  branchId?: string;
  clientId?: string;
  familyMemberId?: string;
  staffId?: string;
}

// Extend Request type to include user and filters
declare global {
  namespace Express {
    interface Request {
      user: UserWithHierarchy;
      filters?: Record<string, any>;
    }
  }
}

// SECURITY HARDENED authentication middleware - NO DEMO FALLBACKS
// All demo mode fallbacks removed per security architecture requirements
export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  // Security logging for auth attempts in production
  if (isProduction) {
    const { logSecurityEvent } = await import('./security');
    logSecurityEvent('AUTH_ATTEMPT', {
      path: req.path,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
  }

  try {
    // First, try to get token from secure HTTP-only cookie
    let token = req.cookies?.auth_token;
    
    // Fallback to Authorization header for backwards compatibility (temporary)
    if (!token) {
      const authHeader = req.headers.authorization;
      token = authHeader && authHeader.split(' ')[1];
    }

    // SECURITY FIX: ALWAYS require valid token - no demo fallbacks
    if (!token) {
      return res.status(401).json({ 
        error: 'Authentication required', 
        code: 'NO_TOKEN' 
      });
    }

    // SECURITY FIX: Reject explicit demo tokens 
    if (token === 'test-token-auto-login' || token === 'demo-token') {
      return res.status(401).json({ 
        error: 'Invalid token', 
        code: 'DEMO_TOKEN_REJECTED' 
      });
    }

    // Validate JWT token format before verification
    // JWT tokens have 3 parts separated by dots: header.payload.signature
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      return res.status(401).json({ 
        error: 'Invalid token format', 
        code: 'INVALID_TOKEN_FORMAT' 
      });
    }

    // SECURITY FIX: Enforce jwt.verify() without fallbacks
    const decoded = jwt.verify(token, getJwtSecret()) as any;
    
    // Validate decoded token structure
    if (!decoded.userId) {
      return res.status(401).json({ 
        error: 'Invalid token payload', 
        code: 'INVALID_TOKEN_PAYLOAD' 
      });
    }
    
    // Fetch user from database with role and permissions
    const user = await getUserWithRole(decoded.userId);
    
    // SECURITY FIX: ALWAYS reject if user not found - no demo fallbacks
    if (!user) {
      if (isProduction) {
        const { logSecurityEvent } = await import('./security');
        logSecurityEvent('AUTH_USER_NOT_FOUND', {
          userId: decoded.userId,
          ip: req.ip,
          userAgent: req.get('User-Agent')
        });
      }
      return res.status(401).json({ 
        error: 'Invalid credentials', 
        code: 'USER_NOT_FOUND' 
      });
    }
    
    // Check if user account is active
    if (!user.isActive) {
      if (isProduction) {
        const { logSecurityEvent } = await import('./security');
        logSecurityEvent('AUTH_INACTIVE_USER', {
          userId: user.id,
          ip: req.ip,
          userAgent: req.get('User-Agent')
        });
      }
      return res.status(401).json({ error: 'User account is inactive' });
    }

    // Update last login time
    await updateLastLogin(user.id);

    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    
    // SECURITY FIX: ALWAYS deny access on any auth error - no demo fallbacks
    if (isProduction) {
      const { logSecurityEvent } = await import('./security');
      logSecurityEvent('AUTH_ERROR', {
        error: error instanceof Error ? error.message : String(error),
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path
      });
    }
    return res.status(401).json({ 
      error: 'Authentication failed', 
      code: 'AUTH_ERROR' 
    });
  }
};

// Demo user generator - ONLY when demo mode is explicitly enabled
// Uses proper UUIDs from demo-constants.ts to ensure database compatibility
function generateDemoUUID(roleCode: string): string {
  const roleToUUID: { [key: string]: string } = {
    'super-admin': DEMO_UUIDS.USER_SUPER_ADMIN,
    'org-admin': DEMO_UUIDS.USER_ORG_ADMIN,
    'franchise-owner': DEMO_UUIDS.USER_FRANCHISE_OWNER,
    'district-manager': DEMO_UUIDS.USER_DISTRICT_MANAGER,
    'branch-manager': DEMO_UUIDS.USER_BRANCH_MANAGER,
    'care-coordinator': DEMO_UUIDS.USER_CARE_COORDINATOR,
    'caregiver': DEMO_UUIDS.USER_CAREGIVER,
    'family-member': DEMO_UUIDS.USER_FAMILY_MEMBER
  };
  return roleToUUID[roleCode] || DEMO_UUIDS.USER_DISTRICT_MANAGER;
}

export function getDemoUser(roleCode: string): UserWithHierarchy {
  // SECURITY CHECK: Only allow demo users when DEMO_MODE is explicitly enabled
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== 'true') {
    throw new Error('Demo users are not allowed in production environment without explicit DEMO_MODE=true');
  }
  const roleConfig = Object.values(ROLES).find(r => r.code === roleCode) || ROLES.DISTRICT_MANAGER;
  
  const baseUser = {
    id: generateDemoUUID(roleCode), // Use proper UUID format for database compatibility
    username: `${roleCode}@demo.com`,
    fullName: `Demo ${roleConfig.code.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} User`,
    email: `${roleCode}@demo.com`,
    roleId: roleCode,
    isActive: true,
    lastLoginAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    role: {
      id: roleCode,
      code: roleCode,
      name: roleConfig.code.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      permissions: roleConfig.permissions,
      level: roleConfig.level
    },
    permissions: roleConfig.permissions,
    level: roleConfig.level
  };

  // Add hierarchical assignments based on role with realistic IDs
  switch (roleCode) {
    case 'super-admin':
      return { 
        ...baseUser, 
        organizationId: DEMO_UUIDS.ORGANIZATION_1,
        fullName: 'System Administrator'
      };
    case 'org-admin':
      return { 
        ...baseUser, 
        organizationId: DEMO_UUIDS.ORGANIZATION_1,
        fullName: 'Organization Administrator'
      };
    case 'franchise-owner':
      return { 
        ...baseUser, 
        organizationId: DEMO_UUIDS.ORGANIZATION_1, 
        franchiseId: DEMO_UUIDS.FRANCHISE_1,
        fullName: 'Franchise Owner - Mumbai Region'
      };
    case 'district-manager':
      return { 
        ...baseUser, 
        organizationId: DEMO_UUIDS.ORGANIZATION_1, 
        franchiseId: DEMO_UUIDS.FRANCHISE_1, 
        districtId: DEMO_UUIDS.DISTRICT_1,
        fullName: 'District Manager - Mumbai Central'
      };
    case 'branch-manager':
      return { 
        ...baseUser, 
        organizationId: DEMO_UUIDS.ORGANIZATION_1, 
        franchiseId: DEMO_UUIDS.FRANCHISE_1, 
        districtId: DEMO_UUIDS.DISTRICT_1, 
        branchId: DEMO_UUIDS.BRANCH_1,
        fullName: 'Branch Manager - Bandra Branch'
      };
    case 'care-coordinator':
      return { 
        ...baseUser, 
        organizationId: DEMO_UUIDS.ORGANIZATION_1, 
        franchiseId: DEMO_UUIDS.FRANCHISE_1, 
        districtId: DEMO_UUIDS.DISTRICT_1, 
        branchId: DEMO_UUIDS.BRANCH_1,
        fullName: 'Care Coordinator - Bandra Team'
      };
    case 'caregiver':
      return { 
        ...baseUser, 
        organizationId: DEMO_UUIDS.ORGANIZATION_1, 
        franchiseId: DEMO_UUIDS.FRANCHISE_1, 
        districtId: DEMO_UUIDS.DISTRICT_1, 
        branchId: DEMO_UUIDS.BRANCH_1,
        staffId: DEMO_UUIDS.STAFF_CAREGIVER_1,
        fullName: 'Senior Caregiver - Priya Sharma'
      };
    case 'family-member':
      return { 
        ...baseUser, 
        organizationId: DEMO_UUIDS.ORGANIZATION_1, 
        franchiseId: DEMO_UUIDS.FRANCHISE_1, 
        districtId: DEMO_UUIDS.DISTRICT_1, 
        branchId: DEMO_UUIDS.BRANCH_1,
        clientId: DEMO_UUIDS.CLIENT_1,
        familyMemberId: 'family-member-1',
        fullName: 'Family Member - Raj Patel'
      };
    default:
      return baseUser;
  }
}

// Helper function to check if role switching is allowed
export function canSwitchToRole(currentRole: string, targetRole: string): boolean {
  const currentRoleConfig = Object.values(ROLES).find(r => r.code === currentRole);
  const targetRoleConfig = Object.values(ROLES).find(r => r.code === targetRole);
  
  if (!currentRoleConfig || !targetRoleConfig) {
    return false;
  }
  
  // Super admin can switch to any role
  if (currentRole === 'super-admin') {
    return true;
  }
  
  // Users can switch to roles at their level or below
  return currentRoleConfig.level <= targetRoleConfig.level;
}

// Helper function to get user permissions based on role and context
export function getUserPermissions(user: any): string[] {
  if (!user || !user.role) {
    return [];
  }
  
  let permissions = [...user.role.permissions];
  
  // Add contextual permissions based on user's assignments
  if (user.franchiseId) {
    permissions.push('view_franchise_data');
  }
  if (user.districtId) {
    permissions.push('view_district_data');
  }
  if (user.branchId) {
    permissions.push('view_branch_data');
  }
  
  return permissions;
}

// Helper functions for safe query parameter conversion
export function parseQueryString(value: any, defaultValue: string): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value) && value.length > 0) return value[0];
  return defaultValue;
}

export function parseQueryNumber(value: any, defaultValue: number): number {
  const parsed = parseInt(parseQueryString(value, String(defaultValue)), 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

// Error handling helper
export function isError(error: unknown): error is Error {
  return error instanceof Error;
}

export function getErrorMessage(error: unknown): string {
  if (isError(error)) return error.message;
  return String(error);
}

// SECURITY HARDENED: Strict authentication with NO demo fallbacks
// This function enforces proper authentication and NEVER returns demo users to prevent bypass
async function getUserWithRole(userId: string): Promise<UserWithHierarchy | null> {
  // SECURITY FIX: NEVER return demo users from this function
  // Demo users should only be created via explicit demo login routes with proper validation
  // This prevents authentication bypass vulnerabilities
  
  try {
    // In production: Query actual user database with proper joins
    // Example: SELECT u.*, r.* FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?
    const user = await storage.getUserWithRole(userId);
    
    if (!user) {
      // SECURITY: Always return null when user not found - no fallbacks
      return null;
    }
    
    // Validate user has required fields for security
    if (!user.id || !user.role || !user.role.code) {
      console.error(`SECURITY: Invalid user data structure for userId: ${userId}`);
      return null;
    }
    
    return user;
  } catch (error) {
    console.error(`SECURITY: Database error in getUserWithRole for userId ${userId}:`, error);
    // SECURITY: On database error, deny access rather than fallback
    return null;
  }
}

async function updateLastLogin(userId: string) {
  // Mock implementation - replace with actual database update
  // This would update the user's lastLoginAt timestamp
  return;
}

// Role-based authorization middleware
export const authorize = (requiredPermissions: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Super admin has all permissions
    if (req.user.role.code === 'super-admin') {
      return next();
    }

    // Check if user has any of the required permissions
    const userPermissions = req.user.permissions || [];
    const hasPermission = requiredPermissions.some(permission => 
      userPermissions.includes(permission) || userPermissions.includes('*')
    );

    if (!hasPermission) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        required: requiredPermissions,
        userRole: req.user.role.code
      });
    }

    next();
  };
};

// Enhanced scope-based data filtering middleware with comprehensive role support
export const scopeData = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next();
  }

  // Initialize query filters
  req.query = req.query || {};
  req.filters = req.filters || {};
  
  // Apply role-based data scoping
  switch (req.user.role.code) {
    case 'super-admin':
      // Super admin can see everything - no filters applied
      break;
      
    case 'org-admin':
      // Organization admin can see all data within their organization
      if (req.user.organizationId) {
        req.filters.organizationId = req.user.organizationId;
      }
      break;
      
    case 'franchise-owner':
      // Franchise owner can see all data within their franchise
      if (req.user.franchiseId) {
        req.filters.franchiseId = req.user.franchiseId;
        req.query.franchiseId = req.user.franchiseId;
      }
      break;
      
    case 'district-manager':
      // District manager can see all data within their district
      if (req.user.districtId) {
        req.filters.districtId = req.user.districtId;
        req.query.districtId = req.user.districtId;
      }
      // Also include franchise context for hierarchical queries
      if (req.user.franchiseId) {
        req.filters.franchiseId = req.user.franchiseId;
      }
      break;
      
    case 'branch-manager':
      // Branch manager can see all data within their branch
      if (req.user.branchId) {
        req.filters.branchId = req.user.branchId;
        req.query.branchId = req.user.branchId;
      }
      // Include hierarchical context
      if (req.user.districtId) {
        req.filters.districtId = req.user.districtId;
      }
      if (req.user.franchiseId) {
        req.filters.franchiseId = req.user.franchiseId;
      }
      break;
      
    case 'care-coordinator':
      // Care coordinator can see clients and staff within their branch
      if (req.user.branchId) {
        req.filters.branchId = req.user.branchId;
        req.query.branchId = req.user.branchId;
      }
      // Can also see assessments and care plans they're involved with
      req.filters.coordinatorId = req.user.id;
      break;
      
    case 'caregiver':
      // Caregiver can only see their assigned clients and their own data
      req.filters.staffId = req.user.id;
      req.filters.caregiverId = req.user.id;
      req.query.staffId = req.user.id;
      // Include branch context for roster management
      if (req.user.branchId) {
        req.filters.branchId = req.user.branchId;
      }
      break;
      
    case 'family-member':
      // Family member can only see data related to their family clients
      if (req.user.clientId) {
        req.filters.clientId = req.user.clientId;
        req.query.clientId = req.user.clientId;
      }
      if (req.user.familyMemberId) {
        req.filters.familyMemberId = req.user.familyMemberId;
        req.query.familyMemberId = req.user.familyMemberId;
      }
      break;
  }

  // Add user context for audit and tracking
  req.filters.requestingUserId = req.user.id;
  req.filters.requestingUserRole = req.user.role.code;
  req.filters.requestingUserLevel = req.user.level;

  next();
};

// Check if user has access to specific entity
export const checkEntityAccess = (entityType: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const entityId = req.params.id;
    if (!entityId) {
      return next();
    }

    // Super admin can access everything
    if (req.user.role.code === 'super-admin') {
      return next();
    }

    let hasAccess = false;

    switch (entityType) {
      case 'client':
        const client = await storage.getClient(entityId);
        if (!client) {
          return res.status(404).json({ error: 'Client not found' });
        }
        
        // Check if user has access based on hierarchy
        // Client is assigned to a branch, check the branch's hierarchy
        if (client.branchId) {
          const branch = await storage.getBranch(client.branchId);
          if (branch) {
            const district = branch.districtId ? await storage.getDistrict(branch.districtId) : null;
            const franchise = district && district.franchiseId ? await storage.getFranchise(district.franchiseId) : null;
            
            hasAccess = Boolean(
              (req.user.franchiseId && franchise && franchise.id === req.user.franchiseId) ||
              (req.user.districtId && district && district.id === req.user.districtId) ||
              (req.user.branchId && branch.id === req.user.branchId)
            );
          }
        }
        break;

      case 'staff':
        const staffMember = await storage.getStaffByUserId(entityId);
        if (!staffMember) {
          // Try to get user directly
          const user = await storage.getUser(entityId);
          if (user) {
            hasAccess = (
              (req.user.franchiseId && user.franchiseId === req.user.franchiseId) ||
              (req.user.districtId && user.districtId === req.user.districtId) ||
              (req.user.branchId && user.branchId === req.user.branchId) ||
              (user.id === req.user.id)
            );
          }
        } else {
          const staffUser = staffMember.userId ? await storage.getUser(staffMember.userId) : null;
          if (staffUser) {
            hasAccess = (
              (req.user.franchiseId && staffUser.franchiseId === req.user.franchiseId) ||
              (req.user.districtId && staffUser.districtId === req.user.districtId) ||
              (req.user.branchId && staffUser.branchId === req.user.branchId) ||
              (staffMember.userId === req.user.id)
            );
          }
        }
        break;

      case 'franchise':
        hasAccess = req.user.franchiseId === entityId || req.user.role.level <= 2;
        break;

      case 'district':
        hasAccess = req.user.districtId === entityId || req.user.role.level <= 3;
        break;

      case 'branch':
        hasAccess = req.user.branchId === entityId || req.user.role.level <= 4;
        break;
    }

    if (!hasAccess) {
      return res.status(403).json({ 
        error: 'Access denied',
        entityType,
        entityId
      });
    }

    next();
  };
};

// SECURITY FIX: Demo Mode Guard Middleware with ESM-only logging
export const demoModeGuard = async (req: Request, res: Response, next: NextFunction) => {
  if (process.env.DEMO_MODE !== 'true') {
    console.error(`🚨 SECURITY VIOLATION: Demo operation attempted in production mode - ${req.method} ${req.path}`);
    
    // SECURITY FIX: Use dynamic import instead of require() for ESM compatibility
    try {
      const { logSecurityEvent } = await import('./security');
      logSecurityEvent('DEMO_MODE_VIOLATION', {
        path: req.path,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        user: req.user?.id || 'anonymous'
      });
    } catch (error) {
      console.error('Failed to log security event:', error);
    }
    
    return res.status(403).json({ 
      error: 'Demo operations not allowed in production',
      code: 'DEMO_MODE_REQUIRED'
    });
  }
  next();
};

// Enhanced audit logging middleware with proper before-state capture
export const auditLog = (action: string, entity: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalSend = res.json;
    
    // Store original data for 'before' snapshot on UPDATE/DELETE operations
    let beforeData: any = null;
    if ((action === 'UPDATE' || action === 'DELETE') && req.params.id) {
      try {
        // CRITICAL SECURITY FIX: Capture actual before state for audit compliance
        const entityId = req.params.id;
        
        switch (entity) {
          case 'client':
            beforeData = await storage.getClient(entityId);
            break;
          case 'staff_compliance':
          case 'staffCompliance':
            const compliance = await storage.getStaffCompliance(entityId);
            beforeData = compliance.length > 0 ? compliance[0] : null;
            break;
          case 'care_plan':
          case 'carePlan':
            beforeData = await storage.getCarePlan(entityId);
            break;
          case 'roster':
            beforeData = await storage.getRoster(entityId);
            break;
          case 'staff':
            beforeData = await storage.getStaff(entityId);
            break;
          case 'user':
            beforeData = await storage.getUser(entityId);
            break;
          case 'incident':
            beforeData = await storage.getIncident(entityId);
            break;
          case 'email_campaign':
            beforeData = await storage.getEmailCampaign(entityId);
            break;
          default:
            console.warn(`⚠️  Audit: No before-state handler for entity type '${entity}' - audit may be incomplete`);
        }
      } catch (error: any) {
        console.error(`Failed to capture before state for ${entity} ${req.params.id}:`, error.message);
        // Continue execution - before-state failure shouldn't break the API
        // But we should still audit with null before state for accountability
      }
    }
    
    res.json = function(data: any) {
      // Only log audit for successful operations
      if (res.statusCode < 400 && req.user && req.user.id) {
        const auditEntry = {
          actorId: req.user.id,
          action,
          entity,
          entityId: data?.id || req.params.id || 'unknown',
          before: beforeData,
          after: action !== 'DELETE' ? data : null,
          ipAddress: req.ip || req.connection?.remoteAddress || '',
          userAgent: req.get('User-Agent') || ''
        };
        
        // SECURITY FIX: ESM-only audit logging with proper error handling
        storage.createAuditLog(auditEntry).catch(async (error: Error) => {
          console.error(`Audit logging failed for ${action} ${entity}:`, error.message);
          
          // Enhanced audit logging failure tracking for HIPAA compliance
          try {
            const { logSecurityEvent } = await import('./security');
            logSecurityEvent('AUDIT_LOG_FAILURE', {
              action,
              entity,
              entityId: auditEntry.entityId,
              actorId: auditEntry.actorId,
              error: error.message,
              timestamp: new Date().toISOString()
            });
          } catch (importError) {
            console.error('Failed to log audit failure event:', importError);
          }
          
          // Continue execution - audit failure shouldn't break the API
        });
        
        console.log(`✅ Audit: ${req.user.username || req.user.id} performed ${action} on ${entity} (${auditEntry.entityId}) - Before state: ${beforeData ? 'captured' : 'none'}`);
      } else if (!req.user) {
        console.warn(`⚠️  Audit skipped - no user context for ${action} ${entity}`);
      }
      return originalSend.call(this, data);
    };
    
    next();
  };
};