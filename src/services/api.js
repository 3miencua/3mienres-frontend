import axios from "axios";
import { reconnectSocket } from "./socket";
import { API_URL } from "../config";
import { camelizeKeys, snakeizeKeys } from "./case";

// Khuôn response của backend (JSON snake_case):
//   thành công: { success: true, message?, data, meta? }
//   lỗi:        { success: false, error: { code, message, details? } }
// Client này đổi key qua lại: code FE luôn dùng camelCase, gửi đi snake_case.
// Sau interceptor: `res.data` = { success, message, data, meta } với key camelCase.
//
// withCredentials: cho phép trình duyệt gửi/nhận cookie HttpOnly chứa refresh token
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const isJsonBody = (data) => data && typeof data === "object" && !(data instanceof FormData) && !(data instanceof Blob);

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (isJsonBody(config.data)) config.data = snakeizeKeys(config.data);
  if (config.params) config.params = snakeizeKeys(config.params);
  return config;
});

// Lỗi chuẩn hóa: err.code (mã lỗi backend, vd RESERVATION_NOT_FOUND), err.message (tiếng Việt), err.details
export class ApiError extends Error {
  constructor({ status, code, message, details, cause }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.cause = cause;
    this.response = cause?.response; // giữ để code cũ còn đọc status được
  }
}

const NETWORK_MESSAGE = "Không kết nối được máy chủ, vui lòng kiểm tra mạng và thử lại.";

async function toApiError(error) {
  const res = error.response;
  if (!res) return new ApiError({ code: "NETWORK_ERROR", message: NETWORK_MESSAGE, cause: error });

  let body = res.data;
  // Request tải file (responseType: blob) mà lỗi thì body là Blob JSON
  if (body instanceof Blob) {
    try {
      body = JSON.parse(await body.text());
    } catch {
      body = null;
    }
  }
  const err = camelizeKeys(body?.error || {});
  return new ApiError({
    status: res.status,
    code: err.code || `HTTP_${res.status}`,
    message: err.message || "Đã có lỗi xảy ra, vui lòng thử lại.",
    details: err.details,
    cause: error,
  });
}

// Lấy câu báo lỗi để hiển thị: errorMessage(err) || "câu mặc định"
export const errorMessage = (err) => (err instanceof ApiError ? err.message : err?.message) || "";

// Tự gọi /auth/refresh khi gặp 401 (refresh token nằm trong cookie HttpOnly, JS không đọc được)
// rồi gửi lại request.
const AUTH_ENDPOINTS = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"];
let isRefreshing = false;
let pendingQueue = [];

const processQueue = (error, token = null) => {
  pendingQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  pendingQueue = [];
};

async function refreshSession() {
  // Dùng axios gốc để tránh vòng lặp interceptor
  const res = await axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
  const { accessToken, user } = camelizeKeys(res.data).data;
  localStorage.setItem("token", accessToken);
  localStorage.setItem("user", JSON.stringify(user));
  reconnectSocket(); // kết nối lại Socket.io bằng access token mới
  return accessToken;
}

api.interceptors.response.use(
  (response) => {
    if (response.config.responseType !== "blob" && response.data && typeof response.data === "object") {
      response.data = camelizeKeys(response.data);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const isAuthEndpoint = AUTH_ENDPOINTS.some((p) => originalRequest?.url?.includes(p));

    const canRefresh =
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint &&
      localStorage.getItem("token");

    if (!canRefresh) throw await toApiError(error);

    originalRequest._retry = true;
    if (isRefreshing) {
      const token = await new Promise((resolve, reject) => pendingQueue.push({ resolve, reject }));
      originalRequest.headers.Authorization = `Bearer ${token}`;
      return api(originalRequest);
    }

    isRefreshing = true;
    try {
      const token = await refreshSession();
      processQueue(null, token);
      originalRequest.headers.Authorization = `Bearer ${token}`;
      return api(originalRequest);
    } catch (refreshErr) {
      processQueue(refreshErr, null);
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken"); // dọn token kiểu cũ nếu còn
      localStorage.removeItem("user");
      reconnectSocket();
      if (window.location.pathname !== "/login") window.location.href = "/login";
      throw await toApiError(refreshErr);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;
