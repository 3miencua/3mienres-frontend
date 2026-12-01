import { get, patch, post } from "./client";

export const create = (body) => post("/orders", body);
export const createGuest = (body) => post("/orders/guest", body);
export const kitchen = (params) => get("/orders/kitchen", params);
export const bySession = (sessionId) => get(`/orders/session/${sessionId}`);
export const updateStatus = (id, status) => patch(`/orders/${id}/status`, { status });
