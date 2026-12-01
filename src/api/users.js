import { del, get, page, patch, post } from "./client";

// Tài khoản của chính mình
export const updateMe = (body) => patch("/users/me", body);
export const changeMyPassword = (body) => patch("/users/me/password", body);
export const myFavorites = () => get("/users/me/favorites");
export const toggleFavorite = (dishId) => post(`/users/favorites/${dishId}/toggle`);

// Quản trị người dùng
export const list = (params) => page("/users", params);
export const customerStats = (params) => get("/users/customer-stats", params);
export const staffStats = (params) => get("/users/staff-stats", params);
export const create = (body) => post("/users", body);
export const update = (id, body) => patch(`/users/${id}`, body);
export const resetPassword = (id, newPassword) => patch(`/users/${id}/reset-password`, { newPassword });
export const remove = (id) => del(`/users/${id}`);
