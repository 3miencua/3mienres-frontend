<template>
  <nav class="pager" :aria-label="isEn ? 'Menu pages' : 'Trang thực đơn'">
    <button
      type="button"
      class="pager-btn"
      :disabled="page <= 1"
      @click="$emit('go', page - 1)"
      :aria-label="isEn ? 'Previous page' : 'Trang trước'"
    >
      <i class="fa-solid fa-chevron-left"></i>
    </button>
    <button
      v-for="p in total"
      :key="p"
      type="button"
      :class="['pager-btn', { on: page === p }]"
      :aria-current="page === p ? 'page' : undefined"
      @click="$emit('go', p)"
    >
      {{ p }}
    </button>
    <button
      type="button"
      class="pager-btn"
      :disabled="page >= total"
      @click="$emit('go', page + 1)"
      :aria-label="isEn ? 'Next page' : 'Trang sau'"
    >
      <i class="fa-solid fa-chevron-right"></i>
    </button>
  </nav>
</template>

<script setup>
import { computed } from "vue";
import { useLangStore } from "@/stores/langStore";

defineProps({
  page: { type: Number, required: true },
  total: { type: Number, required: true },
});
defineEmits(["go"]);

const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);
</script>

<style scoped>
.pager {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  justify-content: center;
  margin-top: 32px;
}
.pager-btn {
  min-width: 40px;
  height: 40px;
  padding: 0 0.6rem;
  border-radius: 50%;
  border: 1.5px solid var(--line);
  background: #fff;
  color: var(--muc);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.pager-btn:hover:not(:disabled) {
  border-color: var(--son);
  color: var(--son);
}
.pager-btn.on {
  background: var(--son);
  border-color: var(--son);
  color: #fff;
}
.pager-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
