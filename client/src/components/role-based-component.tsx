import React, { ReactNode } from 'react';
import { useAuth } from '@/hooks/use-auth';

interface RoleBasedComponentProps {
  children: ReactNode;
  allowedRoles?: string[];
  requiredPermissions?: string[];
  fallback?: ReactNode;
  requireAll?: boolean; // If true, user must have ALL permissions, otherwise ANY permission
}

/**
 * RoleBasedComponent - A wrapper component that conditionally renders children
 * based on user roles and permissions.
 * 
 * Features:
 * - Role-based access control
 * - Permission-based access control
 * - Fallback content for unauthorized users
 * - Support for requiring all vs any permissions
 */
export function RoleBasedComponent({
  children,
  allowedRoles = [],
  requiredPermissions = [],
  fallback = null,
  requireAll = false
}: RoleBasedComponentProps) {
  const { user } = useAuth();

  // If no user is loaded, don't render anything
  if (!user) {
    return <>{fallback}</>;
  }

  // Check role-based access
  const hasRoleAccess = allowedRoles.length === 0 || allowedRoles.includes(user.role?.code || '');

  // Check permission-based access
  let hasPermissionAccess = true;
  if (requiredPermissions.length > 0) {
    const userPermissions = user.permissions || [];
    
    // If user has wildcard permission, they have access to everything
    if (userPermissions.includes('*')) {
      hasPermissionAccess = true;
    } else if (requireAll) {
      // User must have ALL required permissions
      hasPermissionAccess = requiredPermissions.every(permission => 
        userPermissions.includes(permission)
      );
    } else {
      // User must have at least ONE required permission
      hasPermissionAccess = requiredPermissions.some(permission => 
        userPermissions.includes(permission)
      );
    }
  }

  // Render children if user has both role and permission access
  if (hasRoleAccess && hasPermissionAccess) {
    return <>{children}</>;
  }

  // Otherwise render fallback
  return <>{fallback}</>;
}

/**
 * Hook for checking role-based access in components
 */
export function useRoleAccess() {
  const { user } = useAuth();

  const hasRole = (roles: string | string[]) => {
    if (!user) return false;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(user.role?.code || '');
  };

  const hasPermission = (permissions: string | string[], requireAll = false) => {
    if (!user) return false;
    const userPermissions = user.permissions || [];
    
    // Wildcard permission grants access to everything
    if (userPermissions.includes('*')) return true;
    
    const permissionArray = Array.isArray(permissions) ? permissions : [permissions];
    
    if (requireAll) {
      return permissionArray.every(permission => userPermissions.includes(permission));
    } else {
      return permissionArray.some(permission => userPermissions.includes(permission));
    }
  };

  const hasAnyRole = (roles: string[]) => hasRole(roles);
  const hasAllPermissions = (permissions: string[]) => hasPermission(permissions, true);

  return {
    user,
    hasRole,
    hasPermission,
    hasAnyRole,
    hasAllPermissions,
    isAuthenticated: !!user
  };
}

/**
 * Higher-order component for role-based access control
 */
export function withRoleAccess<T extends object>(
  Component: React.ComponentType<T>,
  allowedRoles: string[] = [],
  requiredPermissions: string[] = [],
  fallback?: ReactNode
) {
  return function RoleProtectedComponent(props: T) {
    return (
      <RoleBasedComponent
        allowedRoles={allowedRoles}
        requiredPermissions={requiredPermissions}
        fallback={fallback}
      >
        <Component {...props} />
      </RoleBasedComponent>
    );
  };
}

/**
 * Utility functions for role and permission checking
 */
export const RoleUtils = {
  // Check if role is at management level or above
  isManagementRole: (roleCode: string) => {
    const managementRoles = ['super-admin', 'org-admin', 'franchise-owner', 'district-manager', 'branch-manager'];
    return managementRoles.includes(roleCode);
  },

  // Check if role is operational level
  isOperationalRole: (roleCode: string) => {
    const operationalRoles = ['care-coordinator', 'caregiver'];
    return operationalRoles.includes(roleCode);
  },

  // Check if role is client-facing
  isClientRole: (roleCode: string) => {
    const clientRoles = ['family-member'];
    return clientRoles.includes(roleCode);
  },

  // Get role hierarchy level (lower number = higher authority)
  getRoleLevel: (roleCode: string) => {
    const roleLevels: Record<string, number> = {
      'super-admin': 1,
      'org-admin': 2,
      'franchise-owner': 3,
      'district-manager': 4,
      'branch-manager': 5,
      'care-coordinator': 6,
      'caregiver': 7,
      'family-member': 8
    };
    return roleLevels[roleCode] || 99;
  },

  // Check if user can manage another user based on role hierarchy
  canManageUser: (managerRole: string, targetRole: string) => {
    return RoleUtils.getRoleLevel(managerRole) < RoleUtils.getRoleLevel(targetRole);
  }
};