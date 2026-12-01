import { post } from "./client";

// Tải ảnh lên → { url, filename }. `name` dùng để đặt tên file (slug món).
export const image = (file, name) => {
  const fd = new FormData();
  fd.append("image", file);
  return post("/uploads", fd, {
    params: name ? { name } : undefined,
    headers: { "Content-Type": "multipart/form-data" },
  }).then((r) => r.data);
};
