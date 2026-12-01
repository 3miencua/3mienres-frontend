<template>
  <div class="modal d-block bg-dark bg-opacity-50" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content rounded-5 p-3 p-md-4 shadow-lg border-0">
        <div class="modal-header border-0 pb-2">
          <div>
            <span class="badge bg-danger rounded-pill px-3 py-1 fs-8 fw-bold me-2">
              {{ reservation.reservationCode }}
            </span>
            <h5 class="modal-title fw-bold brand-font text-dark d-inline">Chi Tiết Đơn Đặt Bàn</h5>
          </div>
          <button @click="$emit('close')" type="button" class="btn-close"></button>
        </div>

        <div class="modal-body py-2">
          <div class="row g-3">
            <!-- Customer Info -->
            <div class="col-md-6">
              <div class="p-3 bg-light rounded-4 border h-100">
                <h6 class="fw-bold text-dark mb-2 fs-7">
                  <i class="fa-solid fa-user text-danger me-1.5"></i>Thông Tin Khách Hàng
                </h6>
                <div class="small text-secondary mb-1">
                  Họ tên: <strong class="text-dark">{{ reservation.customerName }}</strong>
                </div>
                <div class="small text-secondary mb-1">
                  Số điện thoại: <strong class="text-dark">{{ reservation.customerPhone }}</strong>
                </div>
                <div v-if="reservation.customerEmail" class="small text-secondary mb-1">
                  Email: <span class="text-dark">{{ reservation.customerEmail }}</span>
                </div>
                <div class="small text-secondary mb-1">
                  Số lượng khách: <span class="badge bg-danger rounded-pill">{{ reservation.guestsCount }} người</span>
                </div>
                <div v-if="reservation.notes" class="small text-muted mt-2 pt-2 border-top">
                  <em>Ghi chú: {{ reservation.notes }}</em>
                </div>
              </div>
            </div>

            <!-- Time & Table Info -->
            <div class="col-md-6">
              <div class="p-3 bg-light rounded-4 border h-100">
                <h6 class="fw-bold text-dark mb-2 fs-7"><i class="fa-solid fa-chair text-danger me-1.5"></i>Bàn & Khung Giờ</h6>
                <div class="small text-secondary mb-1">
                  Khung giờ: <strong class="text-danger">{{ formatFullDateTime(reservation.startAt) }}</strong>
                </div>
                <div class="small text-secondary mb-1">
                  Dự kiến kết thúc: <span class="text-dark">{{ formatHour(reservation.endAt) }}</span>
                </div>
                <div class="small text-secondary mb-1">
                  Bàn gán:
                  <strong class="text-dark">
                    {{ (reservation.tables || []).map((t) => t.tableNumber || t).join(", ") || "Chưa gán" }}
                  </strong>
                </div>
                <div class="small text-secondary mb-1">
                  Trạng thái cọc:
                  <strong :class="reservation.depositStatus === 'PAID' ? 'text-success' : 'text-warning'">
                    {{
                      reservation.depositAmount > 0
                        ? reservation.depositAmount.toLocaleString("vi-VN") + "đ (" + reservation.depositStatus + ")"
                        : "Không cọc"
                    }}
                  </strong>
                </div>
                <div class="small text-secondary mb-1">
                  Trạng thái đơn:
                  <span :class="['badge rounded-pill fs-9', statusBadgeClass(reservation.status)]">
                    {{ reservation.status }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Pre-order Dishes (if any) -->
            <div v-if="reservation.preOrderDishes && reservation.preOrderDishes.length > 0" class="col-12">
              <div class="p-3 bg-light rounded-4 border">
                <h6 class="fw-bold text-dark mb-2 fs-7">
                  <i class="fa-solid fa-utensils text-danger me-1.5"></i>Món Đặt Trước (Pre-order)
                </h6>
                <div class="d-flex flex-wrap gap-2">
                  <span
                    v-for="(item, idx) in reservation.preOrderDishes"
                    :key="idx"
                    class="badge bg-white text-dark border p-2 rounded-3 shadow-2xs"
                  >
                    {{ item.dish?.name || "Món ăn" }} x <strong>{{ item.quantity }}</strong>
                    <span class="text-danger ms-1">({{ (item.priceAtBooking * item.quantity).toLocaleString("vi-VN") }}đ)</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer border-0 pt-2">
          <button @click="$emit('close')" class="btn btn-secondary btn-sm rounded-pill px-4">Đóng</button>
          <button
            v-if="
              reservation.depositAmount > 0 &&
              reservation.depositStatus !== 'PAID' &&
              (reservation.status === 'CONFIRMED' || reservation.status === 'PENDING')
            "
            @click="$emit('deposit', reservation)"
            class="btn btn-warning btn-sm rounded-pill px-3 fw-bold text-dark shadow-sm"
          >
            <i class="fa-solid fa-money-bill-transfer me-1"></i> Thu Cọc (Tiền Mặt/CK)
          </button>
          <button
            v-if="reservation.status === 'CONFIRMED' || reservation.status === 'PENDING'"
            @click="$emit('check-in', reservation)"
            class="btn btn-success btn-sm rounded-pill px-4 fw-bold shadow-sm"
          >
            <i class="fa-solid fa-right-to-bracket me-1"></i> Check-in Mở Bàn Ngay
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { formatHour, formatFullDateTime, statusBadgeClass } from "@/utils/reservationCalendar";

defineProps({ reservation: { type: Object, required: true } });
defineEmits(["close", "deposit", "check-in"]);
</script>

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
</style>
