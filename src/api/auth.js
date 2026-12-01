import { get, post } from "./client";

export const login = (body) => post("/auth/login", body);
export const register = (body) => post("/auth/register", body);
export const logout = () => post("/auth/logout");
export const me = () => get("/auth/me");
