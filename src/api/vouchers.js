import { get, page, post } from "./client";

export const list = (params) => page("/vouchers", params);
export const listPublic = (scope) => get("/vouchers/public", scope ? { scope } : undefined);
export const create = (body) => post("/vouchers", body);
// data = { voucher, discount }
export const validate = (code, orderValue) => post("/vouchers/validate", { code, orderValue });
