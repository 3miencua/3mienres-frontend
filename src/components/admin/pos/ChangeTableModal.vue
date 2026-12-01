<template>
  <div
    class="modal d-block pos-backdrop"
    tabindex="-1"
    role="dialog"
    aria-modal="true"
    aria-labelledby="ct-title"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <form class="modal-content pos-modal" @submit.prevent="submit">
        <header class="pos-modal-head">
          <div>
            <h2 id="ct-title" class="sign pos-modal-title">Đổi bàn {{ currentTables }}</h2>
            <p class="pos-modal-sub">Bỏ chọn bàn cũ để chuyển khách đi, hoặc chọn thêm bàn trống để kê thêm.</p>
          </div>
          <button type="button" class="btn-close" aria-label="Đóng" @click="$emit('close')"></button>
        </header>

        <div class="pos-modal-body pos-modal-scroll">
          <fieldset>
            <legend class="pos-pick-area">Khách đang ngồi</legend>
            <div class="pos-pick-grid">
              <label v-for="t in currentList" :key="t.id" class="pos-pick" :class="{ on: isPicked(t.id) }">
                <input v-model="selectedTableIds" type="checkbox" :value="t.id" />
                <i v-if="isPicked(t.id)" class="fa-solid fa-check pos-pick-check" aria-hidden="true"></i>
                <span class="pos-pick-num">{{ t.tableNumber }}</span>
                <span class="pos-pick-cap">{{ t.capacity }} chỗ</span>
                <span class="pos-pick-note">{{ isPicked(t.id) ? "Giữ lại" : "Sẽ trả bàn" }}</span>
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend class="pos-pick-area">Bàn trống</legend>
            <div v-if="freeList.length === 0" class="pos-empty">Hiện không còn bàn trống.</div>
            <div v-else class="pos-pick-grid">
              <label
                v-for="t in freeList"
                :key="t.id"
                class="pos-pick"
                :class="{ on: isPicked(t.id), soon: !isPicked(t.id) && t.upcomingReservation }"
              >
                <input v-model="selectedTableIds" type="checkbox" :value="t.id" />
                <i v-if="isPicked(t.id)" class="fa-solid fa-check pos-pick-check" aria-hidden="true"></i>
                <span class="pos-pick-num">{{ t.tableNumber }}</span>
                <span class="pos-pick-cap">{{ t.capacity }} chỗ</span>
                <span v-if="t.upcomingReservation" class="pos-pick-note"
                  >Có khách đặt {{ timeOf(t.upcomingReservation.startAt) }}</span
                >
              </label>
            </div>
          </fieldset>

          <div v-if="error" class="alert alert-danger py-2 px-3 small mb-0" role="alert">{{ error }}</div>
        </div>

        <div class="result" :class="{ short: selectedTableIds.length && totalCapacity < guests }" aria-live="polite">
          <template v-if="selectedTableIds.length">
            Sau khi đổi: bàn <strong>{{ pickedNumbers }}</strong>, {{ totalCapacity }} chỗ cho {{ guests }} khách{{
              totalCapacity < guests ? ", chưa đủ chỗ" : ""
            }}
          </template>
          <template v-else>Chọn ít nhất một bàn cho khách.</template>
        </div>

        <footer class="pos-modal-foot">
          <button type="button" class="btn btn-outline-dark" @click="$emit('close')">Đóng</button>
          <button type="submit" class="btn btn-dark btn-lg" :disabled="!selectedTableIds.length || !changed">
            Chuyển sang bàn {{ pickedNumbers || "..." }}
          </button>
        </footer>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

const props = defineProps({
  session: {
    type: Object,
    required: true,
  },
  availableTables: {
    type: Array,
    default: () => [],
  },
  error: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["close", "submit"]);

const initialIds = (props.session.tables || []).map((t) => t.id || t);
const selectedTableIds = ref([...initialIds]);

const currentTables = computed(() => {
  return (props.session.tables || []).map((t) => t.tableNumber).join(" + ");
});

const currentList = computed(() => (props.session.tables || []).filter((t) => t && t.id));

const freeList = computed(() => props.availableTables.filter((t) => !initialIds.includes(t.id)));

const allTables = computed(() => [...currentList.value, ...freeList.value]);

const isPicked = (id) => selectedTableIds.value.includes(id);

const pickedList = computed(() => allTables.value.filter((t) => isPicked(t.id)));
const pickedNumbers = computed(() => pickedList.value.map((t) => t.tableNumber).join(" + "));
const totalCapacity = computed(() => pickedList.value.reduce((sum, t) => sum + (t.capacity || 0), 0));
const guests = computed(() => props.session.actualGuestsCount || 1);

const changed = computed(() => {
  const now = selectedTableIds.value;
  return now.length !== initialIds.length || now.some((id) => !initialIds.includes(id));
});

const timeOf = (d) => new Date(d).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

const submit = () => {
  if (!selectedTableIds.value.length) return;
  emit("submit", selectedTableIds.value);
};
</script>

<style scoped>
fieldset {
  border: 0;
  padding: 0;
  margin: 0;
}
legend {
  float: none;
}
.result {
  padding: 0.75rem 1.5rem;
  border-top: 1px solid var(--line);
  background: #fff;
  color: var(--cham);
  font-size: 0.9375rem;
}
.result.short {
  color: var(--cua-dark);
  background: var(--cua-soft);
}
@media (max-width: 575.98px) {
  .result {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}
</style>
