<template>
  <div
    class="modal d-block pos-backdrop"
    tabindex="-1"
    role="dialog"
    aria-modal="true"
    aria-labelledby="wi-title"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-dialog-centered modal-xl">
      <form class="modal-content pos-modal" @submit.prevent="handleSubmit">
        <header class="pos-modal-head">
          <div>
            <h2 id="wi-title" class="sign pos-modal-title">Nhận khách vào bàn</h2>
            <p class="pos-modal-sub">Dành cho khách đến thẳng quán, không đặt trước.</p>
          </div>
          <button type="button" class="btn-close" aria-label="Đóng" @click="$emit('close')"></button>
        </header>

        <div class="wi-grid">
          <!-- Khách -->
          <section class="wi-guest" aria-label="Thông tin khách">
            <span id="wi-guests-label" class="field-label">Số khách</span>
            <div class="guests" role="group" aria-labelledby="wi-guests-label">
              <button
                type="button"
                class="step"
                aria-label="Bớt một khách"
                :disabled="form.guestsCount <= 1"
                @click="decreaseGuests"
              >
                <i class="fa-solid fa-minus" aria-hidden="true"></i>
              </button>
              <input
                v-model.number="form.guestsCount"
                type="number"
                min="1"
                max="100"
                inputmode="numeric"
                class="guests-num sign"
                aria-labelledby="wi-guests-label"
                required
              />
              <button type="button" class="step" aria-label="Thêm một khách" @click="increaseGuests">
                <i class="fa-solid fa-plus" aria-hidden="true"></i>
              </button>
            </div>

            <div class="mb-3">
              <label class="field-label" for="wi-name">Tên khách</label>
              <input id="wi-name" v-model="form.customerName" type="text" class="form-control" autocomplete="off" required />
            </div>

            <div class="mb-3">
              <label class="field-label" for="wi-phone">Số điện thoại</label>
              <input
                id="wi-phone"
                v-model="form.customerPhone"
                type="tel"
                inputmode="tel"
                class="form-control"
                autocomplete="off"
                aria-describedby="wi-phone-hint"
              />
              <small id="wi-phone-hint" class="opt">Để tích điểm thành viên, có thể bỏ trống.</small>
            </div>

            <div>
              <label class="field-label" for="wi-notes">Ghi chú cho phục vụ</label>
              <textarea
                id="wi-notes"
                v-model="form.notes"
                rows="2"
                class="form-control"
                placeholder="Ví dụ: cần ghế trẻ em"
              ></textarea>
            </div>
          </section>

          <!-- Bàn -->
          <section class="wi-tables pos-modal-scroll" aria-labelledby="wi-tables-label">
            <div class="d-flex justify-content-between align-items-baseline mb-2">
              <span id="wi-tables-label" class="field-label mb-0">Chọn bàn</span>
              <span class="free-count">{{ availableTables.length }} bàn trống</span>
            </div>

            <div v-if="availableTables.length === 0" class="pos-empty">
              Quán đang kín bàn. Mời khách chờ hoặc gộp với một bàn đang ăn.
            </div>

            <fieldset v-for="(tablesInArea, areaName) in tablesByArea" v-else :key="areaName">
              <legend class="pos-pick-area">{{ areaName }}</legend>
              <div class="pos-pick-grid">
                <label
                  v-for="t in tablesInArea"
                  :key="t.id"
                  class="pos-pick"
                  :class="{ on: form.tableIds.includes(t.id), soon: t.upcomingReservation && !form.tableIds.includes(t.id) }"
                >
                  <input v-model="form.tableIds" type="checkbox" :value="t.id" />
                  <i v-if="form.tableIds.includes(t.id)" class="fa-solid fa-check pos-pick-check" aria-hidden="true"></i>
                  <span class="pos-pick-num">{{ t.tableNumber }}</span>
                  <span class="pos-pick-cap">{{ t.capacity }} chỗ</span>
                  <span v-if="t.upcomingReservation" class="pos-pick-note"
                    >Có khách đặt {{ timeOf(t.upcomingReservation.startAt) }}</span
                  >
                </label>
              </div>
            </fieldset>
          </section>
        </div>

        <div class="result" :class="resultTone" aria-live="polite">
          <template v-if="form.tableIds.length === 0">Chọn một hoặc vài bàn trống cho {{ form.guestsCount }} khách.</template>
          <template v-else>
            Bàn <strong>{{ pickedNumbers }}</strong>, {{ selectedTotalCapacity }} chỗ cho {{ form.guestsCount }} khách{{
              short ? ", chưa đủ chỗ, chọn thêm bàn" : ""
            }}.
          </template>
          <ul v-if="selectedUpcomingWarnings.length" class="warn">
            <li v-for="w in selectedUpcomingWarnings" :key="w.tableNumber">
              Bàn {{ w.tableNumber }} có khách {{ w.customerName || "đặt trước" }} lúc {{ w.timeStr }}, nhớ báo khách thời gian
              ngồi.
            </li>
          </ul>
        </div>

        <div v-if="error" class="alert alert-danger py-2 px-3 small mx-4 mt-3 mb-0" role="alert">{{ error }}</div>

        <footer class="pos-modal-foot">
          <button type="button" class="btn btn-outline-dark" :disabled="submitting" @click="$emit('close')">Đóng</button>
          <button type="submit" class="btn btn-danger btn-lg" :disabled="form.tableIds.length === 0 || submitting">
            <span v-if="submitting" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
            {{ form.tableIds.length ? `Mở bàn ${pickedNumbers}` : "Mở bàn" }}
          </button>
        </footer>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed, watch } from "vue";

const props = defineProps({
  availableTables: {
    type: Array,
    default: () => [],
  },
  error: {
    type: String,
    default: "",
  },
  // Bàn được chọn sẵn khi nhân viên bấm vào một bàn trống trên sơ đồ
  preselectTableIds: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["close", "submit"]);

const submitting = ref(false);

const form = reactive({
  customerName: "Khách Walk-in",
  customerPhone: "",
  guestsCount: 2,
  tableIds: [...props.preselectTableIds],
  notes: "",
});

const timeOf = (d) => new Date(d).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

const selectedTablesList = computed(() => {
  return props.availableTables.filter((t) => form.tableIds.includes(t.id));
});

const pickedNumbers = computed(() => selectedTablesList.value.map((t) => t.tableNumber).join(" + "));

const selectedTotalCapacity = computed(() => {
  return selectedTablesList.value.reduce((sum, t) => sum + (t.capacity || 0), 0);
});

const short = computed(() => form.tableIds.length > 0 && selectedTotalCapacity.value < form.guestsCount);

const selectedUpcomingWarnings = computed(() => {
  return selectedTablesList.value
    .filter((t) => !!t.upcomingReservation)
    .map((t) => ({
      tableNumber: t.tableNumber,
      customerName: t.upcomingReservation.customerName,
      timeStr: timeOf(t.upcomingReservation.startAt),
    }));
});

const resultTone = computed(() => {
  if (short.value || selectedUpcomingWarnings.value.length) return "warn-tone";
  if (form.tableIds.length) return "ok-tone";
  return "";
});

const tablesByArea = computed(() => {
  const grouped = {};
  for (const t of props.availableTables) {
    const areaName = t.area?.name || "Khu vực chung";
    (grouped[areaName] ||= []).push(t);
  }
  return grouped;
});

const decreaseGuests = () => {
  if (form.guestsCount > 1) form.guestsCount--;
};

const increaseGuests = () => {
  form.guestsCount++;
};

const handleSubmit = () => {
  if (!form.tableIds.length || submitting.value) return;
  submitting.value = true;
  emit("submit", { ...form });
};

// Có lỗi trả về thì cho bấm lại
watch(
  () => props.error,
  (v) => {
    if (v) submitting.value = false;
  },
);
</script>

<style scoped>
.wi-grid {
  display: grid;
  grid-template-columns: minmax(0, 320px) minmax(0, 1fr);
}
.wi-guest {
  padding: 1.25rem 1.5rem;
  border-right: 1px solid var(--line);
}
.wi-tables {
  padding: 1.25rem 1.5rem 0.25rem;
}
fieldset {
  border: 0;
  padding: 0;
  margin: 0;
}
legend {
  float: none;
}
.opt {
  display: block;
  margin-top: 0.3rem;
  font-size: 0.8125rem;
  color: var(--muted);
}
.free-count {
  font-size: 0.875rem;
  color: #2f7a4f;
  font-weight: 600;
}

.guests {
  display: grid;
  grid-template-columns: 56px 1fr 56px;
  align-items: stretch;
  border: 2px solid var(--cham);
  border-radius: var(--r-md);
  overflow: hidden;
  margin-bottom: 1.25rem;
  background: #fff;
}
.step {
  border: 0;
  background: var(--suong);
  color: var(--cham);
  font-size: 1.1rem;
}
.step:hover:not(:disabled) {
  background: var(--cham);
  color: #fff;
}
.step:disabled {
  opacity: 0.4;
}
.step:focus-visible {
  outline: 3px solid var(--cua);
  outline-offset: -3px;
}
.guests-num {
  width: 100%;
  border: 0;
  text-align: center;
  font-size: 3rem;
  line-height: 1;
  padding: 0.5rem 0;
  color: var(--cham);
  background: transparent;
  font-variant-numeric: tabular-nums;
  -moz-appearance: textfield;
}
.guests-num::-webkit-outer-spin-button,
.guests-num::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.guests-num:focus {
  outline: none;
}
.guests:focus-within {
  box-shadow: 0 0 0 3px var(--cua-soft);
}

.result {
  padding: 0.75rem 1.5rem;
  border-top: 1px solid var(--line);
  background: #fff;
  color: var(--cham);
  font-size: 0.9375rem;
}
.result.ok-tone {
  background: #e9f4ee;
  color: #1f5537;
}
.result.warn-tone {
  background: #fdf6e7;
  color: #7a4d0e;
}
.warn {
  margin: 0.25rem 0 0;
  padding-left: 1.1rem;
  font-size: 0.875rem;
}

@media (max-width: 767.98px) {
  .wi-grid {
    grid-template-columns: 1fr;
  }
  .wi-guest {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }
  .wi-tables.pos-modal-scroll {
    max-height: none;
    overflow: visible;
  }
}
@media (max-width: 575.98px) {
  .wi-guest,
  .wi-tables,
  .result {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}
</style>
