import { del, get, patch, post } from "./client";

export const list = () => get("/payment-methods");
export const startAddVnpay = (body) => post("/payment-methods/vnpay", body);
export const setDefault = (id) => patch(`/payment-methods/${id}/default`);
export const remove = (id) => del(`/payment-methods/${id}`);
