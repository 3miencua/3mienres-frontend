// Cấu hình dùng chung phía FE. Mọi nơi cần địa chỉ backend import từ đây, không tự đọc env.
export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
export const API_URL = `${BACKEND_URL}/api`;
