import { del, get, page, patch, post } from "./client";

export const byDish = (dishId, params) => get(`/reviews/dish/${dishId}`, params);
export const create = (body) => post("/reviews", body);
export const list = (params) => page("/reviews", params);
export const stats = () => get("/reviews/stats");
export const reply = (id, replyComment) => patch(`/reviews/${id}/reply`, { replyComment });
export const setStatus = (id, body) => patch(`/reviews/${id}/status`, body);
export const remove = (id) => del(`/reviews/${id}`);
