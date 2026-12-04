<template>
  <div class="kpis">
    <div v-for="card in cards" :key="card.label" class="kpi">
      <small><i :class="['fa-solid', card.icon]"></i> {{ card.label }}</small>
      <b class="num">{{ card.value }}</b>
      <span class="d">{{ card.note }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  stats: { type: Object, required: true },
  users: { type: Array, default: () => [] },
});

// Thống kê từ BE; nếu chưa có thì đếm tạm trên trang đang xem
const countBy = (key, value) => props.users.filter((u) => u[key] === value).length;

const cards = computed(() => [
  {
    label: "Tổng nhân sự",
    value: props.stats.totalStaff || props.users.length,
    note: `${props.stats.activeStaff || 0} người đang làm`,
    color: "danger",
    valueClass: "text-dark",
    icon: "fa-users",
  },
  {
    label: "Quản lý",
    value: props.stats.managers || countBy("role", "manager"),
    note: "giám sát và chia ca",
    color: "primary",
    valueClass: "text-primary",
    icon: "fa-user-tie",
  },
  {
    label: "Bếp",
    value: props.stats.kitchenStaff || countBy("department", "KITCHEN"),
    note: "đầu bếp và phụ bếp",
    color: "warning",
    valueClass: "text-warning",
    icon: "fa-fire-burner",
  },
  {
    label: "Phục vụ & thu ngân",
    value: props.stats.serviceStaff || countBy("department", "SERVICE"),
    note: "tiếp tân, gọi món, thu ngân",
    color: "success",
    valueClass: "text-success",
    icon: "fa-bell-concierge",
  },
]);
</script>
