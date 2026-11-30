import { io } from "socket.io-client";

// Kết nối Socket.io tới backend để nhận cập nhật realtime.
// Dùng singleton để toàn bộ app chỉ mở đúng 1 connection.
// Access token được gửi khi bắt tay để backend xếp nhân viên vào room "staff";
// khách chưa đăng nhập chỉ nhận các tín hiệu "có thay đổi" công khai.

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
let socket = null;

export function connectSocket() {
  if (socket) return socket;
  socket = io(BACKEND_URL, {
    transports: ["websocket", "polling"],
    autoConnect: true,
    withCredentials: true,
    // Gọi lại mỗi lần (re)connect nên luôn dùng access token mới nhất
    auth: (cb) => cb({ token: localStorage.getItem("token") || undefined }),
  });
  return socket;
}

// Kết nối lại để áp dụng danh tính mới (sau đăng nhập, đăng xuất, refresh token).
// Giữ nguyên object socket nên các listener đã đăng ký vẫn hoạt động.
export function reconnectSocket() {
  if (!socket) return;
  socket.disconnect();
  socket.connect();
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getSocket() {
  return socket;
}

// Đăng ký lắng nghe sự kiện và trả về hàm hủy đăng ký.
export function onSocketEvent(event, handler) {
  const s = connectSocket();
  s.on(event, handler);
  return () => s.off(event, handler);
}
