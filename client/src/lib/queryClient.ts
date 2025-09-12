import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };
  
  // Always add demo role header for demo mode support
  const role = localStorage.getItem('demo_role') || 'district-manager';
  headers['X-Demo-Role'] = role;
  
  // Add CSRF token for state-changing requests
  if (method !== 'GET' && method !== 'HEAD') {
    // First ensure we have authentication by calling /api/auth/me
    try {
      const authRes = await fetch('/api/auth/me', {
        credentials: 'include',
        headers: { 'X-Demo-Role': role }
      });
      
      if (authRes.ok) {
        const userData = await authRes.json();
        localStorage.setItem('careconnect_user', JSON.stringify(userData));
      }
    } catch (error) {
      console.warn('Authentication check failed:', error);
    }
    
    // Always fetch a fresh CSRF token for POST requests to avoid expiry issues
    let csrfToken: string | null = null;
    
    try {
      const tokenRes = await fetch('/api/auth/csrf-token', {
        credentials: 'include',
        headers: { 'X-Demo-Role': role }
      });
      if (tokenRes.ok) {
        const tokenData = await tokenRes.json();
        csrfToken = tokenData.csrfToken;
        localStorage.setItem('csrf_token', csrfToken);
      }
    } catch (error) {
      console.warn('Failed to fetch CSRF token:', error);
      // Fall back to stored token if fetch fails
      csrfToken = localStorage.getItem('csrf_token');
    }
    
    if (csrfToken) {
      headers['x-csrf-token'] = csrfToken;
    }
  }

  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include", // Important: includes HTTP-only cookies
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include", // Important: includes HTTP-only cookies
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
