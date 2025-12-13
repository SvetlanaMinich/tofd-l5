import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { ApiError } from "../types/api.types";

const API_URL = "http://localhost:3000";

// Глобальная функция для обработки 401 ошибок
let onUnauthorized: (() => void) | null = null;
let isProcessingMutation = false; // Флаг для отслеживания активных мутаций

export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

export const setProcessingMutation = (value: boolean) => {
  isProcessingMutation = value;
};

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - добавляем JWT токен
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.warn("No token found for request:", config.url);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - обработка ошибок
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response) {
      const { status, data } = error.response;

      // 401 - неавторизован, вызываем обработчик если он установлен
      if (status === 401) {
        const currentPath = window.location.pathname;
        const requestUrl = error.config?.url || "unknown";
        const hasAuthHeader = error.config?.headers?.Authorization;
        const isMutationRequest =
          error.config?.method === "post" ||
          error.config?.method === "put" ||
          error.config?.method === "delete";

        console.error("401 Unauthorized Error:", {
          currentPath,
          requestUrl,
          method: error.config?.method,
          isMutationRequest,
          isProcessingMutation,
          hasAuthHeader: !!hasAuthHeader,
          authHeader: hasAuthHeader ? "Bearer ***" : "missing",
          tokenInStorage: !!localStorage.getItem("token"),
        });

        // Не делаем logout если уже на странице логина/регистрации
        if (
          !currentPath.includes("/login") &&
          !currentPath.includes("/register")
        ) {
          // Если это запрос после мутации (инвалидация кэша), даем больше времени
          // Возможно, это временная проблема с токеном или сервером
          if (onUnauthorized && hasAuthHeader) {
            // Токен был отправлен, но сервер его не принял
            // Если это запрос после мутации, увеличиваем задержку
            const delay = isProcessingMutation ? 2000 : 500;
            setTimeout(() => {
              // Проверяем, не был ли токен обновлен за это время
              const currentToken = localStorage.getItem("token");
              if (currentToken) {
                console.error(
                  "Calling unauthorized handler after 401 (token still exists)"
                );
                onUnauthorized?.();
              } else {
                console.warn("Token was removed, skipping logout");
              }
            }, delay);
          } else if (!hasAuthHeader) {
            // Токен не был отправлен - это ошибка, но не делаем logout сразу
            console.error("Request without Authorization header:", requestUrl);
          }
        }
      }

      // Возвращаем ошибку с сообщением
      const errorMessage = data?.error || error.message || "An error occurred";
      return Promise.reject(new Error(errorMessage));
    }

    // Network error
    if (error.request) {
      return Promise.reject(
        new Error("Network error. Please check your connection.")
      );
    }

    return Promise.reject(error);
  }
);
