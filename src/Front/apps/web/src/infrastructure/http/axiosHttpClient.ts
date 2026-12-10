import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { toast } from "react-toastify";
import type { HttpRequestConfig, IHttpClient } from "@/core/interfaces/http";
import type { IStorageService } from "@/core/interfaces/storage";
import { STORAGE_KEYS } from "@/domain/constants";

export interface AxiosHttpClientOptions {
  baseURL?: string;
  timeout?: number;
  storage: IStorageService;
  onUnauthorized?: () => void;
}

/**
 * Concrete HTTP adapter using Axios.
 * Centralizes auth header injection, safe error handling, and 401 session cleanup.
 */
export class AxiosHttpClient implements IHttpClient {
  private readonly client: AxiosInstance;

  constructor(options: AxiosHttpClientOptions) {
    this.client = axios.create({
      baseURL: options.baseURL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000",
      headers: { "Content-Type": "application/json" },
      withCredentials: false,
      timeout: options.timeout ?? 12000,
    });

    this.client.interceptors.request.use(
      (config) => {
        const token = options.storage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        const status: number | undefined = error?.response?.status;
        const requestUrl: string = error?.config?.url ?? "";
        const isAuthEndpoint = requestUrl.includes("/users/login") || requestUrl.includes("/users/register");

        if (status === 401 && !isAuthEndpoint) {
          options.storage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
          options.storage.removeItem(STORAGE_KEYS.USER);
          options.storage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
          options.onUnauthorized?.();
        } else if (status === 503) {
          toast.error("Service temporarily unavailable. Please try again shortly.");
        }

        return Promise.reject(error);
      }
    );
  }

  private mapConfig(config?: HttpRequestConfig): AxiosRequestConfig | undefined {
    if (!config) return undefined;
    return {
      params: config.params,
      headers: config.headers,
      timeout: config.timeout,
    };
  }

  async get<T>(url: string, config?: HttpRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, this.mapConfig(config));
    return response.data;
  }

  async post<T, D = unknown>(url: string, data?: D, config?: HttpRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, this.mapConfig(config));
    return response.data;
  }

  async put<T, D = unknown>(url: string, data?: D, config?: HttpRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, this.mapConfig(config));
    return response.data;
  }

  async patch<T, D = unknown>(url: string, data?: D, config?: HttpRequestConfig): Promise<T> {
    const response = await this.client.patch<T>(url, data, this.mapConfig(config));
    return response.data;
  }

  async delete<T = void>(url: string, config?: HttpRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, this.mapConfig(config));
    return response.data;
  }
}
