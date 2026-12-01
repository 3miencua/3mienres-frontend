<template>
  <div class="glass-card p-4 rounded-4 bg-white border shadow-2xs">
    <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
      <div>
        <h5 class="fw-bold brand-font text-dark mb-0">
          <i class="fa-solid fa-clock-rotate-left text-danger me-2"></i
          >{{ langStore.isEnglish ? "Reservation History" : "Lịch Sử Đặt Bàn Gần Đây" }}
        </h5>
        <small class="text-muted fs-8">{{
          langStore.isEnglish
            ? "All your table bookings and pre-orders at 3 Miền Cua."
            : "Toàn bộ các đơn đặt bàn, món ăn đặt trước của bạn."
        }}</small>
      </div>
      <span class="badge bg-danger bg-opacity-10 text-danger rounded-pill px-3 py-1 fs-8 fw-bold">
        {{ reservations.length }} {{ langStore.isEnglish ? "bookings" : "lượt đặt" }}
      </span>
    </div>

    <div v-if="reservations.length === 0" class="text-center py-5 text-muted">
      <i class="fa-solid fa-calendar-xmark display-6 text-secondary opacity-40 mb-2 d-block"></i>
      <p class="small mb-3">{{ langStore.isEnglish ? "No reservations found." : "Bạn chưa có lượt đặt bàn nào." }}</p>
      <router-link to="/dat-ban" class="btn btn-danger rounded-pill px-4 fw-bold">
        <i class="fa-solid fa-calendar-check me-1"></i> {{ langStore.isEnglish ? "Book Table Now" : "Đặt Bàn Ngay" }}
      </router-link>
    </div>

    <div v-else class="d-flex flex-column gap-2.5">
      <div
        v-for="r in reservations"
        :key="r.id"
        class="p-3 rounded-4 border bg-white shadow-2xs d-flex align-items-center justify-content-between gap-3 flex-wrap hover-border-danger transition-all"
      >
        <div class="d-flex align-items-center gap-3">
          <div class="p-2.5 bg-danger bg-opacity-10 text-danger rounded-3 text-center" style="min-width: 48px">
            <i class="fa-solid fa-calendar-day fs-5"></i>
          </div>
          <div>
            <div class="d-flex align-items-center gap-2 mb-0.5">
              <strong class="text-dark brand-font fs-7">{{ r.reservationCode }}</strong>
              <span :class="['badge rounded-pill px-2 py-0.5 fs-9 fw-semibold', statusClass(r.status)]">
                {{ statusLabel(r.status) }}
              </span>
            </div>
            <small class="text-muted fs-8 d-block">
              <i class="fa-solid fa-clock me-1 text-danger"></i>
              {{ new Date(r.startAt).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) }}
              · {{ r.guestsCount }} {{ langStore.isEnglish ? "pax" : "khách" }}
              <span v-if="r.tables?.length">· {{ r.tables.map((t) => "Bàn " + (t.tableNumber || t)).join(", ") }}</span>
            </small>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2 flex-wrap">
          <router-link
            v-if="r.status === 'ARRIVED'"
            :to="`/goi-mon?session=${r.session?.sessionCode || r.sessionCode || r.reservationCode}`"
            class="btn btn-danger btn-sm rounded-pill px-3 fs-8 fw-bold shadow-2xs"
          >
            <i class="fa-solid fa-utensils me-1"></i>
            {{ langStore.isEnglish ? "Order Dishes" : "Gọi Món Tại Bàn" }}
          </router-link>
          <router-link
            :to="`/tra-cuu?code=${r.reservationCode}`"
            class="btn btn-outline-danger btn-sm rounded-pill px-3 fs-8 fw-semibold"
          >
            <i class="fa-solid fa-receipt me-1"></i>
            {{ langStore.isEnglish ? "View Receipt" : "Chi Tiết & Hóa Đơn" }}
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useLangStore } from "@/stores/langStore";

defineProps({
  reservations: { type: Array, default: () => [] },
});
const langStore = useLangStore();

const statusClass = (s) =>
  ({
    CONFIRMED: "bg-success text-white",
    ARRIVED: "bg-primary text-white",
    CANCELLED: "bg-danger text-white",
    COMPLETED: "bg-secondary text-white",
    PENDING: "bg-warning text-dark",
  })[s] || "bg-secondary text-white";

const statusLabel = (s) =>
  ({
    CONFIRMED: langStore.isEnglish ? "Confirmed" : "Đã Xác Nhận",
    PENDING: langStore.isEnglish ? "Pending" : "Chờ Xác Nhận",
    ARRIVED: langStore.isEnglish ? "Seated" : "Đã Vào Bàn",
    CANCELLED: langStore.isEnglish ? "Cancelled" : "Đã Hủy",
    COMPLETED: langStore.isEnglish ? "Completed" : "Hoàn Tất",
  })[s] || s;
</script>

<style scoped>
.hover-border-danger:hover {
  border-color: #dc2626 !important;
  transform: translateY(-1px);
}
.hover-lift:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08) !important;
}
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
</style>
