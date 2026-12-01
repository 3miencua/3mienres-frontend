import { get, patch, post } from "./client";

export const active = () => get("/dining-sessions/active");
export const overrunAlerts = () => get("/dining-sessions/overrun-alerts");
export const byId = (id) => get(`/dining-sessions/${id}`);
export const checkIn = (body) => post("/dining-sessions/check-in", body);
export const checkInMerge = (body) => post("/dining-sessions/check-in-merge", body);
export const walkIn = (body) => post("/dining-sessions/walk-in", body);
export const extend = (id, body) => patch(`/dining-sessions/${id}/extend`, body);
export const changeTables = (id, body) => patch(`/dining-sessions/${id}/change-tables`, body);
export const merge = (id, body) => post(`/dining-sessions/${id}/merge`, body);
