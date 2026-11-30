// Mọi hình (món, mâm, hero, bản đồ, khu vực...) nằm trên Cloudflare R2.
// Key giữ nguyên cấu trúc thư mục docs/redesign/assets, VD "dishes/bac/pho-bo/card.webp".
// FE chỉ giữ logo/favicon và hình chờ (skeleton, loading) trong /public.
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
const R2_BASE = (import.meta.env.VITE_R2_PUBLIC_URL || "").replace(/\/+$/, "") || "/r2-dev";

export const PLACEHOLDER_DISH = "/placeholders/dish.svg";
export const LOADING_IMG = "/placeholders/loading.svg";

/** URL tuyệt đối cho một key trên R2. */
export function asset(key) {
  return `${R2_BASE}/${String(key).replace(/^\/+/, "")}`;
}

/**
 * Ảnh món / mâm cơm.
 * - Rỗng → ảnh skeleton
 * - URL đầy đủ → giữ nguyên
 * - "/uploads/..." → ảnh cũ trên backend (giai đoạn chuyển tiếp)
 * - Key R2 không đuôi ("dishes/bac/pho-bo") → ghép biến thể: card | thumb | hero
 * - Key R2 có đuôi → dùng thẳng
 */
export function getImageUrl(image, variant = "card") {
  if (!image || image === "default-dish.jpg" || image.includes("dish-placeholder")) return PLACEHOLDER_DISH;
  if (/^https?:\/\//.test(image) || image.startsWith("data:")) return image;
  if (image.startsWith("/uploads/")) return `${BACKEND_URL}${image}`;
  const key = image.replace(/^\/+/, "");
  if (/\.(webp|png|jpe?g|svg|gif)$/i.test(key)) return asset(key);
  return asset(`${key}/${variant}.webp`);
}

/** Dùng cho @error của <img>: thay bằng skeleton, tránh lặp vô hạn. */
export function onImgError(e) {
  if (!e.target.src.endsWith(PLACEHOLDER_DISH)) e.target.src = PLACEHOLDER_DISH;
}

/** Ảnh hero trang chủ theo miền: bac | trung | nam. */
export const heroImage = (region, size = "desktop") => asset(`hero/${region}/${size}.webp`);
