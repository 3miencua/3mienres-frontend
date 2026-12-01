<template>
  <div
    class="modal d-block pos-backdrop"
    tabindex="-1"
    role="dialog"
    aria-modal="true"
    aria-labelledby="order-title"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
      <div class="modal-content od">
        <header class="od-head">
          <div>
            <h2 id="order-title" class="sign od-title">Gọi món bàn {{ tableNumbers }}</h2>
            <p class="od-sub">{{ session.customerName || "Khách tại quán" }}, {{ session.actualGuestsCount || 1 }} người</p>
          </div>
          <button type="button" class="btn-close" aria-label="Đóng" @click="$emit('close')"></button>
        </header>

        <div class="od-body">
          <!-- Chọn món -->
          <section class="od-menu" aria-label="Danh sách món">
            <div class="od-tools">
              <div class="od-search">
                <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                <input
                  ref="searchRef"
                  v-model="searchQuery"
                  type="search"
                  class="form-control"
                  placeholder="Tìm món"
                  aria-label="Tìm món"
                />
              </div>
              <div class="chip-row" role="tablist" aria-label="Lọc theo nơi làm món">
                <button
                  v-for="opt in stationOptions"
                  :key="opt.id"
                  type="button"
                  role="tab"
                  class="chip"
                  :class="{ active: activeStationFilter === opt.id }"
                  :aria-selected="activeStationFilter === opt.id"
                  @click="activeStationFilter = opt.id"
                >
                  {{ opt.label }}
                </button>
              </div>
            </div>

            <div class="od-grid">
              <button
                v-for="dish in filteredDishes"
                :key="dish.id"
                type="button"
                class="od-dish"
                :class="{ has: qtyOf(dish.id) > 0, off: dish.availability === false }"
                :disabled="dish.availability === false"
                :aria-label="`Thêm ${dish.name}, ${money(dish.price)}`"
                @click="addDishToOrder(dish)"
              >
                <span class="od-dish-name">{{ dish.name }}</span>
                <span class="od-dish-foot">
                  <span class="od-dish-price">{{ money(dish.price) }}</span>
                  <span class="od-dish-station">{{ dish.station === "BAR" ? "Quầy nước" : "Bếp" }}</span>
                </span>
                <span v-if="qtyOf(dish.id) > 0" class="od-dish-qty" aria-hidden="true">{{ qtyOf(dish.id) }}</span>
                <span v-if="dish.availability === false" class="od-dish-out">Hết</span>
              </button>
              <p v-if="!filteredDishes.length" class="od-empty">
                {{ dishList.length ? "Không có món nào khớp." : "Đang tải thực đơn…" }}
              </p>
            </div>
          </section>

          <!-- Phiếu gọi món -->
          <section class="od-slip" aria-label="Phiếu gửi bếp">
            <h3 class="od-slip-title">Phiếu gửi bếp</h3>

            <p v-if="!basket.length" class="od-slip-empty">Bấm vào món bên trái để thêm vào phiếu.</p>
            <ul v-else class="od-lines">
              <li v-for="(item, idx) in basket" :key="item.dishId" class="od-line">
                <div class="od-line-info">
                  <span class="od-line-name">{{ item.name }}</span>
                  <span class="od-line-amt">{{ money(item.price * item.quantity) }}</span>
                </div>
                <div class="qty" role="group" :aria-label="`Số lượng ${item.name}`">
                  <button
                    type="button"
                    class="qty-btn"
                    :aria-label="item.quantity === 1 ? `Bỏ ${item.name}` : `Bớt 1 ${item.name}`"
                    @click="updateQty(idx, -1)"
                  >
                    <i class="fa-solid" :class="item.quantity === 1 ? 'fa-trash-can' : 'fa-minus'" aria-hidden="true"></i>
                  </button>
                  <span class="qty-val" aria-live="polite">{{ item.quantity }}</span>
                  <button type="button" class="qty-btn" :aria-label="`Thêm 1 ${item.name}`" @click="updateQty(idx, 1)">
                    <i class="fa-solid fa-plus" aria-hidden="true"></i>
                  </button>
                </div>
              </li>
            </ul>

            <div class="od-notes">
              <label class="field-label" for="od-notes">Dặn bếp</label>
              <div class="od-tags">
                <button
                  v-for="tag in quickModifierTags"
                  :key="tag"
                  type="button"
                  class="od-tag"
                  :class="{ on: hasTag(tag) }"
                  :aria-pressed="hasTag(tag)"
                  @click="toggleModifierTag(tag)"
                >
                  {{ tag }}
                </button>
              </div>
              <input
                id="od-notes"
                v-model="orderNotes"
                type="text"
                class="form-control"
                placeholder="Ghi thêm cho bếp, ví dụ: ra món chính sau 15 phút"
              />
            </div>

            <div class="od-total">
              <span>{{ itemCount }} món</span>
              <strong>{{ money(basketTotal) }}</strong>
            </div>

            <div class="od-actions">
              <button type="button" class="btn btn-outline-dark" @click="$emit('close')">Đóng</button>
              <button type="button" class="btn btn-danger btn-lg" :disabled="!basket.length || sending" @click="handleSubmit">
                <span v-if="sending" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                Gửi bếp
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";

const props = defineProps({
  session: {
    type: Object,
    required: true,
  },
  dishes: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["close", "submit"]);

const searchQuery = ref("");
const activeStationFilter = ref("ALL"); // ALL | KITCHEN | BAR
const dishList = ref([...props.dishes]);
const basket = ref([]);
const orderNotes = ref("");
const sending = ref(false);
const searchRef = ref(null);

const stationOptions = [
  { id: "ALL", label: "Tất cả" },
  { id: "KITCHEN", label: "Món bếp" },
  { id: "BAR", label: "Đồ uống" },
];

const quickModifierTags = [
  "Ít cay",
  "Không ớt",
  "Không hành",
  "Ít đá",
  "Không đường",
  "Ra liền",
  "Ra sau",
  "Thêm nước lẩu",
  "Đậm đà",
];

const money = (n) => `${Number(n || 0).toLocaleString("vi-VN")}đ`;

const noteParts = () =>
  orderNotes.value
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

const hasTag = (tag) => noteParts().includes(tag);

const toggleModifierTag = (tag) => {
  const parts = noteParts();
  orderNotes.value = parts.includes(tag) ? parts.filter((x) => x !== tag).join(", ") : [...parts, tag].join(", ");
};

const tableNumbers = computed(() => {
  const tables = props.session?.tables || [];
  return (
    tables
      .filter(Boolean)
      .map((t) => t.tableNumber || t)
      .join(" + ") || "?"
  );
});

watch(
  () => props.dishes,
  (newVal) => {
    dishList.value = [...newVal];
  },
);

const normalize = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0111/g, "d");

const filteredDishes = computed(() => {
  const q = normalize(searchQuery.value.trim());
  return dishList.value.filter((d) => {
    const matchSearch = !q || normalize(d.name).includes(q);
    const matchStation = activeStationFilter.value === "ALL" || (d.station || "KITCHEN") === activeStationFilter.value;
    return matchSearch && matchStation;
  });
});

const qtyOf = (dishId) => basket.value.find((b) => b.dishId === dishId)?.quantity || 0;

const itemCount = computed(() => basket.value.reduce((n, i) => n + i.quantity, 0));

const basketTotal = computed(() => basket.value.reduce((sum, item) => sum + item.price * item.quantity, 0));

const addDishToOrder = (dish) => {
  const existing = basket.value.find((b) => b.dishId === dish.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    basket.value.push({
      dishId: dish.id,
      name: dish.name,
      price: dish.price,
      quantity: 1,
    });
  }
};

const updateQty = (idx, delta) => {
  const item = basket.value[idx];
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    basket.value.splice(idx, 1);
  }
};

const handleSubmit = async () => {
  if (!basket.value.length || sending.value) return;
  sending.value = true;
  try {
    await emit("submit", {
      items: basket.value,
      notes: orderNotes.value.trim() || "Nhân viên gọi món tại bàn qua POS",
    });
  } finally {
    // Hộp thoại sẽ đóng khi gửi thành công; nếu lỗi thì cho bấm lại
    setTimeout(() => (sending.value = false), 800);
  }
};

onMounted(() => {
  if (window.matchMedia("(pointer: fine)").matches) searchRef.value?.focus();
});
</script>

<style scoped>
.pos-backdrop {
  background: rgba(16, 24, 42, 0.55);
}
.od {
  border: 0;
  border-radius: var(--r-lg);
  overflow: hidden;
  background: var(--vo-so);
}
.od-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.1rem 1.5rem;
  border-bottom: 2px solid var(--cham);
}
.od-title {
  font-size: 1.75rem;
  line-height: 1;
  color: var(--cham);
  margin: 0;
}
.od-sub {
  margin: 0.35rem 0 0;
  color: var(--muted);
}

.od-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  min-height: 0;
  overflow: hidden;
  flex: 1;
}

/* Chọn món */
.od-menu {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 1rem 1.25rem;
  background: var(--suong);
}
.od-tools {
  display: grid;
  gap: 0.65rem;
  margin-bottom: 0.85rem;
}
.od-search {
  position: relative;
}
.od-search i {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
}
.od-search .form-control {
  padding-left: 2.4rem;
  min-height: 44px;
}

.od-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.5rem;
  overflow-y: auto;
  max-height: 58vh;
  padding: 2px;
  align-content: start;
}
.od-dish {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.5rem;
  min-height: 84px;
  padding: 0.6rem 0.7rem;
  text-align: left;
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  background: var(--vo-so);
  color: var(--cham);
}
.od-dish:hover:not(:disabled) {
  border-color: var(--cua);
}
.od-dish:active:not(:disabled) {
  transform: scale(0.98);
}
.od-dish:focus-visible {
  outline: 3px solid var(--cua);
  outline-offset: 1px;
}
.od-dish.has {
  border-color: var(--cua);
  box-shadow: inset 4px 0 0 var(--cua);
}
.od-dish.off {
  opacity: 0.5;
  cursor: not-allowed;
}
.od-dish-name {
  font-weight: 600;
  font-size: 0.9375rem;
  line-height: 1.25;
  padding-right: 1.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.od-dish-foot {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5rem;
}
.od-dish-price {
  font-weight: 700;
  color: var(--cua);
  font-variant-numeric: tabular-nums;
  font-size: 0.875rem;
}
.od-dish-station {
  font-size: 0.75rem;
  color: var(--muted);
}
.od-dish-qty {
  position: absolute;
  top: 0.45rem;
  right: 0.45rem;
  min-width: 1.6rem;
  height: 1.6rem;
  padding: 0 0.35rem;
  border-radius: 999px;
  background: var(--cua);
  color: #fff;
  font-weight: 700;
  font-size: 0.8125rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.od-dish-out {
  position: absolute;
  top: 0.45rem;
  right: 0.45rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--cua-dark);
}
.od-empty {
  grid-column: 1 / -1;
  color: var(--muted);
  padding: 2rem 0;
  text-align: center;
  margin: 0;
}

/* Phiếu gửi bếp */
.od-slip {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 1rem 1.25rem 1.25rem;
  border-left: 1px solid var(--line);
  overflow-y: auto;
}
.od-slip-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--cham);
  margin: 0 0 0.5rem;
}
.od-slip-empty {
  color: var(--muted);
  font-size: 0.9375rem;
  padding: 1.5rem 0;
  margin: 0;
  border-bottom: 1px dashed var(--line);
}
.od-lines {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 34vh;
  overflow-y: auto;
  border-bottom: 1px dashed var(--line);
}
.od-line {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.55rem 0;
  border-top: 1px solid var(--line);
}
.od-line:first-child {
  border-top: 0;
}
.od-line-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.od-line-name {
  font-weight: 600;
  color: var(--cham);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.od-line-amt {
  font-size: 0.875rem;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.qty {
  display: flex;
  align-items: center;
  border: 1px solid var(--cham);
  border-radius: 999px;
  flex-shrink: 0;
}
.qty-btn {
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--cham);
}
.qty-btn:hover {
  background: var(--suong);
}
.qty-btn:focus-visible {
  outline: 2px solid var(--cua);
  outline-offset: 1px;
}
.qty-val {
  min-width: 1.6rem;
  text-align: center;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--cham);
}

.od-notes {
  padding: 0.85rem 0;
}
.od-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: 0.5rem;
}
.od-tag {
  min-height: 34px;
  padding: 0.2rem 0.7rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--vo-so);
  color: var(--cham);
  font-size: 0.8125rem;
}
.od-tag:hover {
  border-color: var(--cham);
}
.od-tag.on {
  background: var(--cham);
  border-color: var(--cham);
  color: #fff;
}
.od-tag:focus-visible {
  outline: 2px solid var(--cua);
  outline-offset: 1px;
}

.od-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-top: auto;
  padding-top: 0.75rem;
  border-top: 2px solid var(--cham);
}
.od-total span {
  color: var(--muted);
}
.od-total strong {
  font-size: 1.5rem;
  color: var(--cua);
  font-variant-numeric: tabular-nums;
}
.od-actions {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem;
  margin-top: 0.85rem;
}
.od-actions .btn {
  min-height: 48px;
  font-weight: 700;
}

@media (max-width: 991.98px) {
  .od-body {
    grid-template-columns: minmax(0, 1fr);
    overflow-y: auto;
  }
  .od-grid {
    max-height: 44vh;
  }
  .od-slip {
    border-left: 0;
    border-top: 1px solid var(--line);
    overflow: visible;
  }
}
@media (max-width: 575.98px) {
  .od-head {
    padding: 1rem;
  }
  .od-menu,
  .od-slip {
    padding-left: 1rem;
    padding-right: 1rem;
  }
  .od-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (prefers-reduced-motion: reduce) {
  .od-dish:active:not(:disabled) {
    transform: none;
  }
}
</style>
