import { get, page } from "./client";

export const list = (params) => page("/set-menus", params);
export const getBySlug = (slug) => get(`/set-menus/${slug}`);