<template>
  <div class="step-panel">
    <h2 class="panel-title">{{ isEnglish ? "Want dishes ready when you sit down?" : "Muốn món lên ngay khi ngồi vào bàn?" }}</h2>
    <p class="panel-sub">
      {{
        isEnglish
          ? "Optional. Pre-ordered dishes need a 50% deposit, deducted from your bill."
          : "Không bắt buộc. Món đặt trước cần cọc 50%, được trừ vào hóa đơn."
      }}
    </p>

    <div class="pick-tools">
      <input
        v-model="dishSearchKeyword"
        type="search"
        class="form-control"
        :aria-label="isEnglish ? 'Search dishes' : 'Tìm món'"
        :placeholder="isEnglish ? 'Search a dish' : 'Tìm món'"
      />
      <div v-if="menuCategories.length" class="chip-row" role="group" :aria-label="isEnglish ? 'Category' : 'Danh mục'">
        <button type="button" :class="['chip', { on: selectedCategory === 'ALL' }]" @click="selectedCategory = 'ALL'">
          {{ isEnglish ? "All" : "Tất cả" }}
        </button>
        <button
          v-for="cat in menuCategories"
          :key="cat"
          type="button"
          :class="['chip', { on: selectedCategory === cat }]"
          @click="selectedCategory = cat"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <ul class="pick-list">
      <li v-for="dish in filteredDishes" :key="dish.id" :class="['pick-row', { has: qtyOf(dish.id) > 0 }]">
        <img :src="getImageUrl(dish.image)" alt="" class="pick-thumb" width="56" height="56" loading="lazy" />
        <div class="pick-info">
          <span class="pick-name">{{ dish.name }}</span>
          <span class="pick-price">{{ dish.price.toLocaleString("vi-VN") }}đ</span>
        </div>
        <button
          v-if="qtyOf(dish.id) === 0"
          type="button"
          class="btn btn-sm btn-outline-danger pick-add"
          :aria-label="(isEnglish ? 'Add ' : 'Thêm ') + dish.name"
          @click="$emit('update-qty', dish.id, 1)"
        >
          {{ isEnglish ? "Add" : "Thêm" }}
        </button>
        <div v-else class="qty" role="group" :aria-label="dish.name">
          <button
            type="button"
            class="qty-btn"
            :aria-label="(isEnglish ? 'One less ' : 'Bớt một ') + dish.name"
            @click="$emit('update-qty', dish.id, -1)"
          >
            <i class="fa-solid fa-minus"></i>
          </button>
          <span class="qty-val" aria-live="polite">{{ qtyOf(dish.id) }}</span>
          <button
            type="button"
            class="qty-btn"
            :aria-label="(isEnglish ? 'One more ' : 'Thêm một ') + dish.name"
            @click="$emit('update-qty', dish.id, 1)"
          >
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
      </li>
      <li v-if="filteredDishes.length === 0" class="pick-empty">
        {{
          dishes.length
            ? isEnglish
              ? "No dish matches. Try another word or category."
              : "Không có món khớp. Thử từ khác hoặc danh mục khác."
            : isEnglish
              ? "The menu did not load. You can skip this step and order at the table."
              : "Chưa tải được thực đơn. Bạn có thể bỏ qua bước này và gọi món tại bàn."
        }}
      </li>
    </ul>

    <p v-if="selectedDishesList.length" class="pick-sum">
      {{ isEnglish ? `${itemCount} dishes, ` : `${itemCount} món, ` }}
      <strong>{{ preOrderTotal.toLocaleString("vi-VN") }}đ</strong
      ><span>{{ isEnglish ? ", deposit" : ", cọc" }} {{ totalDeposit.toLocaleString("vi-VN") }}đ</span>
    </p>

    <div class="panel-actions">
      <button type="button" @click="$emit('back')" class="btn btn-outline-dark">
        {{ isEnglish ? "Back" : "Quay lại" }}
      </button>
      <button type="button" @click="$emit('next')" class="btn btn-danger btn-lg px-4">
        {{
          selectedDishesList.length
            ? isEnglish
              ? "Review booking"
              : "Xem lại đơn"
            : isEnglish
              ? "Skip, order at the table"
              : "Bỏ qua, gọi món tại bàn"
        }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { getImageUrl } from "../../../utils/imageHelper";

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

const preOrderTotal = computed(() => {
  return selectedDishesList.value.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
});

const baseDeposit = computed(() => {
  return props.guestsCount >= 4 || preOrderTotal.value > 0 ? 100000 : 0;
});

const totalDeposit = computed(() => {
  return Math.round(preOrderTotal.value * 0.5) + baseDeposit.value;
});

const qtyOf = (dishId) => props.preOrders[dishId] || 0;

const itemCount = computed(() => selectedDishesList.value.reduce((n, i) => n + i.quantity, 0));
</script>

<style scoped>
.pick-tools {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.pick-list {
  list-style: none;
  margin: 0 0 1rem;
  padding: 0;
  max-height: 460px;
  overflow-y: auto;
  border-top: 1px solid var(--line);
}
.pick-row {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.65rem 0.25rem;
  border-bottom: 1px solid var(--line);
}
.pick-row.has {
  background: var(--cua-soft);
}
.pick-thumb {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: var(--r-sm);
  background: var(--suong);
  flex-shrink: 0;
}
.pick-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}
.pick-name {
  font-weight: 600;
  color: var(--cham);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pick-price {
  font-size: 0.875rem;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.pick-add {
  min-width: 72px;
}
.qty {
  display: flex;
  align-items: center;
  border: 1px solid var(--cua);
  border-radius: 999px;
  background: var(--vo-so);
}
.qty-btn {
  width: 34px;
  height: 34px;
  border: 0;
  background: transparent;
  color: var(--cua);
  border-radius: 50%;
}
.qty-btn:hover {
  background: var(--cua-soft);
}
.qty-val {
  min-width: 1.5rem;
  text-align: center;
  font-weight: 700;
  color: var(--cham);
  font-variant-numeric: tabular-nums;
}
.pick-empty {
  padding: 2rem 0.5rem;
  text-align: center;
  color: var(--muted);
}
.pick-sum {
  margin: 0 0 1rem;
  color: var(--cham);
}
.pick-sum span {
  color: var(--muted);
}
</style>
