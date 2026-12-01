import { del, get, patch, post } from "./client";

export const list = () => get("/ranks");
export const mine = () => get("/ranks/me");
export const create = (body) => post("/ranks", body);
export const update = (id, body) => patch(`/ranks/${id}`, body);
export const remove = (id) => del(`/ranks/${id}`);
