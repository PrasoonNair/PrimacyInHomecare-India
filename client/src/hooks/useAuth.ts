import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  // Check if there's a role parameter in the URL
  const urlParams = new URLSearchParams(window.location.search);
  const roleParam = urlParams.get('role');
  
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/user", roleParam],
    queryFn: async () => {
      const url = roleParam ? `/api/auth/user?role=${roleParam}` : '/api/auth/user';
      console.log('useAuth: Fetching user data from:', url);
      
      const response = await fetch(url, {
        credentials: 'include'
      });
      
      console.log('useAuth: Response status:', response.status);
      console.log('useAuth: Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        console.log('useAuth: Auth failed with status:', response.status);
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      
      const userData = await response.json();
      console.log('useAuth: User data received:', userData);
      return userData;
    },
    retry: false,
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}