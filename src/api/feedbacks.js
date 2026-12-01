import { del, get, page, patch, post } from "./client";

export const create = (body) => post("/feedbacks", body);
export const list = (params) => page("/feedbacks", params);
export const stats = () => get("/feedbacks/stats");
export const update = (id, body) => patch(`/feedbacks/${id}`, body);
export const remove = (id) => del(`/feedbacks/${id}`);
