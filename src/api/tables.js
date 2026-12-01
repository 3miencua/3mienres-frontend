import { all, del, get, page, patch, post } from "./client";

export const areas = () => get("/areas");
export const createArea = (body) => post("/areas", body);
export const updateArea = (id, body) => patch(`/areas/${id}`, body);
export const removeArea = (id) => del(`/areas/${id}`);

export const list = (params) => page("/tables", params);
export const listAll = (params) => all("/tables", params); // sơ đồ bàn cần đủ mọi bàn
export const availability = (params) => get("/tables/availability", params);
export const create = (body) => post("/tables", body);
export const update = (id, body) => patch(`/tables/${id}`, body);
export const remove = (id) => del(`/tables/${id}`);

export const connections = (params) => get("/table-connections", params);
export const createConnection = (body) => post("/table-connections", body);
export const updateConnection = (id, body) => patch(`/table-connections/${id}`, body);
export const removeConnection = (id) => del(`/table-connections/${id}`);
