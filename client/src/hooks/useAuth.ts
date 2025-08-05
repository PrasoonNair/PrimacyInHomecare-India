import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  // TEMPORARY: Bypass authentication for testing
  const mockUser = {
    id: "temp-user-id",
    email: "test@mycaresteam.in", 
    username: "temp_user",
    role: "general_manager" as const,
    district: null,
    authMethod: "temp" as const
  };

  // Override role based on URL path for testing different dashboards
  const path = window.location.pathname;
  if (path.includes('admin')) mockUser.role = 'administrator';
  else if (path.includes('implementor')) mockUser.role = 'implementor';
  else if (path.includes('care')) mockUser.role = 'care_team_member';
  else if (path.includes('client')) mockUser.role = 'client';
  else if (path.includes('family')) mockUser.role = 'family_member';
  else if (path.includes('hr')) mockUser.role = 'hr';
  else if (path.includes('finance')) mockUser.role = 'finance';

  return {
    user: mockUser,
    isLoading: false,
    isAuthenticated: true,
  };
}