import { del, get, page, patch, post } from "./client";

export const categories = (params) => get("/categories", params);
export const createCategory = (body) => post("/categories", body);
export const updateCategory = (id, body) => patch(`/categories/${id}`, body);
export const removeCategory = (id) => del(`/categories/${id}`);

export const dishes = (params) => page("/dishes", params);
export const dishBySlug = (slug) => get(`/dishes/slug/${slug}`);
export const dish = (id) => get(`/dishes/${id}`);
export const createDish = (body) => post("/dishes", body);
export const updateDish = (id, body) => patch(`/dishes/${id}`, body);
export const toggleAvailability = (id) => patch(`/dishes/${id}/toggle-availability`);
export const removeDish = (id) => del(`/dishes/${id}`);
