// Base API configuration for QuickPrint services
export const API_CONFIG = {
  BASE_URL: 'https://prinkoutfrontend-8u3b.onrender.com',
  TIMEOUT: 10000, // 10 seconds
  HEADERS: {
    'Content-Type': 'application/json',
  },
};

// API Error types
export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

// Generic API response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: ApiError;
}

// Base API client with error handling
export class ApiClient {
  private static async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${API_CONFIG.BASE_URL}${endpoint}`;
      
      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

      const response = await fetch(url, {
        ...options,
        headers: {
          ...API_CONFIG.HEADERS,
          ...options.headers,
        },
        signal: controller.signal,
      });

      // Clear timeout if request completes successfully
      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: {
            message: data.message || `HTTP ${response.status}: ${response.statusText}`,
            status: response.status,
            code: data.code,
          },
        };
      }

      return {
        success: true,
        data,
        message: data.message,
      };
    } catch (error) {
      // Handle network errors, timeouts, etc.
      let errorMessage = 'Unknown error occurred';
      let errorCode = 'NETWORK_ERROR';

      if (error instanceof Error) {
        errorMessage = error.message;
        
        // Handle specific error types
        if (error.name === 'AbortError') {
          errorMessage = 'Request timeout';
          errorCode = 'TIMEOUT_ERROR';
        } else if (error.message.includes('fetch')) {
          errorCode = 'NETWORK_ERROR';
        }
      }
      
      return {
        success: false,
        error: {
          message: errorMessage,
          code: errorCode,
        },
      };
    }
  }

  static async get<T>(endpoint: string, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, {
      method: 'GET',
      headers,
    });
  }

  static async post<T>(
    endpoint: string,
    body?: any,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      headers,
    });
  }

  static async put<T>(
    endpoint: string,
    body?: any,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
      headers,
    });
  }

  static async delete<T>(endpoint: string, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, {
      method: 'DELETE',
      headers,
    });
  }
}