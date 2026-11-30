import axios from "axios";
import { reconnectSocket } from "./socket";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
const BASE_URL = `${BACKEND_URL}/api`;

// Khởi tạo instance axios trỏ tới backend
// withCredentials: cho phép trình duyệt gửi/nhận cookie HttpOnly chứa refresh token
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor thêm access token vào header trước mỗi request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Interceptor xử lý 401: tự động gọi /auth/refresh (refresh token nằm trong cookie HttpOnly,
// JS không đọc được) để lấy access token mới rồi retry request.
const AUTH_ENDPOINTS = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"];
let isRefreshing = false;
let pendingQueue = [];

const processQueue = (error, token = null) => {
  pendingQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  pendingQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isAuthEndpoint = AUTH_ENDPOINTS.some((p) => originalRequest?.url?.includes(p));

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      // Khách chưa từng đăng nhập thì không cần thử refresh
      if (!localStorage.getItem("token")) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        // Dùng axios gốc để tránh vòng lặp interceptor
        const res = await axios.post(`${BASE_URL}/auth/refresh`, {}, { withCredentials: true });
        const { token, data } = res.data;

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(data.user));
        reconnectSocket(); // kết nối lại Socket.io bằng access token mới

        processQueue(null, token);
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken"); // dọn token kiểu cũ nếu còn
        localStorage.removeItem("user");
        reconnectSocket();
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
