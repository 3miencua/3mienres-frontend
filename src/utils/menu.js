// Hàm thuần cho trang Thực đơn: miền, giá, tìm kiếm không dấu, lọc + sắp xếp món.

export const REGION_OPTIONS = [
  { value: "", vi: "Cả ba miền", en: "All regions", cls: "" },
  { value: "Bắc", vi: "Miền Bắc", en: "North", cls: "region-bac" },
  { value: "Trung", vi: "Miền Trung", en: "Central", cls: "region-trung" },
  { value: "Nam", vi: "Miền Nam", en: "South", cls: "region-nam" },
];

export const regionClass = (region) => (region && REGION_OPTIONS.find((r) => r.value === region)?.cls) || "";

export const regionLabel = (region, isEn) => {
  const opt = REGION_OPTIONS.find((r) => r.value === region);
  if (!opt) return region || "";
  return isEn ? opt.en : opt.vi;
};

export const formatPrice = (price) => `${Number(price || 0).toLocaleString("vi-VN")}đ`;

export const categoryIdOf = (dish) => (typeof dish.category === "object" ? dish.category?.id : dish.category);

export const removeVietnameseTones = (str) =>
  (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

/** Điểm khớp của món với từ khóa (`query` đã lowercase, `cleanQuery` đã bỏ dấu). 0 = không khớp. */
export function relevanceScore(dish, query, cleanQuery) {
  const name = (dish.name || "").toLowerCase();
  const cleanName = removeVietnameseTones(name);
  const desc = (dish.description || "").toLowerCase();
  const cleanDesc = removeVietnameseTones(desc);
  const reg = (dish.region || "").toLowerCase();
  const cleanReg = removeVietnameseTones(reg);

  let score = 0;

  if (name === query) score += 1000;
  else if (cleanName === cleanQuery) score += 950;
  else if (name.startsWith(query)) score += 600;
  else if (cleanName.startsWith(cleanQuery)) score += 550;
  else if (name.includes(query)) score += 400;
  else if (cleanName.includes(cleanQuery)) score += 350;

  const tokens = cleanQuery.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    const matched = tokens.filter((t) => cleanName.includes(t));
    score += (matched.length / tokens.length) * 200;
  }

  if (reg === query || cleanReg === cleanQuery) score += 80;
  else if (reg.includes(query) || cleanReg.includes(cleanQuery)) score += 40;

  if (desc.includes(query) || cleanDesc.includes(cleanQuery)) score += 20;

  // Ưu tiên tên ngắn khi đã khớp tên
  if (score >= 100) score += Math.max(0, 30 - Math.floor(cleanName.length / 2));

  return score;
}

/**
 * Lọc + sắp xếp món.
 * sort: DEFAULT (theo thứ tự danh mục, hoặc theo độ khớp khi có từ khóa) | PRICE_ASC | PRICE_DESC | NAME_ASC.
 * categoryOrder: Map<categoryId, index>.
 */
export function filterDishes(
  dishes,
  { query = "", region = "", category = "", sort = "DEFAULT", categoryOrder = new Map() } = {},
) {
  const rawQ = query.trim();
  const q = rawQ.toLowerCase();
  const cleanQ = removeVietnameseTones(q);

  let list = (dishes || []).filter((dish) => {
    if (region && dish.region !== region) return false;
    if (category && categoryIdOf(dish) !== category) return false;
    if (rawQ) return relevanceScore(dish, q, cleanQ) > 0;
    return true;
  });

  if (sort === "PRICE_ASC") list.sort((a, b) => a.price - b.price);
  else if (sort === "PRICE_DESC") list.sort((a, b) => b.price - a.price);
  else if (sort === "NAME_ASC") list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  else if (rawQ) list.sort((a, b) => relevanceScore(b, q, cleanQ) - relevanceScore(a, q, cleanQ));
  else {
    // Gom món theo thứ tự danh mục như tờ thực đơn, giữ thứ tự gốc trong cùng danh mục
    const rank = (d) => categoryOrder.get(categoryIdOf(d)) ?? 9999;
    list = list
      .map((d, i) => ({ d, i }))
      .sort((a, b) => rank(a.d) - rank(b.d) || a.i - b.i)
      .map((x) => x.d);
  }

  return list;
}
