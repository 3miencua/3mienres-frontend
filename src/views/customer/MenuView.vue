<template>
  <div class="menu-page">
    <div class="container">
      <header class="menu-head">
        <h1 class="sign menu-title">{{ isEn ? 'Menu' : 'Thực đơn' }}</h1>
        <p class="menu-lede">
          <template v-if="menuStore.dishes.length">
            {{ isEn
              ? `${menuStore.dishes.length} dishes from the North, Central and South. Everything is cooked to order.`
              : `${menuStore.dishes.length} món của ba miền, món nào cũng nấu khi khách gọi.` }}
          </template>
          <template v-else>
            {{ isEn ? 'Dishes from the North, Central and South, cooked to order.' : 'Món ba miền, nấu khi khách gọi.' }}
          </template>
        </p>
      </header>

      <div class="menu-layout">
        <!-- Bộ lọc -->
        <aside class="menu-filters" :aria-label="isEn ? 'Filter dishes' : 'Lọc món'">
          <div class="search-box">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input
              v-model="searchQuery"
              @input="handleFilterChange"
              type="search"
              class="form-control"
              :aria-label="isEn ? 'Search dishes' : 'Tìm món'"
              :placeholder="isEn ? 'Search a dish or ingredient' : 'Tìm tên món, nguyên liệu'"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="search-clear"
              @click="clearSearch"
              :aria-label="isEn ? 'Clear search' : 'Xóa tìm kiếm'"
            >
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <h2 class="filter-heading">{{ isEn ? 'Region' : 'Miền' }}</h2>
          <div class="region-filter" role="radiogroup" :aria-label="isEn ? 'Region' : 'Miền'">
            <button
              v-for="r in regionOptions"
              :key="r.value || 'all'"
              type="button"
              role="radio"
              :aria-checked="selectedRegion === r.value"
              :class="['region-opt', r.cls, { on: selectedRegion === r.value }]"
              @click="setRegion(r.value)"
            >
              <span class="region-opt-name">{{ isEn ? r.en : r.vi }}</span>
              <span class="region-opt-count">{{ regionCount(r.value) }}</span>
            </button>
          </div>

          <template v-if="menuStore.categories.length">
            <h2 class="filter-heading">{{ isEn ? 'Category' : 'Danh mục' }}</h2>
            <div class="cat-filter">
              <button
                type="button"
                :class="['cat-opt', { on: selectedCategory === '' }]"
                :aria-pressed="selectedCategory === ''"
                @click="setCategory('')"
              >
                <span>{{ isEn ? 'All categories' : 'Tất cả' }}</span>
                <span class="cat-count">{{ categoryCount('') }}</span>
              </button>
              <button
                v-for="cat in menuStore.categories"
                :key="cat._id"
                type="button"
                :class="['cat-opt', { on: selectedCategory === cat._id }]"
                :aria-pressed="selectedCategory === cat._id"
                @click="setCategory(cat._id)"
              >
                <span>{{ cat.name }}</span>
                <span class="cat-count">{{ categoryCount(cat._id) }}</span>
              </button>
            </div>
          </template>
        </aside>

        <!-- Danh sách món -->
        <section class="menu-main" aria-live="polite">
          <div class="menu-toolbar">
            <p class="result-line">
              <template v-if="hasFilter">
                {{ isEn ? `${filteredDishes.length} matching dishes` : `${filteredDishes.length} món phù hợp` }}
                <button type="button" class="link-reset" @click="resetFilters">
                  {{ isEn ? 'Clear filters' : 'Bỏ lọc' }}
                </button>
              </template>
              <template v-else>
                {{ isEn ? `${filteredDishes.length} dishes` : `${filteredDishes.length} món` }}
              </template>
            </p>
            <label class="sort-label">
              <span class="visually-hidden">{{ isEn ? 'Sort by' : 'Sắp xếp' }}</span>
              <select v-model="selectedSort" @change="handleFilterChange" class="form-select form-select-sm">
                <option value="DEFAULT">{{ isEn ? 'By category' : 'Theo danh mục' }}</option>
                <option value="PRICE_ASC">{{ isEn ? 'Price, low to high' : 'Giá thấp đến cao' }}</option>
                <option value="PRICE_DESC">{{ isEn ? 'Price, high to low' : 'Giá cao đến thấp' }}</option>
                <option value="NAME_ASC">{{ isEn ? 'Name, A to Z' : 'Tên A – Z' }}</option>
              </select>
            </label>
          </div>

          <!-- Đang tải -->
          <div v-if="menuStore.loading" class="dish-list" aria-busy="true">
            <div v-for="n in 6" :key="n" class="dish-row skeleton">
              <div class="dish-thumb sk"></div>
              <div class="flex-grow-1">
                <div class="sk sk-line" style="width: 70%"></div>
                <div class="sk sk-line" style="width: 90%"></div>
                <div class="sk sk-line" style="width: 40%"></div>
              </div>
            </div>
          </div>

          <!-- Có món -->
          <template v-else-if="paginatedDishes.length > 0">
            <div v-for="group in pageGroups" :key="group.key" class="dish-group">
              <h2 v-if="group.title" class="group-title">{{ group.title }}</h2>
              <ul class="dish-list">
                <li v-for="dish in group.items" :key="dish._id" class="dish-row" :class="regionClass(dish.region)">
                  <router-link :to="`/mon-an/${dish.slug}`" class="dish-link">
                    <img
                      :src="getImageUrl(dish.image)"
                      :alt="''"
                      class="dish-thumb"
                      loading="lazy"
                      width="96"
                      height="96"
                    />
                    <span class="dish-body">
                      <span class="dish-top">
                        <span class="dish-name">{{ dish.name }}</span>
                        <span class="dish-leader" aria-hidden="true"></span>
                        <span class="dish-price">{{ formatPrice(dish.price) }}</span>
                      </span>
                      <span class="dish-desc">{{ dish.description }}</span>
                      <span class="dish-meta">
                        <span class="region-dot"></span>
                        {{ regionLabel(dish.region) }}
                        <template v-if="dish.availability === false">
                          <span class="sold-out">{{ isEn ? 'Sold out today' : 'Hôm nay hết' }}</span>
                        </template>
                      </span>
                    </span>
                  </router-link>
                  <button
                    type="button"
                    class="fav-btn"
                    :class="{ on: authStore.isFavorite(dish._id) }"
                    :aria-pressed="authStore.isFavorite(dish._id)"
                    :aria-label="(authStore.isFavorite(dish._id)
                      ? (isEn ? 'Remove from favourites: ' : 'Bỏ yêu thích: ')
                      : (isEn ? 'Add to favourites: ' : 'Yêu thích: ')) + dish.name"
                    @click="handleToggleFav(dish)"
                  >
                    <i :class="authStore.isFavorite(dish._id) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
                  </button>
                </li>
              </ul>
            </div>

            <nav v-if="totalPages > 1" class="pager" :aria-label="isEn ? 'Menu pages' : 'Trang thực đơn'">
              <button type="button" class="pager-btn" :disabled="currentPage <= 1" @click="prevPage" :aria-label="isEn ? 'Previous page' : 'Trang trước'">
                <i class="fa-solid fa-chevron-left"></i>
              </button>
              <button
                v-for="page in totalPages"
                :key="page"
                type="button"
                :class="['pager-btn', { on: currentPage === page }]"
                :aria-current="currentPage === page ? 'page' : undefined"
                @click="goToPage(page)"
              >
                {{ page }}
              </button>
              <button type="button" class="pager-btn" :disabled="currentPage >= totalPages" @click="nextPage" :aria-label="isEn ? 'Next page' : 'Trang sau'">
                <i class="fa-solid fa-chevron-right"></i>
              </button>
            </nav>
          </template>

          <!-- Không có món -->
          <div v-else class="menu-empty">
            <template v-if="hasFilter">
              <p class="empty-title">{{ isEn ? 'No dish matches these filters.' : 'Không có món nào khớp bộ lọc này.' }}</p>
              <p class="empty-text">{{ isEn ? 'Try another region or category, or clear the filters.' : 'Thử miền hoặc danh mục khác, hoặc bỏ lọc để xem toàn bộ thực đơn.' }}</p>
              <button type="button" class="btn btn-outline-dark" @click="resetFilters">{{ isEn ? 'Clear filters' : 'Bỏ lọc' }}</button>
            </template>
            <template v-else>
              <p class="empty-title">{{ isEn ? 'The menu did not load.' : 'Chưa tải được thực đơn.' }}</p>
              <p class="empty-text">{{ isEn ? 'Check your connection, then load it again.' : 'Kiểm tra kết nối mạng rồi tải lại.' }}</p>
              <button type="button" class="btn btn-danger" @click="reload">{{ isEn ? 'Load the menu again' : 'Tải lại thực đơn' }}</button>
            </template>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useMenuStore } from "../../stores/menuStore";
import { useLangStore } from "../../stores/langStore";
import { useAuthStore } from "../../stores/authStore";
import { useRoute, useRouter } from "vue-router";
import { getImageUrl } from "../../utils/imageHelper";
import { toast } from "../../composables/useToast";

const menuStore = useMenuStore();
const langStore = useLangStore();
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const isEn = computed(() => langStore.isEnglish);

const searchQuery = ref(route.query.search || route.query.q || "");
const selectedRegion = ref(route.query.region || "");
const selectedCategory = ref(route.query.category || "");
const selectedSort = ref("DEFAULT");
const currentPage = ref(1);
const itemsPerPage = 12;

const regionOptions = [
  { value: "", vi: "Cả ba miền", en: "All regions", cls: "" },
  { value: "Bắc", vi: "Miền Bắc", en: "North", cls: "region-bac" },
  { value: "Trung", vi: "Miền Trung", en: "Central", cls: "region-trung" },
  { value: "Nam", vi: "Miền Nam", en: "South", cls: "region-nam" },
];

const regionClass = (region) =>
  region === "Bắc" ? "region-bac" : region === "Trung" ? "region-trung" : region === "Nam" ? "region-nam" : "";

const regionLabel = (region) => {
  const opt = regionOptions.find((r) => r.value === region);
  if (!opt) return region || "";
  return isEn.value ? opt.en : opt.vi;
};

const formatPrice = (price) => `${Number(price || 0).toLocaleString("vi-VN")}đ`;

const categoryIdOf = (dish) => (typeof dish.category === "object" ? dish.category?._id : dish.category);

const hasFilter = computed(() => !!(searchQuery.value.trim() || selectedRegion.value || selectedCategory.value));

const regionCount = (region) =>
  (menuStore.dishes || []).filter((d) => {
    if (region && d.region !== region) return false;
    if (selectedCategory.value && categoryIdOf(d) !== selectedCategory.value) return false;
    return true;
  }).length;

const categoryCount = (catId) =>
  (menuStore.dishes || []).filter((d) => {
    if (catId && categoryIdOf(d) !== catId) return false;
    if (selectedRegion.value && d.region !== selectedRegion.value) return false;
    return true;
  }).length;

const removeVietnameseTones = (str) => {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
};

const handleToggleFav = async (dish) => {
  if (!authStore.isAuthenticated) {
    toast.info(isEn.value ? "Sign in to save favourite dishes." : "Đăng nhập để lưu món yêu thích.");
    router.push({ path: "/login", query: { redirect: route.fullPath } });
    return;
  }
  try {
    const res = await authStore.toggleFavorite(dish._id);
    toast.success(res.message);
  } catch (err) {
    toast.error(err.message);
  }
};

const handleFilterChange = () => {
  currentPage.value = 1;
};

const setRegion = (region) => {
  selectedRegion.value = region;
  handleFilterChange();
};

const setCategory = (categoryId) => {
  selectedCategory.value = categoryId;
  handleFilterChange();
};

const clearSearch = () => {
  searchQuery.value = "";
  handleFilterChange();
  if (route.query.search || route.query.q) {
    const q = { ...route.query };
    delete q.search;
    delete q.q;
    router.replace({ query: q });
  }
};

const resetFilters = () => {
  searchQuery.value = "";
  selectedRegion.value = "";
  selectedCategory.value = "";
  selectedSort.value = "DEFAULT";
  currentPage.value = 1;
  router.replace({ query: {} });
};

const reload = () => {
  menuStore.fetchCategories();
  menuStore.fetchDishes();
};

const calculateRelevanceScore = (dish, query, cleanQuery) => {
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
    const matchedTokens = tokens.filter((t) => cleanName.includes(t));
    score += (matchedTokens.length / tokens.length) * 200;
  }

  if (reg === query || cleanReg === cleanQuery) score += 80;
  else if (reg.includes(query) || cleanReg.includes(cleanQuery)) score += 40;

  if (desc.includes(query) || cleanDesc.includes(cleanQuery)) score += 20;

  if (score >= 100) {
    score += Math.max(0, 30 - Math.floor(cleanName.length / 2));
  }

  return score;
};

const categoryOrder = computed(() => {
  const map = new Map();
  (menuStore.categories || []).forEach((c, i) => map.set(c._id, i));
  return map;
});

const groupedByCategory = computed(() => selectedSort.value === "DEFAULT" && !searchQuery.value.trim());

const filteredDishes = computed(() => {
  const rawQ = searchQuery.value.trim();
  const q = rawQ.toLowerCase();
  const cleanQ = removeVietnameseTones(q);

  let list = (menuStore.dishes || []).filter((dish) => {
    if (selectedRegion.value && dish.region !== selectedRegion.value) return false;
    if (selectedCategory.value && categoryIdOf(dish) !== selectedCategory.value) return false;
    if (rawQ) return calculateRelevanceScore(dish, q, cleanQ) > 0;
    return true;
  });

  if (selectedSort.value === "PRICE_ASC") {
    list.sort((a, b) => a.price - b.price);
  } else if (selectedSort.value === "PRICE_DESC") {
    list.sort((a, b) => b.price - a.price);
  } else if (selectedSort.value === "NAME_ASC") {
    list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  } else if (rawQ) {
    list.sort((a, b) => calculateRelevanceScore(b, q, cleanQ) - calculateRelevanceScore(a, q, cleanQ));
  } else {
    // Mặc định: gom món theo thứ tự danh mục để hiển thị như tờ thực đơn
    const order = categoryOrder.value;
    const rank = (d) => (order.has(categoryIdOf(d)) ? order.get(categoryIdOf(d)) : 9999);
    list = list
      .map((d, i) => ({ d, i }))
      .sort((a, b) => rank(a.d) - rank(b.d) || a.i - b.i)
      .map((x) => x.d);
  }

  return list;
});

watch(
  () => route.query,
  (newQuery) => {
    if (newQuery.search !== undefined) {
      searchQuery.value = newQuery.search || "";
    } else if (newQuery.q !== undefined) {
      searchQuery.value = newQuery.q || "";
    }
    if (newQuery.region !== undefined) {
      selectedRegion.value = newQuery.region || "";
    }
    if (newQuery.category !== undefined) {
      selectedCategory.value = newQuery.category || "";
    }
    handleFilterChange();
  }
);

const totalPages = computed(() => Math.max(1, Math.ceil(filteredDishes.value.length / itemsPerPage)));
const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage);
const endIndex = computed(() => startIndex.value + itemsPerPage);

const paginatedDishes = computed(() => filteredDishes.value.slice(startIndex.value, endIndex.value));

const categoryName = (dish) => {
  if (typeof dish.category === "object" && dish.category?.name) return dish.category.name;
  const cat = (menuStore.categories || []).find((c) => c._id === dish.category);
  return cat?.name || (isEn.value ? "Other dishes" : "Món khác");
};

const pageGroups = computed(() => {
  const items = paginatedDishes.value;
  if (!groupedByCategory.value || selectedCategory.value) {
    return [{ key: "all", title: "", items }];
  }
  const groups = [];
  for (const dish of items) {
    const key = categoryIdOf(dish) || "other";
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(dish);
    else groups.push({ key, title: categoryName(dish), items: [dish] });
  }
  return groups;
});

const scrollToList = () => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
    scrollToList();
  }
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
    scrollToList();
  }
};

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
    scrollToList();
  }
};

watch(totalPages, (newTotal) => {
  if (currentPage.value > newTotal) currentPage.value = newTotal;
  if (currentPage.value < 1) currentPage.value = 1;
});

onMounted(() => {
  menuStore.fetchCategories();
  menuStore.fetchDishes();
});
</script>

<style scoped>
.menu-page {
  padding: 2.5rem 0 4rem;
  min-height: 70vh;
}

.menu-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 2rem;
  padding-bottom: 1.25rem;
  margin-bottom: 2rem;
  border-bottom: 2px solid var(--cham);
}
.menu-title {
  font-size: clamp(2.5rem, 5vw, 4rem);
  color: var(--cua);
  line-height: 0.95;
  margin: 0;
}
.menu-lede {
  margin: 0;
  color: var(--muted);
  max-width: 46ch;
}

.menu-layout {
  display: grid;
  grid-template-columns: 250px minmax(0, 1fr);
  gap: 2.5rem;
  align-items: start;
}

/* ---------- Bộ lọc ---------- */
.menu-filters {
  position: sticky;
  top: 96px;
}
.search-box {
  position: relative;
  margin-bottom: 1.75rem;
}
.search-box > i {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
  pointer-events: none;
}
.search-box .form-control {
  padding-left: 2.4rem;
  padding-right: 2.2rem;
  height: 44px;
}
.search-box input[type="search"]::-webkit-search-cancel-button { display: none; }
.search-clear {
  position: absolute;
  right: 0.35rem;
  top: 50%;
  transform: translateY(-50%);
  border: 0;
  background: transparent;
  color: var(--muted);
  width: 32px;
  height: 32px;
  border-radius: var(--r-sm);
}
.search-clear:hover { color: var(--cua); }

.filter-heading {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--muted);
  margin: 0 0 0.6rem;
}

.region-filter {
  display: grid;
  gap: 0.35rem;
  margin-bottom: 1.75rem;
}
.region-opt {
  --region: var(--cham);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  border: 1px solid var(--line);
  border-left: 5px solid var(--region);
  background: var(--vo-so);
  border-radius: var(--r-sm);
  padding: 0.6rem 0.8rem;
  font-weight: 600;
  color: var(--cham);
  text-align: left;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.region-opt:hover { border-color: var(--region); }
.region-opt.on {
  background: var(--region);
  border-color: var(--region);
  color: #fff;
}
.region-opt.region-trung.on { color: var(--cham-deep); }
.region-opt-count {
  font-size: 0.8125rem;
  font-weight: 500;
  opacity: 0.75;
  font-variant-numeric: tabular-nums;
}

.cat-filter {
  display: grid;
  gap: 0.1rem;
}
.cat-opt {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  border: 0;
  background: transparent;
  text-align: left;
  padding: 0.45rem 0.6rem;
  border-radius: var(--r-sm);
  color: var(--cham);
}
.cat-opt:hover { background: rgba(28, 42, 74, 0.06); }
.cat-opt.on {
  background: var(--cua-soft);
  color: var(--cua-dark);
  font-weight: 600;
}
.cat-count {
  color: var(--muted);
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
}

/* ---------- Danh sách món ---------- */
.menu-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}
.result-line {
  margin: 0;
  color: var(--muted);
  font-size: 0.9375rem;
}
.link-reset {
  border: 0;
  background: none;
  color: var(--cua);
  font-weight: 600;
  padding: 0 0 0 0.5rem;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.sort-label .form-select {
  min-width: 190px;
}

.dish-group + .dish-group { margin-top: 2.25rem; }
.group-title {
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--cham);
  margin: 0 0 0.75rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--line);
}

.dish-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 0.25rem 2rem;
}

.dish-row {
  --region: var(--muted);
  position: relative;
  display: flex;
  gap: 1rem;
  padding: 0.9rem 0;
  border-bottom: 1px dashed var(--line);
}
.dish-link {
  display: flex;
  gap: 1rem;
  flex: 1;
  min-width: 0;
  color: inherit;
  text-decoration: none;
  padding-right: 2.5rem;
}
.dish-thumb {
  width: 96px;
  height: 96px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: var(--r-md);
  background: var(--suong);
  border-bottom: 4px solid var(--region);
}
.dish-body {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
  flex: 1;
}
.dish-top {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}
.dish-name {
  font-weight: 700;
  font-size: 1.0625rem;
  color: var(--cham);
  line-height: 1.3;
}
.dish-link:hover .dish-name {
  color: var(--cua);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.dish-leader {
  flex: 1;
  min-width: 1rem;
  border-bottom: 2px dotted #b9c1bd;
  transform: translateY(-0.3em);
}
.dish-price {
  font-weight: 700;
  color: var(--cua);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.dish-desc {
  color: var(--muted);
  font-size: 0.875rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.dish-meta {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8125rem;
  color: var(--muted);
}
.sold-out {
  margin-left: 0.4rem;
  color: var(--cua-dark);
  font-weight: 600;
}

.fav-btn {
  position: absolute;
  right: 0;
  bottom: 0.9rem;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: var(--vo-so);
  color: var(--muted);
  display: grid;
  place-items: center;
}
.fav-btn:hover { color: var(--cua); border-color: var(--cua); }
.fav-btn.on { color: var(--cua); border-color: var(--cua-soft); background: var(--cua-soft); }

/* Skeleton */
.dish-row.skeleton { border-bottom-style: solid; }
.sk {
  background: linear-gradient(90deg, #e4e8e5 0%, #f2f4f2 50%, #e4e8e5 100%);
  background-size: 200% 100%;
  animation: sk 1.2s linear infinite;
  border-radius: var(--r-sm);
}
.sk-line { height: 12px; margin-bottom: 10px; }
.dish-thumb.sk { border-bottom: 0; }
@keyframes sk { to { background-position: -200% 0; } }

/* Phân trang */
.pager {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  justify-content: center;
  margin-top: 2.5rem;
}
.pager-btn {
  min-width: 40px;
  height: 40px;
  padding: 0 0.6rem;
  border-radius: var(--r-sm);
  border: 1px solid var(--line);
  background: var(--vo-so);
  color: var(--cham);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.pager-btn:hover:not(:disabled) { border-color: var(--cham); }
.pager-btn.on { background: var(--cham); border-color: var(--cham); color: #fff; }
.pager-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* Trống */
.menu-empty {
  padding: 3rem 1.5rem;
  border: 1px dashed var(--line);
  border-radius: var(--r-lg);
  background: var(--vo-so);
  text-align: center;
}
.empty-title {
  font-weight: 700;
  font-size: 1.125rem;
  color: var(--cham);
  margin-bottom: 0.35rem;
}
.empty-text {
  color: var(--muted);
  margin-bottom: 1.25rem;
}

@media (prefers-reduced-motion: reduce) {
  .sk { animation: none; }
}

@media (max-width: 991.98px) {
  .menu-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
  }
  .menu-filters { position: static; }
  .search-box { margin-bottom: 1rem; }
  .filter-heading { display: none; }
  .region-filter {
    grid-template-columns: repeat(4, 1fr);
    margin-bottom: 0.75rem;
  }
  .region-opt {
    border-left-width: 1px;
    border-top: 4px solid var(--region);
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
    padding: 0.5rem 0.6rem;
    font-size: 0.875rem;
  }
  .cat-filter {
    display: flex;
    overflow-x: auto;
    gap: 0.35rem;
    padding-bottom: 0.25rem;
    scrollbar-width: none;
  }
  .cat-filter::-webkit-scrollbar { display: none; }
  .cat-opt {
    flex-shrink: 0;
    border: 1px solid var(--line);
    background: var(--vo-so);
    white-space: nowrap;
  }
  .cat-opt.on { border-color: var(--cua); }
}

@media (max-width: 575.98px) {
  .menu-page { padding-top: 1.5rem; }
  .menu-head { margin-bottom: 1.25rem; }
  .region-filter { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dish-list { grid-template-columns: minmax(0, 1fr); }
  .dish-thumb { width: 76px; height: 76px; }
  .dish-top { flex-wrap: wrap; }
  .dish-leader { display: none; }
  .dish-price { width: 100%; }
  .menu-toolbar { flex-wrap: wrap; }
}
</style>
