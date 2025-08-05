import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  // Check if there's a role parameter in the URL
  const urlParams = new URLSearchParams(window.location.search);
  const roleParam = urlParams.get('role');
  
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/user", roleParam],
    queryFn: async () => {
      const url = roleParam ? `/api/auth/user?role=${roleParam}` : '/api/auth/user';
      const response = await fetch(url, {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    retry: false,
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}