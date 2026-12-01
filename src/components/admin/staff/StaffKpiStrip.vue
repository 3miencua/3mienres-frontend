<template>
  <div class="row g-3 mb-4">
    <div v-for="card in cards" :key="card.label" class="col-6 col-lg-3">
      <div :class="['card border-0 rounded-4 shadow-2xs p-3 bg-white h-100 border-start border-4', `border-${card.color}`]">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <span class="text-muted fs-8 d-block mb-1">{{ card.label }}</span>
            <h3 :class="['fw-bold mb-0', card.valueClass]">{{ card.value }}</h3>
          </div>
          <div :class="['p-2.5 rounded-circle bg-opacity-15', `bg-${card.color}`, `text-${card.color}`]">
            <i :class="['fa-solid fs-5', card.icon]"></i>
          </div>
        </div>
        <small class="text-muted fs-9 mt-2 d-block">{{ card.note }}</small>
      </div>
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
    label: "Tổng Nhân Sự",
    value: props.stats.totalStaff || props.users.length,
    note: `${props.stats.activeStaff || 0} nhân sự đang hoạt động`,
    color: "danger",
    valueClass: "text-dark",
    icon: "fa-users",
  },
  {
    label: "Ban Quản Lý",
    value: props.stats.managers || countBy("role", "manager"),
    note: "Giám sát & Quản lý ca",
    color: "primary",
    valueClass: "text-primary",
    icon: "fa-user-tie",
  },
  {
    label: "Bộ Phận Bếp (KDS)",
    value: props.stats.kitchenStaff || countBy("department", "KITCHEN"),
    note: "Đầu bếp & Phụ bếp 3 Miền",
    color: "warning",
    valueClass: "text-warning",
    icon: "fa-fire-burner",
  },
  {
    label: "Bộ Phận Phục Vụ / POS",
    value: props.stats.serviceStaff || countBy("department", "SERVICE"),
    note: "Tiếp tân, Order & Thu ngân",
    color: "success",
    valueClass: "text-success",
    icon: "fa-bell-concierge",
  },
]);
</script>

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
</style>
