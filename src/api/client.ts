import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor de petición para agregar el token JWT
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Interceptor de respuesta para manejar la expiración del token (401)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si la respuesta es 401 (no autorizado) y no es una petición de login/registro
    if (
      error.response &&
      error.response.status === 401 &&
      !error.config.url?.includes("/auth/login") &&
      !error.config.url?.includes("/auth/register")
    ) {
      localStorage.removeItem("token");
      // Redirigir a login
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);
