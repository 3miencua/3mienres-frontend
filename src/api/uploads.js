import { post } from "./client";

/**
 * Tải ảnh trực tiếp lên Cloudflare R2 qua Presigned URL:
 * Bước 1: Xin vé (uploadUrl + key) từ Backend
 * Bước 2: Dùng fetch PUT đẩy thẳng file lên R2
 * Bước 3: Trả về { url, key, filename } để lưu vào Dish.image
 */
export const image = async (file, name, { folder = "dishes", region = "nam" } = {}) => {

  const { uploadUrl, key, publicUrl } = await post("/uploads/presign", {
    folder, region, name: name || file.name, contentType: file.type, size: file.size,
  });
  const putRes = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file, });

  if (!putRes.ok) {
    throw new Error("Tai anh len that bai");

  }
  return { url: publicUrl || key, key, filename: key };
};

export const avatar = async (file) => {
  const { uploadUrl, key, publicUrl } = await post("/uploads/avatar/presign", {
    name: file.name,
    contentType: file.type,
    size: file.size,
  });
  const putRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!putRes.ok) {
    throw new Error("Tải ảnh đại diện lên thất bại");
  }
  return { url: publicUrl || key, key };
};
