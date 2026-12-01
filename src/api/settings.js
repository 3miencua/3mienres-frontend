import { get, patch } from "./client";

export const fetchAll = () => get("/settings");
export const update = (body) => patch("/settings", body);
