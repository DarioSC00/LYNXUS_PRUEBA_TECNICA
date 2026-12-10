/**
 * Dependency Inversion Principle (DIP):
 * High-level repositories depend on this HTTP client abstraction rather than
 * coupling directly to Axios or Fetch.
 */

export interface HttpRequestConfig {
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  timeout?: number;
}

export interface IHttpClient {
  get<T>(url: string, config?: HttpRequestConfig): Promise<T>;
  post<T, D = unknown>(url: string, data?: D, config?: HttpRequestConfig): Promise<T>;
  put<T, D = unknown>(url: string, data?: D, config?: HttpRequestConfig): Promise<T>;
  patch<T, D = unknown>(url: string, data?: D, config?: HttpRequestConfig): Promise<T>;
  delete<T = void>(url: string, config?: HttpRequestConfig): Promise<T>;
}
