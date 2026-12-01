// Lớp gọi API theo domain. Component/store KHÔNG import `services/api` trực tiếp mà gọi qua `@/api`.
//
// Quy ước giá trị trả về (sau khi http client đã đổi key sang camelCase):
//   - Đọc (GET) 1 tài nguyên / danh sách không phân trang → chính dữ liệu (`data`)
//   - Đọc danh sách có phân trang                        → { items, meta }
//   - Ghi (POST/PATCH/DELETE)                            → { data, message }  (message = câu báo của server)
// Lỗi luôn là `ApiError` (err.code, err.message, err.details) — không cần try/catch chỉ để đổi câu báo.
import http from "@/services/api";

export { http };

export const get = (url, params, config = {}) => http.get(url, { ...config, params }).then((r) => r.data.data);

export const page = (url, params) =>
  http.get(url, { params }).then((r) => ({ items: r.data.data || [], meta: r.data.meta || {} }));

const write = (method) => (url, body, config) =>
  http[method](url, body, config).then((r) => ({ data: r.data?.data, message: r.data?.message }));

export const post = write("post");
export const patch = write("patch");
export const put = write("put");
export const del = (url, config) => http.delete(url, config).then((r) => ({ data: r.data?.data, message: r.data?.message }));

// Lấy hết mọi trang của một danh sách (server giới hạn tối đa 100 bản ghi / trang)
export async function all(url, params = {}) {
  const limit = 100;
  const items = [];
  for (let p = 1; ; p++) {
    const res = await page(url, { ...params, page: p, limit });
    items.push(...res.items);
    if (p >= (res.meta.totalPages || 1)) return items;
  }
}
