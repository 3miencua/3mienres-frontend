import { page, post } from "./client";

export const list = (params) => page("/vouchers", params);
export const create = (body) => post("/vouchers", body);
// data = { voucher, discount }
export const validate = (code, orderValue) => post("/vouchers/validate", { code, orderValue });
