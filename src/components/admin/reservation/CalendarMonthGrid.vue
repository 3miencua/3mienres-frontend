<template>
  <div class="month-calendar-wrapper bg-white rounded-4 border shadow-2xs p-3">
    <!-- Weekday Headers (7 columns) -->
    <div class="calendar-grid-7 text-center fw-bold text-secondary mb-2" style="font-size: 0.78rem">
      <div class="weekday-header-cell py-2 rounded-3 bg-light">Thứ Hai</div>
      <div class="weekday-header-cell py-2 rounded-3 bg-light">Thứ Ba</div>
      <div class="weekday-header-cell py-2 rounded-3 bg-light">Thứ Tư</div>
      <div class="weekday-header-cell py-2 rounded-3 bg-light">Thứ Năm</div>
      <div class="weekday-header-cell py-2 rounded-3 bg-light">Thứ Sáu</div>
      <div class="weekday-header-cell py-2 rounded-3 bg-light text-danger">Thứ Bảy</div>
      <div class="weekday-header-cell py-2 rounded-3 bg-light text-danger">Chủ Nhật</div>
    </div>

    <!-- Month Day Grid (7 columns CSS Grid) -->
    <div class="calendar-grid-7">
      <div
        v-for="day in days"
        :key="day.dateString"
        class="month-day-cell p-2 rounded-3 border position-relative transition-all"
        :class="{
          'bg-light opacity-50': !day.isCurrentMonth,
          'is-today-cell border-danger bg-danger bg-opacity-5': day.isToday,
          'bg-white': day.isCurrentMonth && !day.isToday,
        }"
        @click="$emit('day-click', day)"
      >
        <!-- Day Header -->
        <div class="d-flex justify-content-between align-items-center mb-1.5">
          <span
            :class="[
              'day-number-badge fs-8 fw-bold',
              day.isToday ? 'bg-danger text-white rounded-circle shadow-2xs' : day.isCurrentMonth ? 'text-dark' : 'text-muted',
            ]"
          >
            {{ day.dayNumber }}
          </span>
          <span
            v-if="day.reservations.length > 0"
            class="badge bg-danger bg-opacity-10 text-danger rounded-pill px-1.5 py-0.5 fs-9"
          >
            {{ day.reservations.length }} đơn ({{ day.totalGuests }}k)
          </span>
        </div>

        <!-- Day Reservation Event Chips (Up to 3 chips) -->
        <div class="day-events-list d-flex flex-column gap-1 overflow-hidden">
          <div
            v-for="res in day.reservations.slice(0, 3)"
            :key="res.id"
            class="calendar-event-chip p-1 px-1.5 rounded-2 cursor-pointer transition-all shadow-2xs"
            :class="statusChipClass(res.status)"
            @click.stop="$emit('open', res)"
            :title="`${res.reservationCode} - ${res.customerName} (${res.guestsCount} khách)`"
          >
            <div class="d-flex justify-content-between align-items-center gap-1">
              <span class="fw-bold fs-9 text-truncate"> {{ formatHour(res.startAt) }} {{ res.customerName }} </span>
              <span class="fs-9 opacity-85 flex-shrink-0">{{ res.guestsCount }}k</span>
            </div>
          </div>

          <!-- If more than 3 events -->
          <span v-if="day.reservations.length > 3" class="fs-9 text-muted text-center fw-semibold mt-0.5">
            + {{ day.reservations.length - 3 }} đơn nữa...
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { formatHour, statusChipClass } from "@/utils/reservationCalendar";

defineProps({ days: { type: Array, required: true } });
defineEmits(["day-click", "open"]);
</script>

<style scoped>
.calendar-grid-7 {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
  width: 100%;
}
.weekday-header-cell {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.month-day-cell {
  min-height: 115px;
  cursor: pointer;
  background-color: #fff;
  display: flex;
  flex-direction: column;
}
.month-day-cell:hover {
  border-color: #dc2626 !important;
  box-shadow: 0 4px 14px rgba(220, 38, 38, 0.12);
  transform: translateY(-1px);
}
.is-today-cell {
  border: 2px solid #dc2626 !important;
}
.day-number-badge {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.calendar-event-chip {
  font-size: 0.68rem;
  line-height: 1.2;
}
.calendar-event-chip:hover {
  transform: scale(1.02);
}
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
</style>
