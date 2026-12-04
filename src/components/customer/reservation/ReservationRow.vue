<template>
  <div class="rr" role="button" tabindex="0" :aria-expanded="open" @click="$emit('toggle')" @keydown.enter.self="$emit('toggle')">
    <span class="rr-main">
      <span class="rr-top">
        <b class="rr-code">{{ r.reservationCode }}</b>
        <span :class="['stat', st[1]]">{{ isEn ? st[2] : st[0] }}</span>
      </span>
      <span class="rr-meta">
        <span><i class="fa-regular fa-clock"></i> {{ when }}</span>
        <span><i class="fa-solid fa-users"></i> {{ r.guestsCount }} {{ isEn ? "guests" : "khách" }}</span>
        <span v-if="r.tables?.length">
          <i class="fa-solid fa-chair"></i>
          {{ r.tables.map((t) => (isEn ? "T" : "Bàn ") + t.tableNumber).join(", ") }}
        </span>
        <span v-if="r.preOrderDishes?.length">
          <i class="fa-solid fa-utensils"></i> {{ r.preOrderDishes.length }} {{ isEn ? "pre-ordered" : "món đặt trước" }}
        </span>
      </span>
    </span>
    <router-link
      v-if="r.status === 'ARRIVED'"
      :to="`/goi-mon?session=${r.session?.sessionCode || r.sessionCode || r.reservationCode}`"
      class="btn pri sm"
      @click.stop
    >
      <i class="fa-solid fa-utensils"></i> {{ isEn ? "Order more" : "Gọi thêm món" }}
    </router-link>
    <i :class="['fa-solid fa-chevron-down rr-arrow', { up: open }]"></i>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  r: { type: Object, required: true },
  open: { type: Boolean, default: false },
  isEn: { type: Boolean, default: false },
});
defineEmits(["toggle"]);

// [nhãn VI, màu .stat, nhãn EN] — màu theo prototype-v2
const STATUS = {
  PENDING: ["Chờ xác nhận", "y", "Pending"],
  CONFIRMED: ["Đã xác nhận", "b", "Confirmed"],
  ARRIVED: ["Đã đến", "g", "Seated"],
  COMPLETED: ["Hoàn tất", "k", "Completed"],
  NO_SHOW: ["Không đến", "r", "No-show"],
  CANCELLED: ["Đã hủy", "k", "Cancelled"],
};
const st = computed(() => STATUS[props.r.status] || [props.r.status, "k", props.r.status]);
const when = computed(() =>
  new Date(props.r.startAt).toLocaleString(props.isEn ? "en-US" : "vi-VN", { dateStyle: "medium", timeStyle: "short" }),
);
</script>

<style scoped>
.rr {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 16px 18px;
  border: 0;
  background: none;
  text-align: left;
  color: var(--muc);
}
.rr:hover {
  background: var(--gao);
}
.rr-main {
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 6px;
}
.rr-top {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.rr-code {
  font-family: var(--fd);
  font-size: 18px;
}
.rr-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  font-size: 13px;
  color: var(--mut);
}
.rr-meta i {
  color: var(--son);
  margin-right: 3px;
}
.rr-arrow {
  color: var(--mut);
  transition: transform 0.25s;
}
.rr-arrow.up {
  transform: rotate(180deg);
  color: var(--son);
}
</style>
