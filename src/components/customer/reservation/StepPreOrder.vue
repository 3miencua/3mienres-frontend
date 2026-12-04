<template>
  <div>
    <div class="alert ok">
      <i class="fa-solid fa-kitchen-set"></i>
      <span>{{
        isEnglish
          ? "Optional. Pre-ordered dishes are prepared to reach your table as you sit down. They need a 50% deposit, deducted from your bill."
          : "Không bắt buộc. Món đặt trước được bếp chuẩn bị để lên ngay khi bạn đến, cần cọc 50% và được trừ vào hóa đơn."
      }}</span>
    </div>

    <div class="box">
      <div class="srch">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input
          v-model="dishSearchKeyword"
          type="search"
          :aria-label="isEnglish ? 'Search dishes' : 'Tìm món'"
          :placeholder="isEnglish ? 'Search a dish' : 'Tìm món'"
        />
      </div>
      <div v-if="menuCategories.length" class="tabs" role="group" :aria-label="isEnglish ? 'Category' : 'Danh mục'">
        <button type="button" :class="{ on: selectedCategory === 'ALL' }" @click="selectedCategory = 'ALL'">
          {{ isEnglish ? "All" : "Tất cả" }}
        </button>
        <button
          v-for="cat in menuCategories"
          :key="cat"
          type="button"
          :class="{ on: selectedCategory === cat }"
          @click="selectedCategory = cat"
        >
          {{ cat }}
        </button>
      </div>

      <div v-for="dish in filteredDishes" :key="dish.id" class="line">
        <img :src="getImageUrl(dish.image)" alt="" class="thumb" width="64" height="64" loading="lazy" @error="onImgError" />
        <div class="nm">
          <b>{{ dish.name }}</b>
          <div v-if="dish.description" class="nt">{{ dish.description }}</div>
        </div>
        <b class="num">{{ dish.price.toLocaleString("vi-VN") }}đ</b>
        <button
          v-if="qtyOf(dish.id) === 0"
          type="button"
          class="btn ghost sm"
          :aria-label="(isEnglish ? 'Add ' : 'Thêm ') + dish.name"
          @click="$emit('update-qty', dish.id, 1)"
        >
          <i class="fa-solid fa-plus"></i> {{ isEnglish ? "Add" : "Thêm" }}
        </button>
        <div v-else class="qty" role="group" :aria-label="dish.name">
          <button
            type="button"
            :aria-label="(isEnglish ? 'One less ' : 'Bớt một ') + dish.name"
            @click="$emit('update-qty', dish.id, -1)"
          >
            <i class="fa-solid fa-minus"></i>
          </button>
          <span aria-live="polite">{{ qtyOf(dish.id) }}</span>
          <button
            type="button"
            :aria-label="(isEnglish ? 'One more ' : 'Thêm một ') + dish.name"
            @click="$emit('update-qty', dish.id, 1)"
          >
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
      </div>
      <p v-if="filteredDishes.length === 0" class="muted none">
        {{
          dishes.length
            ? isEnglish
              ? "No dish matches. Try another word or category."
              : "Không có món khớp. Thử từ khác hoặc danh mục khác."
            : isEnglish
              ? "The menu did not load. You can skip this step and order at the table."
              : "Chưa tải được thực đơn. Bạn có thể bỏ qua bước này và gọi món tại bàn."
        }}
      </p>
    </div>

    <div class="bk-act">
      <button type="button" class="btn ghost" @click="$emit('back')">
        <i class="fa-solid fa-arrow-left"></i> {{ isEnglish ? "Change time / table" : "Đổi giờ / bàn" }}
      </button>
      <button type="button" class="btn pri lg" @click="$emit('next')">
        <template v-if="selectedDishesList.length">
          {{ isEnglish ? `Review (${itemCount} dishes)` : `Tiếp tục xác nhận (${itemCount} món)` }}
        </template>
        <template v-else>{{ isEnglish ? "Skip, order at the table" : "Bỏ qua, gọi món tại bàn" }}</template>
        <i class="fa-solid fa-arrow-right"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { getImageUrl, onImgError } from "../../../utils/imageHelper";

const props = defineProps({
  dishes: {
    type: Array,
    default: () => [],
  },
  preOrders: {
    type: Object,
    default: () => ({}),
  },
  guestsCount: {
    type: Number,
    default: 2,
  },
  isEnglish: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["back", "next", "update-qty", "remove-dish"]);

const selectedCategory = ref("ALL");
const dishSearchKeyword = ref("");

const menuCategories = computed(() => {
  const set = new Set();
  props.dishes.forEach((d) => {
    if (d.category?.name) set.add(d.category.name);
    else if (d.category) set.add(d.category);
  });
  return Array.from(set);
});

const filteredDishes = computed(() => {
  return props.dishes.filter((d) => {
    const catName = d.category?.name || d.category || "";
    const matchCat = selectedCategory.value === "ALL" || catName === selectedCategory.value;
    const matchKeyword = !dishSearchKeyword.value || d.name.toLowerCase().includes(dishSearchKeyword.value.toLowerCase());
    return matchCat && matchKeyword && d.availability !== false;
  });
});

const selectedDishesList = computed(() => {
  const list = [];
  for (const [dishId, qty] of Object.entries(props.preOrders)) {
    if (qty > 0) {
      const dish = props.dishes.find((d) => d.id === dishId);
      if (dish) list.push({ dish, quantity: qty });
    }
  }
  return list;
});

const qtyOf = (dishId) => props.preOrders[dishId] || 0;

const itemCount = computed(() => selectedDishesList.value.reduce((n, i) => n + i.quantity, 0));
</script>

<style scoped>
.srch {
  position: relative;
  margin-bottom: 14px;
}
.srch > i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--mut);
}
.srch input {
  width: 100%;
  height: 42px;
  padding: 0 12px 0 36px;
  border: 1.5px solid var(--line);
  border-radius: var(--r-sm);
  font: inherit;
  font-size: 14px;
}
.srch input:focus {
  outline: none;
  border-color: var(--son);
}
.tabs {
  overflow-x: auto;
  flex-wrap: nowrap;
}
.tabs button {
  white-space: nowrap;
}
.nm {
  min-width: 0;
}
.nt {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.none {
  padding: 24px 0;
  text-align: center;
  margin: 0;
}
</style>
