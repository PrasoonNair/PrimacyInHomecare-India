import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { storage } from '../storage';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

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
      'review_care_plans',
      'view_district_analytics'
    ]
  },
  BRANCH_MANAGER: {
    code: 'branch-manager',
    level: 5,
    permissions: [
      'manage_branch_staff',
      'manage_clients',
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
      'view_client_reports'
    ]
  },
  CAREGIVER: {
    code: 'caregiver',
    level: 7,
    permissions: [
      'view_assigned_clients',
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

// Extend Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

// Authentication middleware
export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid or inactive user' });
    }

    // Get user's role
    if (!user.roleId) {
      return res.status(401).json({ error: 'User role not assigned' });
    }
    
    const role = await storage.getRole(user.roleId);
    if (!role) {
      return res.status(401).json({ error: 'User role not found' });
    }

    req.user = {
      ...user,
      role,
      permissions: role.permissions || []
    };
    
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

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

// Scope-based data filtering middleware
export const scopeData = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next();
  }

  // Add scope filters based on user's role and assignments
  req.query = req.query || {};
  
  switch (req.user.role.code) {
    case 'franchise-owner':
      req.query.franchiseId = req.user.franchiseId;
      break;
    case 'district-manager':
      req.query.districtId = req.user.districtId;
      break;
    case 'branch-manager':
      req.query.branchId = req.user.branchId;
      break;
    case 'caregiver':
      req.query.staffId = req.user.id;
      break;
    case 'family-member':
      req.query.familyMemberId = req.user.id;
      break;
  }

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
            
            hasAccess = (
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
          const staffUser = await storage.getUser(staffMember.userId);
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

// Audit logging middleware
export const auditLog = (action: string, entity: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalSend = res.json;
    
    res.json = function(data: any) {
      if (res.statusCode < 400 && data) {
        storage.createAuditLog({
          actorId: req.user?.id,
          action,
          entity,
          entityId: data.id || req.params.id,
          after: data,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        }).catch(console.error);
      }
      return originalSend.call(this, data);
    };
    
    next();
  };
};