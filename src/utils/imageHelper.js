// Mọi hình (món, mâm, hero, bản đồ, khu vực...) nằm trên Cloudflare R2.
// Key giữ nguyên cấu trúc thư mục docs/redesign/assets, VD "dishes/bac/pho-bo/card.webp".
// FE chỉ giữ logo/favicon và hình chờ (skeleton, loading) trong /public.
import { BACKEND_URL } from "../config";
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

export const SYSTEM_AVATARS = [
  { key: "avatars/cua-son.webp", vi: "Cua Son", en: "Red Crab" },
  { key: "avatars/hoa-sen.webp", vi: "Hoa Sen", en: "Lotus" },
  { key: "avatars/den-long.webp", vi: "Đèn Lồng", en: "Lantern" },
  { key: "avatars/non-la.webp", vi: "Nón Lá", en: "Conical Hat" },
  { key: "avatars/bat-pho.webp", vi: "Bát Phở", en: "Pho Bowl" },
  { key: "avatars/tra-sen.webp", vi: "Trà Sen", en: "Lotus Tea" },
  { key: "avatars/ca-phe.webp", vi: "Cà Phê Phin", en: "Phin Coffee" },
  { key: "avatars/trong-dong.webp", vi: "Trống Đồng", en: "Bronze Drum" },
];

export function getAvatarUrl(avatar, seed = "") {
  if (avatar && (/^https?:\/\//i.test(avatar) || avatar.startsWith("data:"))) return avatar;
  if (avatar && avatar.startsWith("avatars/")) return asset(avatar);
  const str = String(seed || "3miencua");
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  return asset(SYSTEM_AVATARS[hash % SYSTEM_AVATARS.length].key);
}
