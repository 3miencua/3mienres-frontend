import { page } from "./client";

export const list = (params) => page("/audit-logs", params);
