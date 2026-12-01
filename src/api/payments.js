import { get, post } from "./client";

// Idempotency-Key chống tạo trùng giao dịch khi bấm lại / mạng chập chờn
export const create = (body, idempotencyKey) =>
  post("/payments", body, idempotencyKey ? { headers: { "Idempotency-Key": idempotencyKey } } : undefined);
export const byId = (id) => get(`/payments/${id}`);
