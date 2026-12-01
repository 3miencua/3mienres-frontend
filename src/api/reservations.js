import { all, get, page, patch, post } from "./client";

// Khách
export const create = (body) => post("/reservations", body);
export const track = (code, phone) => get(`/reservations/track/${code}`, { phone });
export const myHistory = (params) => get("/reservations/my-history", params);
export const cancel = (id, body) => patch(`/reservations/${id}/cancel`, body);
export const reschedule = (id, body) => patch(`/reservations/${id}/reschedule`, body);
export const demoConfirmDeposit = (id, body) => post(`/reservations/${id}/demo-confirm-deposit`, body);

// Nhân viên / quản lý
export const list = (params) => page("/reservations", params);
export const listAll = (params) => all("/reservations", params); // lịch/timeline cần đủ mọi đơn
export const checkAvailability = (params) => get("/reservations/check-availability", params);
export const adminCreate = (body) => post("/reservations/admin-create", body);
export const scanNoShow = () => post("/reservations/scan-no-show");
export const assignTables = (id, body) => patch(`/reservations/${id}/assign-tables`, body);
export const confirmDeposit = (id, body) => patch(`/reservations/${id}/confirm-deposit`, body);
export const approveReschedule = (id, body) => patch(`/reservations/${id}/approve-reschedule`, body);
export const rejectReschedule = (id, body) => patch(`/reservations/${id}/reject-reschedule`, body);
export const adminReschedule = (id, body) => patch(`/reservations/${id}/admin-reschedule`, body);
export const adminCancel = (id, body) => patch(`/reservations/${id}/admin-cancel`, body);
export const markNoShow = (id, body) => patch(`/reservations/${id}/no-show`, body);
