import { get, page, post } from "./client";

export const create = (body) => post("/invoices", body); // data = { invoice, paymentUrl }
export const mine = (params) => page("/invoices/my-invoices", params);
export const detail = (id) => get(`/invoices/${id}/detail`);
export const bySession = (sessionId) => get(`/invoices/session/${sessionId}`);
export const list = (params) => page("/invoices", params); // meta.totalRevenue
