<template>
  <div class="day-calendar-wrapper bg-white rounded-4 border shadow-2xs p-3">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h5 class="fw-bold brand-font text-dark mb-0 fs-6">
        <i class="fa-solid fa-clock text-danger me-1.5"></i>Lịch Trình Chi Tiết Ngày {{ formatDateVn(date) }}
      </h5>
      <span class="badge bg-danger rounded-pill px-3 py-1.5 fs-8"> {{ reservations.length }} đơn đặt trong ngày </span>
    </div>

    <div class="table-responsive border rounded-4">
      <table class="table table-bordered align-middle mb-0" style="font-size: 0.78rem">
        <thead class="bg-light text-center">
          <tr>
            <th style="width: 100px">Khung Giờ</th>
            <th>Đơn Đặt Bàn Tiếp Nhận</th>
            <th style="width: 140px">Số Khách</th>
            <th style="width: 140px">Bàn Gán</th>
            <th style="width: 130px">Trạng Thái</th>
            <th style="width: 100px">Hành Động</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="res in reservations" :key="res.id" class="hover-row">
            <td class="text-center fw-bold text-danger bg-light-subtle">
              {{ formatHour(res.startAt) }} - {{ formatHour(res.endAt) }}
            </td>
            <td>
              <strong class="text-dark d-block">{{ res.customerName }}</strong>
              <small class="text-muted">{{ res.customerPhone }} · Mã: {{ res.reservationCode }}</small>
            </td>
            <td class="text-center">
              <span class="badge bg-secondary bg-opacity-10 text-dark rounded-pill px-2.5 py-1 fw-bold">
                {{ res.guestsCount }} người
              </span>
            </td>
            <td class="text-center">
              <span v-if="res.tables && res.tables.length > 0" class="badge bg-danger rounded-3 px-2 py-1 text-white fw-bold">
                {{ res.tables.map((t) => t.tableNumber || t).join(", ") }}
              </span>
              <span v-else class="text-muted fs-8">Chưa gán</span>
            </td>
            <td class="text-center">
              <span :class="['badge rounded-pill px-2.5 py-1 fs-9', statusBadgeClass(res.status)]">
                {{ res.status }}
              </span>
            </td>
            <td class="text-center">
              <button @click="$emit('open', res)" class="btn btn-outline-danger btn-sm rounded-pill px-2.5 py-0.5 fs-9">
                Chi tiết
              </button>
            </td>
          </tr>

          <tr v-if="reservations.length === 0">
            <td colspan="6" class="text-center py-5 text-muted">
              <i class="fa-solid fa-calendar-xmark fs-2 text-secondary mb-2 d-block opacity-50"></i>
              Hôm nay không có lượt đặt bàn nào.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { formatHour, formatDateVn, statusBadgeClass } from "@/utils/reservationCalendar";

defineProps({
  date: { type: Date, required: true },
  reservations: { type: Array, required: true },
});
defineEmits(["open"]);
</script>

<style scoped>
.hover-row:hover {
  background-color: #fef2f2;
}
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
</style>
