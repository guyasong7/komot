import axios, { AxiosInstance, AxiosError } from "axios";
import Cookies from "js-cookie";
import type { AuthResponse, PaginatedResponse, ApiError } from "@/types/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.komot.online";

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
    });

    // Request interceptor - attach access token
    this.client.interceptors.request.use(
      (config) => {
        const token = Cookies.get("access_token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle token refresh on 401
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = Cookies.get("refresh_token");
            if (!refreshToken) {
              throw new Error("No refresh token");
            }

            const { data } = await axios.post<{ access: string }>(
              `${API_URL}/api/auth/token/refresh/`,
              { refresh: refreshToken }
            );

            Cookies.set("access_token", data.access, { expires: 1 });
            originalRequest.headers.Authorization = `Bearer ${data.access}`;

            return this.client(originalRequest);
          } catch (refreshError) {
            // Refresh failed - clear tokens and redirect to login
            Cookies.remove("access_token");
            Cookies.remove("refresh_token");
            if (typeof window !== "undefined") {
              window.location.href = "/auth/login";
            }
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Generic request methods
  async get<T>(url: string, params?: Record<string, any>): Promise<T> {
    const response = await this.client.get<T>(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.post<T>(url, data);
    return response.data;
  }

  async patch<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.patch<T>(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.put<T>(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<T>(url);
    return response.data;
  }

  // File upload helper
  async upload<T>(url: string, formData: FormData): Promise<T> {
    const response = await this.client.post<T>(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  }

  // Auth helpers
  setTokens(access: string, refresh: string) {
    Cookies.set("access_token", access, { expires: 1 }); // 1 day
    Cookies.set("refresh_token", refresh, { expires: 7 }); // 7 days
  }

  clearTokens() {
    Cookies.remove("access_token");
    Cookies.remove("refresh_token");
  }

  isAuthenticated(): boolean {
    return !!Cookies.get("access_token");
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Extract error message from API error
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError;
    return apiError?.detail || error.message || "An error occurred";
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "An unknown error occurred";
}
