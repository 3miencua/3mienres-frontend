<template>
  <div class="week-calendar-wrapper bg-white rounded-4 border shadow-2xs p-3">
    <div class="calendar-grid-7">
      <div
        v-for="day in days"
        :key="day.dateString"
        class="week-day-column p-2 rounded-4 border bg-light"
        :class="{ 'border-danger bg-danger bg-opacity-5 is-today-cell': day.isToday }"
      >
        <!-- Column Header -->
        <div class="text-center p-2 rounded-3 bg-white border mb-2 shadow-2xs">
          <span class="d-block fw-bold fs-8 text-secondary">{{ day.weekdayName }}</span>
          <strong :class="['fs-6 d-block', day.isToday ? 'text-danger fw-extrabold' : 'text-dark']">
            {{ day.formattedDate }}
          </strong>
          <span v-if="day.reservations.length > 0" class="badge bg-danger rounded-pill fs-9 mt-1">
            {{ day.reservations.length }} đơn · {{ day.totalGuests }} khách
          </span>
          <span v-else class="text-muted fs-9 d-block mt-1">Trống</span>
        </div>

        <!-- Events in Day Column -->
        <div class="week-events-list d-flex flex-column gap-2">
          <div
            v-for="res in day.reservations"
            :key="res.id"
            class="week-event-card p-2.5 rounded-3 bg-white border shadow-2xs cursor-pointer transition-all hover-lift"
            @click="$emit('open', res)"
          >
            <div class="d-flex justify-content-between align-items-start mb-1">
              <span class="badge bg-light text-danger border fs-9 fw-bold">{{ res.reservationCode }}</span>
              <span :class="['badge rounded-pill fs-9', statusBadgeClass(res.status)]">
                {{ res.status }}
              </span>
            </div>
            <strong class="d-block text-dark fs-7 text-truncate mb-1">{{ res.customerName }}</strong>
            <div class="d-flex justify-content-between small text-muted fs-8">
              <span><i class="fa-solid fa-clock text-danger me-1"></i>{{ formatHour(res.startAt) }}</span>
              <span><i class="fa-solid fa-user text-muted me-1"></i>{{ res.guestsCount }} khách</span>
            </div>
            <div v-if="res.tables && res.tables.length > 0" class="mt-1 pt-1 border-top text-secondary fs-9 text-truncate">
              <i class="fa-solid fa-chair text-danger me-1"></i>Bàn:
              <strong>{{ res.tables.map((t) => t.tableNumber || t).join(", ") }}</strong>
            </div>
          </div>

          <div v-if="day.reservations.length === 0" class="text-center py-4 text-muted fs-9 opacity-60">Không có đơn</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { formatHour, statusBadgeClass } from "@/utils/reservationCalendar";

defineProps({ days: { type: Array, required: true } });
defineEmits(["open"]);
</script>

<style scoped>
.calendar-grid-7 {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
  width: 100%;
}
.is-today-cell {
  border: 2px solid #dc2626 !important;
}
.week-day-column {
  min-height: 480px;
}
.hover-lift {
  transition: all 0.2s ease;
}
.hover-lift:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
}
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
.fw-extrabold {
  font-weight: 800;
}
</style>
