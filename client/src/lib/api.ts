import { authService } from "./auth";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public statusText: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    let errorMessage = res.statusText;
    
    try {
      const errorData = await res.json();
      errorMessage = errorData.error || errorData.message || errorMessage;
    } catch {
      // If response is not JSON, use status text
      const text = await res.text();
      errorMessage = text || errorMessage;
    }
    
    throw new ApiError(errorMessage, res.status, res.statusText);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown,
  additionalHeaders?: Record<string, string>
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...authService.getAuthHeaders(),
    ...additionalHeaders
  };

  const config: RequestInit = {
    method,
    headers,
    credentials: "include"
  };

  if (data && (method === "POST" || method === "PUT" || method === "PATCH")) {
    config.body = JSON.stringify(data);
  }

  try {
    const res = await fetch(url, config);
    await throwIfResNotOk(res);
    return res;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // Token is invalid, logout user
      authService.logout();
      window.location.reload();
    }
    throw error;
  }
}

// Utility functions for common HTTP methods
export const api = {
  get: (url: string) => apiRequest("GET", url),
  post: (url: string, data?: unknown) => apiRequest("POST", url, data),
  put: (url: string, data?: unknown) => apiRequest("PUT", url, data),
  patch: (url: string, data?: unknown) => apiRequest("PATCH", url, data),
  delete: (url: string) => apiRequest("DELETE", url),
};

// Helper function for handling API responses with proper error handling
export async function handleApiResponse<T>(
  apiCall: () => Promise<Response>
): Promise<T> {
  try {
    const response = await apiCall();
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError("Network error occurred", 0, "Network Error");
  }
}

// Helper function for file upload with progress tracking
export async function uploadFile(
  url: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    
    if (onProgress) {
      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          onProgress(progress);
        }
      });
    }
    
    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(new Response(xhr.responseText, { status: xhr.status }));
      } else {
        reject(new ApiError(xhr.statusText, xhr.status, xhr.statusText));
      }
    });
    
    xhr.addEventListener("error", () => {
      reject(new ApiError("Upload failed", 0, "Network Error"));
    });
    
    const formData = new FormData();
    formData.append("file", file);
    
    xhr.open("POST", url);
    
    // Add auth headers
    const authHeaders = authService.getAuthHeaders();
    Object.entries(authHeaders).forEach(([key, value]) => {
      xhr.setRequestHeader(key, value);
    });
    
    xhr.send(formData);
  });
}
