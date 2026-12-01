<template>
  <aside class="menu-filters" :aria-label="isEn ? 'Filter dishes' : 'Lọc món'">
    <div class="search-box">
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      <input
        v-model="search"
        type="search"
        class="form-control"
        :aria-label="isEn ? 'Search dishes' : 'Tìm món'"
        :placeholder="isEn ? 'Search a dish or ingredient' : 'Tìm tên món, nguyên liệu'"
      />
      <button
        v-if="search"
        type="button"
        class="search-clear"
        @click="$emit('clear-search')"
        :aria-label="isEn ? 'Clear search' : 'Xóa tìm kiếm'"
      >
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>

    <h2 class="filter-heading">{{ isEn ? "Region" : "Miền" }}</h2>
    <div class="region-filter" role="radiogroup" :aria-label="isEn ? 'Region' : 'Miền'">
      <button
        v-for="r in REGION_OPTIONS"
        :key="r.value || 'all'"
        type="button"
        role="radio"
        :aria-checked="region === r.value"
        :class="['region-opt', r.cls, { on: region === r.value }]"
        @click="region = r.value"
      >
        <span class="region-opt-name">{{ isEn ? r.en : r.vi }}</span>
        <span class="region-opt-count">{{ regionCount(r.value) }}</span>
      </button>
    </div>

    <template v-if="categories.length">
      <h2 class="filter-heading">{{ isEn ? "Category" : "Danh mục" }}</h2>
      <div class="cat-filter">
        <button
          type="button"
          :class="['cat-opt', { on: category === '' }]"
          :aria-pressed="category === ''"
          @click="category = ''"
        >
          <span>{{ isEn ? "All categories" : "Tất cả" }}</span>
          <span class="cat-count">{{ categoryCount("") }}</span>
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          :class="['cat-opt', { on: category === cat.id }]"
          :aria-pressed="category === cat.id"
          @click="category = cat.id"
        >
          <span>{{ cat.name }}</span>
          <span class="cat-count">{{ categoryCount(cat.id) }}</span>
        </button>
      </div>
    </template>
  </aside>
</template>

<script setup>
import { computed } from "vue";
import { useLangStore } from "@/stores/langStore";
import { REGION_OPTIONS, categoryIdOf } from "@/utils/menu";

const props = defineProps({
  dishes: { type: Array, default: () => [] },
  categories: { type: Array, default: () => [] },
});
defineEmits(["clear-search"]);

const search = defineModel("search", { type: String, default: "" });
const region = defineModel("region", { type: String, default: "" });
const category = defineModel("category", { type: [String, Number], default: "" });

const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

// Số món của mỗi lựa chọn, tính theo bộ lọc còn lại
const regionCount = (r) =>
  props.dishes.filter((d) => (!r || d.region === r) && (!category.value || categoryIdOf(d) === category.value)).length;

const categoryCount = (catId) =>
  props.dishes.filter((d) => (!catId || categoryIdOf(d) === catId) && (!region.value || d.region === region.value)).length;
</script>

<style scoped>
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
.search-box input[type="search"]::-webkit-search-cancel-button {
  display: none;
}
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
.search-clear:hover {
  color: var(--cua);
}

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
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}
.region-opt:hover {
  border-color: var(--region);
}
.region-opt.on {
  background: var(--region);
  border-color: var(--region);
  color: #fff;
}
.region-opt.region-trung.on {
  color: var(--cham-deep);
}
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
.cat-opt:hover {
  background: rgba(28, 42, 74, 0.06);
}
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

@media (max-width: 991.98px) {
  .menu-filters {
    position: static;
  }
  .search-box {
    margin-bottom: 1rem;
  }
  .filter-heading {
    display: none;
  }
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
  .cat-filter::-webkit-scrollbar {
    display: none;
  }
  .cat-opt {
    flex-shrink: 0;
    border: 1px solid var(--line);
    background: var(--vo-so);
    white-space: nowrap;
  }
  .cat-opt.on {
    border-color: var(--cua);
  }
}

@media (max-width: 575.98px) {
  .region-filter {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
