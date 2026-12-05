import { get, post } from "./client";

export const create = (body) => post("/takeaway", body);
export const track = (code, phone) => get("/takeaway/track", { code, phone });
