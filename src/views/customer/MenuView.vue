<template>
  <div class="qn wrap-n">
    <nav class="crumb">
      <router-link to="/">{{ isEn ? "Home" : "Trang chủ" }}</router-link>
      <span>/</span>
      <b>{{ isEn ? "Menu" : "Thực đơn" }}</b>
    </nav>

    <div class="menu-l">
      <MenuFilters
        v-model:search="searchQuery"
        v-model:region="selectedRegion"
        v-model:category="selectedCategory"
        v-model:price="selectedPrice"
        v-model:only-available="onlyAvailable"
        :dishes="menuStore.dishes || []"
        :categories="menuStore.categories || []"
        @clear-search="clearSearch"
        @reset="resetFilters"
      />

      <section class="menu-main" aria-live="polite">
        <div :class="['menu-hero', heroKey]">
          <img class="deco" :src="asset('brand/trong-dong/trong-dong-trang.svg')" alt="" aria-hidden="true" />
          <div class="hero-t">
            <span class="kick">{{ hero.kick }}</span>
            <h1>{{ hero.title }}</h1>
            <p>{{ hero.text }}</p>
          </div>
        </div>

        <div class="toolbar">
          <p class="muted cnt-l">
            <b>{{ filteredDishes.length }}</b> {{ isEn ? "dishes" : "món" }}
            <button v-if="hasFilter" type="button" class="link-reset" @click="resetFilters">
              {{ isEn ? "Clear filters" : "Bỏ lọc" }}
            </button>
          </p>
          <div class="sort">
            <span class="muted small">{{ isEn ? "Sort" : "Sắp xếp" }}</span>
            <BaseSelect
              v-model="selectedSort"
              size="sm"
              :aria-label="isEn ? 'Sort' : 'Sắp xếp'"
              :options="sortOptions"
            />
          </div>
        </div>

        <!-- Đang tải -->
        <div v-if="menuStore.loading" class="grid-m" aria-busy="true">
          <div v-for="n in 6" :key="n" class="sk-c">
            <div class="sk sk-pic"></div>
            <div class="sk sk-line" style="width: 40%"></div>
            <div class="sk sk-line" style="width: 80%"></div>
            <div class="sk sk-line" style="width: 30%"></div>
          </div>
        </div>

        <!-- Có món -->
        <template v-else-if="paginatedDishes.length">
          <div class="grid-m">
            <MenuDishCard v-for="dish in paginatedDishes" :key="dish.id" :dish="dish" show-category />
          </div>
          <MenuPager v-if="totalPages > 1" :page="currentPage" :total="totalPages" @go="goToPage" />
        </template>

        <!-- Không có món -->
        <div v-else class="empty">
          <div class="ei"><i class="fa-solid fa-bowl-food fa-2x"></i></div>
          <template v-if="hasFilter || menuStore.dishes.length">
            <h3>{{ isEn ? "No dish matches these filters" : "Không có món phù hợp" }}</h3>
            <p>
              {{
                isEn
                  ? "Try another region or category, or clear the filters."
                  : "Thử đổi miền, loại món hoặc xóa bộ lọc để xem toàn bộ thực đơn."
              }}
            </p>
            <button type="button" class="btn ghost" @click="resetFilters">
              {{ isEn ? "Clear filters" : "Xóa bộ lọc" }}
            </button>
          </template>
          <template v-else>
            <h3>{{ isEn ? "The menu did not load" : "Chưa tải được thực đơn" }}</h3>
            <p>{{ isEn ? "Check your connection, then load it again." : "Kiểm tra kết nối mạng rồi tải lại." }}</p>
            <button type="button" class="btn pri" @click="reload">
              {{ isEn ? "Load the menu again" : "Tải lại thực đơn" }}
            </button>
          </template>
        </div>
      </section>
    </div>

    <!-- Thanh nổi món đặt trước khi khách chọn từ Thực đơn -->
    <div v-if="preOrderDraftStore.totalCount > 0" class="pre-bar">
      <div class="pre-bar-in">
        <div class="pre-bar-info">
          <i class="fa-solid fa-utensils"></i>
          <span>
            {{
              isEn
                ? `Pre-selected ${preOrderDraftStore.totalCount} dish(es) for your table`
                : `Đã chọn trước ${preOrderDraftStore.totalCount} món cho bàn`
            }}
          </span>
        </div>
        <div class="pre-bar-acts">
          <button type="button" class="btn ghost sm" @click="preOrderDraftStore.clear()">
            {{ isEn ? "Clear" : "Xóa" }}
          </button>
          <router-link to="/dat-ban" class="btn pri sm">
            {{ isEn ? "Book a table now" : "Đặt bàn kèm món" }} <i class="fa-solid fa-arrow-right"></i>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useMenuStore } from "@/stores/menuStore";
import { useLangStore } from "@/stores/langStore";
import { usePreOrderDraftStore } from "@/stores/preOrderDraftStore";
import { filterDishes } from "@/utils/menu";
import { asset } from "@/utils/imageHelper";
import MenuFilters from "@/components/customer/menu/MenuFilters.vue";
import MenuPager from "@/components/customer/menu/MenuPager.vue";
import MenuDishCard from "@/components/customer/MenuDishCard.vue";
import BaseSelect from "@/components/common/BaseSelect.vue";

const ITEMS_PER_PAGE = 12;

const menuStore = useMenuStore();
const langStore = useLangStore();
const preOrderDraftStore = usePreOrderDraftStore();
const route = useRoute();
const router = useRouter();

const isEn = computed(() => langStore.isEnglish);
const sortOptions = computed(() => [
  { value: "DEFAULT", label: isEn.value ? "By category" : "Theo danh mục" },
  { value: "PRICE_ASC", label: isEn.value ? "Price, low to high" : "Giá thấp đến cao" },
  { value: "PRICE_DESC", label: isEn.value ? "Price, high to low" : "Giá cao đến thấp" },
  { value: "NAME_ASC", label: isEn.value ? "Name, A to Z" : "Tên A – Z" },
]);

// ═══ BỘ LỌC (đồng bộ một chiều từ query: ?search|q, ?region, ?category) ═══
const searchQuery = ref(route.query.search || route.query.q || "");
const selectedRegion = ref(route.query.region || "");
const selectedCategory = ref(route.query.category || "");
const selectedSort = ref("DEFAULT");
const selectedPrice = ref("");
const onlyAvailable = ref(false);
const currentPage = ref(1);

const hasFilter = computed(
  () =>
    !!(searchQuery.value.trim() || selectedRegion.value || selectedCategory.value || selectedPrice.value || onlyAvailable.value),
);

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
watch([searchQuery, selectedRegion, selectedCategory, selectedSort, selectedPrice, onlyAvailable], () => {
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
  selectedPrice.value = "";
  onlyAvailable.value = false;
  router.replace({ query: {} });
};

const reload = () => {
  menuStore.fetchCategories();
  menuStore.fetchDishes();
};

// ═══ BANNER THEO MIỀN ═══
const RK = { Bắc: "bac", Trung: "trung", Nam: "nam" };
const HERO = {
  all: {
    vi: ["Bắc · Trung · Nam", "Thực đơn ba miền", "Món ngon từ Hà Nội, Huế đến Sài Gòn — món nào cũng nấu khi khách gọi."],
    en: ["North · Central · South", "Three-region menu", "From Hanoi to Hue to Saigon — every dish is cooked to order."],
  },
  bac: {
    vi: ["Thanh tao · Hà Nội", "Thực đơn Miền Bắc", "Vị thanh, nước dùng trong, rau thơm vừa đủ."],
    en: ["Delicate · Hanoi", "Northern menu", "Clear broths, gentle flavours, fresh herbs."],
  },
  trung: {
    vi: ["Đậm đà · Huế · Hội An", "Thực đơn Miền Trung", "Cay nồng, mặn mà, đậm hương vị cố đô."],
    en: ["Bold · Hue · Hoi An", "Central menu", "Spicy, savoury and full of imperial-city flavour."],
  },
  nam: {
    vi: ["Phóng khoáng · Sài Gòn · Miền Tây", "Thực đơn Miền Nam", "Ngọt dịu, nhiều rau, đậm chất sông nước."],
    en: ["Generous · Saigon · Mekong", "Southern menu", "Sweet, herb-rich and full of river-delta character."],
  },
};
const heroKey = computed(() => RK[selectedRegion.value] || "all");
const hero = computed(() => {
  const [kick, title, text] = HERO[heroKey.value][isEn.value ? "en" : "vi"];
  return { kick, title, text };
});

// ═══ DANH SÁCH ═══
const categoryOrder = computed(() => new Map((menuStore.categories || []).map((c, i) => [c.id, i])));

const isSoldOut = (d) => d.availability === false || (!!d.status && d.status !== "AVAILABLE");
const priceOf = (d) => Number(d.discountPrice || d.price || 0);
const PRICE_TEST = {
  lt80: (p) => p < 80000,
  "80-150": (p) => p >= 80000 && p <= 150000,
  gt150: (p) => p > 150000,
};

const filteredDishes = computed(() => {
  let list = filterDishes(menuStore.dishes, {
    query: searchQuery.value,
    region: selectedRegion.value,
    category: selectedCategory.value,
    sort: selectedSort.value,
    categoryOrder: categoryOrder.value,
  });
  const test = PRICE_TEST[selectedPrice.value];
  if (test) list = list.filter((d) => test(priceOf(d)));
  if (onlyAvailable.value) list = list.filter((d) => !isSoldOut(d));
  return list;
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredDishes.value.length / ITEMS_PER_PAGE)));

const paginatedDishes = computed(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE;
  return filteredDishes.value.slice(start, start + ITEMS_PER_PAGE);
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
.menu-l {
  display: grid;
  grid-template-columns: 250px minmax(0, 1fr);
  gap: 30px;
  align-items: start;
  padding-bottom: 60px;
}

/* ---------- Banner miền ---------- */
.menu-hero {
  position: relative;
  overflow: hidden;
  min-height: 170px;
  display: flex;
  align-items: center;
  padding: 30px 34px;
  margin-bottom: 22px;
  border-radius: var(--r-lg);
  color: #fff;
  background: var(--son);
  transition: background-color 0.3s;
}
.menu-hero.bac {
  background: var(--bac);
}
.menu-hero.trung {
  background: var(--trung);
}
.menu-hero.nam {
  background: var(--nam);
}
.menu-hero .deco {
  position: absolute;
  right: -30px;
  top: -50px;
  width: 280px;
  opacity: 0.22;
  pointer-events: none;
}
.hero-t {
  position: relative;
  max-width: 520px;
}
.menu-hero .kick {
  color: var(--nghe);
}
.menu-hero h1 {
  font-family: var(--fd);
  font-size: 38px;
  line-height: 1.1;
  margin: 4px 0 0;
  color: #fff;
}
.menu-hero p {
  margin: 6px 0 0;
  opacity: 0.9;
}

/* ---------- Thanh công cụ ---------- */
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.cnt-l {
  margin: 0;
}
.cnt-l b {
  color: var(--muc);
}
.link-reset {
  border: 0;
  background: none;
  color: var(--son);
  font-weight: 700;
  padding: 0 0 0 8px;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.sort {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
}
.sort select {
  height: 38px;
  padding: 0 32px 0 12px;
  border: 1.5px solid var(--line);
  border-radius: var(--r-sm);
  background: #fff;
  font: inherit;
  font-size: 14px;
  color: var(--muc);
}
.sort select:focus {
  outline: none;
  border-color: var(--son);
}

/* ---------- Lưới món ---------- */
.grid-m {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

/* Skeleton */
.sk-c {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  overflow: hidden;
  padding-bottom: 12px;
}
.sk {
  background: linear-gradient(90deg, #efe7da 0%, #f8f3ea 50%, #efe7da 100%);
  background-size: 200% 100%;
  animation: sk 1.2s linear infinite;
  border-radius: var(--r-sm);
}
.sk-pic {
  aspect-ratio: 1 / 0.86;
  border-radius: 0;
  margin-bottom: 14px;
}
.sk-line {
  height: 12px;
  margin: 0 16px 10px;
}
@keyframes sk {
  to {
    background-position: -200% 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .sk {
    animation: none;
  }
  .menu-hero {
    transition: none;
  }
}

@media (max-width: 1100px) {
  .grid-m {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 960px) {
  .menu-l {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }
}
@media (max-width: 560px) {
  .menu-hero {
    padding: 24px 22px;
    min-height: 140px;
  }
  .menu-hero h1 {
    font-size: 30px;
  }
  .menu-hero .deco {
    width: 200px;
  }
  .grid-m {
    gap: 12px;
  }
  .toolbar {
    flex-wrap: wrap;
  }
}
.pre-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 16px;
  z-index: 1030;
  padding: 0 16px;
  pointer-events: none;
}
.pre-bar-in {
  max-width: 680px;
  margin: 0 auto;
  pointer-events: auto;
  background: var(--muc);
  color: #fff;
  border-radius: 999px;
  padding: 10px 16px 10px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  box-shadow: 0 10px 28px rgba(43, 29, 20, 0.28);
}
.pre-bar-info {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 14px;
}
.pre-bar-info i {
  color: var(--nghe);
}
.pre-bar-acts {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pre-bar-acts .btn.ghost {
  color: #fff;
  border-color: rgba(255, 255, 255, 0.3);
}
</style>
