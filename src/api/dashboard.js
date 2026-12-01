import { http } from "./client";

// Cần cả meta.filterRange nên đọc thẳng response
export const stats = (params) =>
  http.get("/dashboard/stats", { params }).then((r) => ({ stats: r.data.data, meta: r.data.meta || {} }));
// File Excel (Blob)
export const exportInvoices = (params) =>
  http.get("/dashboard/export-invoices", { params, responseType: "blob" }).then((r) => r.data);
