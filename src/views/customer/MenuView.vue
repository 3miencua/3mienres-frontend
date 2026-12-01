<template>
  <div class="menu-page">
    <div class="container">
      <header class="menu-head">
        <h1 class="sign menu-title">{{ isEn ? "Menu" : "Thực đơn" }}</h1>
        <p class="menu-lede">
          <template v-if="menuStore.dishes.length">
            {{
              isEn
                ? `${menuStore.dishes.length} dishes from the North, Central and South. Everything is cooked to order.`
                : `${menuStore.dishes.length} món của ba miền, món nào cũng nấu khi khách gọi.`
            }}
          </template>
          <template v-else>
            {{ isEn ? "Dishes from the North, Central and South, cooked to order." : "Món ba miền, nấu khi khách gọi." }}
          </template>
        </p>
      </header>

      <div class="menu-layout">
        <MenuFilters
          v-model:search="searchQuery"
          v-model:region="selectedRegion"
          v-model:category="selectedCategory"
          :dishes="menuStore.dishes || []"
          :categories="menuStore.categories || []"
          @clear-search="clearSearch"
        />

        <!-- Danh sách món -->
        <section class="menu-main" aria-live="polite">
          <div class="menu-toolbar">
            <p class="result-line">
              <template v-if="hasFilter">
                {{ isEn ? `${filteredDishes.length} matching dishes` : `${filteredDishes.length} món phù hợp` }}
                <button type="button" class="link-reset" @click="resetFilters">
                  {{ isEn ? "Clear filters" : "Bỏ lọc" }}
                </button>
              </template>
              <template v-else>
                {{ isEn ? `${filteredDishes.length} dishes` : `${filteredDishes.length} món` }}
              </template>
            </p>
            <label class="sort-label">
              <span class="visually-hidden">{{ isEn ? "Sort by" : "Sắp xếp" }}</span>
              <select v-model="selectedSort" class="form-select form-select-sm">
                <option value="DEFAULT">{{ isEn ? "By category" : "Theo danh mục" }}</option>
                <option value="PRICE_ASC">{{ isEn ? "Price, low to high" : "Giá thấp đến cao" }}</option>
                <option value="PRICE_DESC">{{ isEn ? "Price, high to low" : "Giá cao đến thấp" }}</option>
                <option value="NAME_ASC">{{ isEn ? "Name, A to Z" : "Tên A – Z" }}</option>
              </select>
            </label>
          </div>

          <!-- Đang tải -->
          <div v-if="menuStore.loading" class="dish-list" aria-busy="true">
            <div v-for="n in 6" :key="n" class="sk-row">
              <div class="sk sk-thumb"></div>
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
                <DishRow v-for="dish in group.items" :key="dish.id" :dish="dish" />
              </ul>
            </div>

            <MenuPager v-if="totalPages > 1" :page="currentPage" :total="totalPages" @go="goToPage" />
          </template>

          <!-- Không có món -->
          <div v-else class="menu-empty">
            <template v-if="hasFilter">
              <p class="empty-title">{{ isEn ? "No dish matches these filters." : "Không có món nào khớp bộ lọc này." }}</p>
              <p class="empty-text">
                {{
                  isEn
                    ? "Try another region or category, or clear the filters."
                    : "Thử miền hoặc danh mục khác, hoặc bỏ lọc để xem toàn bộ thực đơn."
                }}
              </p>
              <button type="button" class="btn btn-outline-dark" @click="resetFilters">
                {{ isEn ? "Clear filters" : "Bỏ lọc" }}
              </button>
            </template>
            <template v-else>
              <p class="empty-title">{{ isEn ? "The menu did not load." : "Chưa tải được thực đơn." }}</p>
              <p class="empty-text">
                {{ isEn ? "Check your connection, then load it again." : "Kiểm tra kết nối mạng rồi tải lại." }}
              </p>
              <button type="button" class="btn btn-danger" @click="reload">
                {{ isEn ? "Load the menu again" : "Tải lại thực đơn" }}
              </button>
            </template>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useMenuStore } from "@/stores/menuStore";
import { useLangStore } from "@/stores/langStore";
import { categoryIdOf, filterDishes } from "@/utils/menu";
import MenuFilters from "@/components/customer/menu/MenuFilters.vue";
import DishRow from "@/components/customer/menu/DishRow.vue";
import MenuPager from "@/components/customer/menu/MenuPager.vue";

const ITEMS_PER_PAGE = 12;

const menuStore = useMenuStore();
const langStore = useLangStore();
const route = useRoute();
const router = useRouter();

const isEn = computed(() => langStore.isEnglish);

// ═══ BỘ LỌC (đồng bộ một chiều từ query: ?search|q, ?region, ?category) ═══
const searchQuery = ref(route.query.search || route.query.q || "");
const selectedRegion = ref(route.query.region || "");
const selectedCategory = ref(route.query.category || "");
const selectedSort = ref("DEFAULT");
const currentPage = ref(1);

const hasFilter = computed(() => !!(searchQuery.value.trim() || selectedRegion.value || selectedCategory.value));

watch(
  () => route.query,
  (q) => {
    if (q.search !== undefined) searchQuery.value = q.search || "";
    else if (q.q !== undefined) searchQuery.value = q.q || "";
    if (q.region !== undefined) selectedRegion.value = q.region || "";
    if (q.category !== undefined) selectedCategory.value = q.category || "";
  },
);

// Đổi bất kỳ bộ lọc / cách sắp xếp nào thì quay về trang 1
watch([searchQuery, selectedRegion, selectedCategory, selectedSort], () => {
  currentPage.value = 1;
});

const clearSearch = () => {
  searchQuery.value = "";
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
  router.replace({ query: {} });
};

const reload = () => {
  menuStore.fetchCategories();
  menuStore.fetchDishes();
};

// ═══ DANH SÁCH ═══
const categoryOrder = computed(() => new Map((menuStore.categories || []).map((c, i) => [c.id, i])));

const filteredDishes = computed(() =>
  filterDishes(menuStore.dishes, {
    query: searchQuery.value,
    region: selectedRegion.value,
    category: selectedCategory.value,
    sort: selectedSort.value,
    categoryOrder: categoryOrder.value,
  }),
);

const totalPages = computed(() => Math.max(1, Math.ceil(filteredDishes.value.length / ITEMS_PER_PAGE)));

const paginatedDishes = computed(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE;
  return filteredDishes.value.slice(start, start + ITEMS_PER_PAGE);
});

const categoryName = (dish) => {
  if (typeof dish.category === "object" && dish.category?.name) return dish.category.name;
  const cat = (menuStore.categories || []).find((c) => c.id === dish.category);
  return cat?.name || (isEn.value ? "Other dishes" : "Món khác");
};

// Chỉ chia nhóm theo danh mục khi đang xem kiểu tờ thực đơn (mặc định, không tìm kiếm, không lọc danh mục)
const pageGroups = computed(() => {
  const items = paginatedDishes.value;
  const grouped = selectedSort.value === "DEFAULT" && !searchQuery.value.trim() && !selectedCategory.value;
  if (!grouped) return [{ key: "all", title: "", items }];

  const groups = [];
  for (const dish of items) {
    const key = categoryIdOf(dish) || "other";
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(dish);
    else groups.push({ key, title: categoryName(dish), items: [dish] });
  }
  return groups;
});

const goToPage = (page) => {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
};

watch(totalPages, (total) => {
  if (currentPage.value > total) currentPage.value = total;
});

onMounted(reload);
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

/* ---------- Thanh công cụ ---------- */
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

/* ---------- Danh sách món ---------- */
.dish-group + .dish-group {
  margin-top: 2.25rem;
}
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

/* Skeleton */
.sk-row {
  display: flex;
  gap: 1rem;
  padding: 0.9rem 0;
  border-bottom: 1px solid var(--line);
}
.sk {
  background: linear-gradient(90deg, #e4e8e5 0%, #f2f4f2 50%, #e4e8e5 100%);
  background-size: 200% 100%;
  animation: sk 1.2s linear infinite;
  border-radius: var(--r-sm);
}
.sk-thumb {
  width: 96px;
  height: 96px;
  flex-shrink: 0;
  border-radius: var(--r-md);
}
.sk-line {
  height: 12px;
  margin-bottom: 10px;
}
@keyframes sk {
  to {
    background-position: -200% 0;
  }
}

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
  .sk {
    animation: none;
  }
}

@media (max-width: 991.98px) {
  .menu-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
  }
}

@media (max-width: 575.98px) {
  .menu-page {
    padding-top: 1.5rem;
  }
  .menu-head {
    margin-bottom: 1.25rem;
  }
  .dish-list {
    grid-template-columns: minmax(0, 1fr);
  }
  .sk-thumb {
    width: 76px;
    height: 76px;
  }
  .menu-toolbar {
    flex-wrap: wrap;
  }
}
</style>
