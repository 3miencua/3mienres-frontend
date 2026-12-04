import { get, post } from "./client";

export const create = (body) => post("/takeaway", body);
export const track = (code) => get(`/takeaway/track/${encodeURIComponent(code)}`);