<template>
  <aside class="flt" :aria-label="isEn ? 'Filter dishes' : 'Bộ lọc'">
    <div class="srch">
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      <input
        v-model="search"
        type="search"
        :aria-label="isEn ? 'Search dishes' : 'Tìm món'"
        :placeholder="isEn ? 'Dish or ingredient…' : 'Tên món, nguyên liệu…'"
      />
      <button v-if="search" type="button" :aria-label="isEn ? 'Clear search' : 'Xóa tìm kiếm'" @click="$emit('clear-search')">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>

    <fieldset>
      <legend>{{ isEn ? "Region" : "Miền" }}</legend>
      <label v-for="r in REGION_OPTIONS" :key="r.value || 'all'">
        <input v-model="region" type="radio" name="flt-rg" :value="r.value" />
        <i v-if="r.value" :class="['rdot', KEY[r.value]]" aria-hidden="true"></i>
        {{ isEn ? r.en : r.vi }}
        <span class="cnt">{{ regionCount(r.value) }}</span>
      </label>
    </fieldset>

    <fieldset v-if="categories.length">
      <legend>{{ isEn ? "Category" : "Loại món" }}</legend>
      <label>
        <input v-model="category" type="radio" name="flt-cat" value="" />
        {{ isEn ? "All categories" : "Tất cả" }}
        <span class="cnt">{{ categoryCount("") }}</span>
      </label>
      <label v-for="cat in categories" :key="cat.id">
        <input v-model="category" type="radio" name="flt-cat" :value="cat.id" />
        {{ cat.name }}
        <span class="cnt">{{ categoryCount(cat.id) }}</span>
      </label>
    </fieldset>

    <fieldset>
      <legend>{{ isEn ? "Options" : "Tùy chọn" }}</legend>
      <label>
        <input v-model="onlyAvailable" type="checkbox" />
        {{ isEn ? "Available today only" : "Chỉ món còn hôm nay" }}
      </label>
    </fieldset>

    <fieldset>
      <legend>{{ isEn ? "Price" : "Giá" }}</legend>
      <label v-for="p in PRICE_OPTIONS" :key="p.value">
        <input v-model="price" type="radio" name="flt-pr" :value="p.value" />
        {{ isEn ? p.en : p.vi }}
      </label>
    </fieldset>

    <button type="button" class="btn ghost sm block" @click="$emit('reset')">
      {{ isEn ? "Clear filters" : "Xóa bộ lọc" }}
    </button>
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
defineEmits(["clear-search", "reset"]);

const search = defineModel("search", { type: String, default: "" });
const region = defineModel("region", { type: String, default: "" });
const category = defineModel("category", { type: [String, Number], default: "" });
const price = defineModel("price", { type: String, default: "" });
const onlyAvailable = defineModel("onlyAvailable", { type: Boolean, default: false });

const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

const KEY = { Bắc: "bac", Trung: "trung", Nam: "nam" };
const PRICE_OPTIONS = [
  { value: "", vi: "Mọi mức giá", en: "Any price" },
  { value: "lt80", vi: "Dưới 80.000đ", en: "Under 80,000đ" },
  { value: "80-150", vi: "80.000 – 150.000đ", en: "80,000 – 150,000đ" },
  { value: "gt150", vi: "Trên 150.000đ", en: "Over 150,000đ" },
];

// Số món của mỗi lựa chọn, tính theo bộ lọc còn lại
const regionCount = (r) =>
  props.dishes.filter((d) => (!r || d.region === r) && (!category.value || categoryIdOf(d) === category.value)).length;

const categoryCount = (catId) =>
  props.dishes.filter((d) => (!catId || categoryIdOf(d) === catId) && (!region.value || d.region === region.value)).length;
</script>

<style scoped>
.flt {
  position: sticky;
  top: 96px;
}
.srch {
  position: relative;
}
.srch > i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--mut);
  pointer-events: none;
}
.srch input {
  width: 100%;
  height: 42px;
  padding: 0 34px 0 36px;
  border: 1.5px solid var(--line);
  border-radius: var(--r-sm);
  background: #fff;
  font: inherit;
  font-size: 14px;
}
.srch input:focus {
  outline: none;
  border-color: var(--son);
}
.srch input::-webkit-search-cancel-button {
  display: none;
}
.srch button {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--mut);
}
.srch button:hover {
  background: var(--gao);
}
fieldset {
  border: 0;
  margin: 0;
  padding: 0;
}
legend {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--mut);
  margin: 18px 0 8px;
  padding: 0;
}
label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
  font-size: 14px;
  cursor: pointer;
}
label input {
  accent-color: var(--son);
  width: 16px;
  height: 16px;
  margin: 0;
}
.cnt {
  margin-left: auto;
  font-size: 12px;
  color: var(--mut);
}
.rdot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.rdot.bac {
  background: var(--bac);
}
.rdot.trung {
  background: var(--trung);
}
.rdot.nam {
  background: var(--nam);
}
.btn.block {
  margin-top: 16px;
}
@media (max-width: 960px) {
  .flt {
    position: static;
  }
}
</style>
