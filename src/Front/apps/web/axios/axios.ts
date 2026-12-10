import axios from "axios";
import { toast } from "react-toastify";

/**
 * Legacy shared Axios instance kept for backwards compatibility.
 * New modules should depend on IHttpClient via ServiceProvider (DIP).
 */
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
  headers: { "Content-Type": "application/json" },
  withCredentials: false,
  timeout: 12000,
});

api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined" && config.headers) {
      const token = window.localStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 503) {
      toast.error("Service temporarily unavailable. Please try again later.");
    }
    return Promise.reject(error);
  }
);

export default api;
