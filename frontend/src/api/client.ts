import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { ApiError } from "../interfaces/apiError.int";

const BASE_URL = import.meta.env.VITE_API_URL ?? "/api";

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status ?? null;
    const data = error.response?.data;

    const message =
      (data as { message?: string })?.message ??
      error.message ??
      "Неизвестная ошибка";

    if (status === 401) {
      // localStorage.removeItem("token");
      // window.location.href = "/login";
    }

    const normalized: ApiError = { status, message, data };
    return Promise.reject(normalized);
  },
);
