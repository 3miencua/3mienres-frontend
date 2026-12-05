<template>
  <div class="glass-card p-4 rounded-4 bg-white shadow-sm">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h6 class="fw-bold text-dark mb-0"><i class="fa-solid fa-list-check me-2 text-danger"></i>Danh Sách Đơn Đặt Bàn Gần Đây</h6>
      <span class="badge bg-light text-secondary border px-2.5 py-1.5 rounded-pill fs-8">
        Tổng: {{ meta.total || reservations.length }} đơn
      </span>
    </div>

    <!-- Table -->
    <div v-if="reservations.length > 0" class="table-responsive tbl-wrap">
      <table class="table table-hover align-middle">
        <thead>
          <tr class="text-muted small bg-light">
            <th>Mã Đơn</th>
            <th>Khách Hàng</th>
            <th>Số Khách</th>
            <th>Giờ Đặt Bàn</th>
            <th>Bàn Dự Kiến</th>
            <th>Trạng Thái</th>
            <th>Tiền Cọc</th>
            <th class="text-end">Thao Tác</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="res in reservations"
            :key="res.id"
            :class="{ 'table-success border-2 border-success': activeReservationId === res.id }"
          >
            <td>
              <strong class="text-danger fs-6 brand-font text-nowrap">{{ res.reservationCode }}</strong>
            </td>
            <td>
              <strong class="d-block text-dark">{{ res.customerName }}</strong>
              <small class="text-muted">{{ res.customerPhone }}</small>
            </td>
            <td>
              <span class="badge bg-secondary rounded-pill px-2.5 py-1 text-nowrap">{{ res.guestsCount }} người</span>
            </td>
            <td>
              <small class="fw-semibold text-danger d-block text-nowrap">{{ new Date(res.startAt).toLocaleString("vi-VN") }}</small>
              <div
                v-if="res.rescheduleRequest?.status === 'PENDING'"
                class="mt-1 p-1 bg-warning bg-opacity-15 border border-warning rounded-2 fs-9 text-dark"
              >
                <strong>⏳ Xin dời sang:</strong><br />
                <span class="text-danger fw-bold">{{
                  new Date(res.rescheduleRequest.requestedStartAt).toLocaleString("vi-VN")
                }}</span>
              </div>
            </td>
            <td>
              <div v-if="res.tables && res.tables.length > 0" class="d-flex gap-1 flex-wrap">
                <span v-for="t in res.tables" :key="t.id" class="badge bg-danger rounded-pill">Bàn {{ t.tableNumber }}</span>
              </div>
              <span v-else class="text-muted fs-8">Chưa gán bàn</span>
            </td>
            <td>
              <span
                :class="[
                  'badge px-2.5 py-1.5 rounded-pill fs-8 text-nowrap',
                  res.rescheduleRequest?.status === 'PENDING'
                    ? 'bg-warning text-dark border border-warning'
                    : res.status === 'CONFIRMED'
                      ? 'bg-success'
                      : res.status === 'ARRIVED'
                        ? 'bg-primary'
                        : res.status === 'NO_SHOW'
                          ? 'bg-dark text-white'
                          : res.status === 'CANCELLED'
                            ? 'bg-danger bg-opacity-10 text-danger'
                            : res.status === 'COMPLETED'
                              ? 'bg-secondary'
                              : 'bg-warning text-dark',
                ]"
              >
                {{
                  res.rescheduleRequest?.status === "PENDING"
                    ? "⏳ Chờ duyệt dời"
                    : res.status === "CONFIRMED"
                      ? "Đã duyệt"
                      : res.status === "ARRIVED"
                        ? "Đã đến"
                        : res.status === "NO_SHOW"
                          ? "Vắng mặt"
                          : res.status === "CANCELLED"
                            ? "Đã hủy"
                            : res.status === "COMPLETED"
                              ? "Hoàn tất"
                              : res.status
                }}
              </span>
            </td>
            <td>
              <template v-if="res.depositAmount > 0">
                <strong class="d-block text-danger small text-nowrap">{{ res.depositAmount.toLocaleString("vi-VN") }}đ</strong>
                <span :class="['badge rounded-pill fs-8', res.depositStatus === 'PAID' ? 'bg-success' : 'bg-warning text-dark']">
                  {{ res.depositStatus === "PAID" ? "Đã nhận" : "Chưa nhận" }}
                </span>
              </template>
              <span v-else class="text-muted fs-8">Không cọc</span>
            </td>
            <td class="text-end">
              <div class="act-wrap" @click.stop>
                <!-- Chỉ giữ tối đa 1 nút hành động chính theo trạng thái -->
                <button
                  v-if="primaryAction(res) === 'APPROVE_RESCHEDULE'"
                  type="button"
                  class="btn btn-primary btn-sm rounded-pill px-2.5 py-1 fw-bold fs-8 shadow-2xs text-nowrap"
                  @click="runAction('approve-reschedule', res)"
                >
                  <i class="fa-solid fa-calendar-check me-1"></i> Duyệt dời
                </button>
                <button
                  v-else-if="primaryAction(res) === 'CONFIRM_DEPOSIT'"
                  type="button"
                  class="btn btn-warning btn-sm rounded-pill px-2.5 py-1 fw-bold fs-8 text-nowrap"
                  @click="runAction('confirm-deposit', res)"
                >
                  <i class="fa-solid fa-money-bill-transfer me-1"></i> Nhận cọc
                </button>
                <button
                  v-else-if="primaryAction(res) === 'CHECK_IN'"
                  type="button"
                  class="btn btn-success btn-sm rounded-pill px-2.5 py-1 fw-bold fs-8 shadow-2xs text-nowrap"
                  @click="runAction('check-in', res)"
                >
                  <i class="fa-solid fa-right-to-bracket me-1"></i> Check-in
                </button>
                <span v-else-if="res.status === 'ARRIVED' || res.status === 'COMPLETED'" class="text-muted small fs-8">Đã vào bàn</span>
                <span v-else-if="res.status === 'NO_SHOW'" class="text-muted small fs-8">Vắng mặt</span>
                <span v-else-if="res.status === 'CANCELLED'" class="text-danger small fs-8">Đã hủy</span>

                <!-- Nút "..." gom toàn bộ thao tác phụ -->
                <button
                  type="button"
                  class="btn btn-outline-secondary btn-sm rounded-circle act-more"
                  aria-label="Thao tác khác"
                  @click="toggleMenu(res.id)"
                >
                  <i class="fa-solid fa-ellipsis"></i>
                </button>

                <div v-if="openMenuId === res.id" class="act-menu shadow-sm">
                  <button
                    v-if="primaryAction(res) === 'CONFIRM_DEPOSIT' && isActiveBooking(res)"
                    type="button"
                    @click="runAction('check-in', res)"
                  >
                    <i class="fa-solid fa-right-to-bracket text-success"></i> Check-in ngay
                  </button>
                  <button v-if="isActiveBooking(res)" type="button" @click="runAction('custom-check-in', res)">
                    <i class="fa-solid fa-sliders text-success"></i> Check-in tùy chỉnh
                  </button>
                  <button type="button" @click="runAction('open-qr', res)">
                    <i class="fa-solid fa-qrcode text-danger"></i> Xem mã QR
                  </button>
                  <button
                    v-if="res.rescheduleRequest?.status === 'PENDING'"
                    type="button"
                    @click="runAction('reject-reschedule', res)"
                  >
                    <i class="fa-solid fa-xmark text-danger"></i> Từ chối dời lịch
                  </button>
                  <button v-if="isActiveBooking(res)" type="button" @click="runAction('admin-reschedule', res)">
                    <i class="fa-solid fa-calendar-days text-primary"></i> Dời lịch
                  </button>
                  <button v-if="isActiveBooking(res)" type="button" @click="runAction('mark-no-show', res)">
                    <i class="fa-solid fa-user-xmark text-dark"></i> Đánh dấu No-Show
                  </button>
                  <button v-if="isActiveBooking(res)" type="button" class="text-danger" @click="runAction('admin-cancel', res)">
                    <i class="fa-solid fa-ban"></i> Hủy đơn
                  </button>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Empty State -->
    <p v-else class="text-muted small py-4 text-center mb-0">Không tìm thấy đơn đặt bàn khớp với từ khóa tìm kiếm</p>

    <!-- Phân trang -->
    <div v-if="meta.totalPages > 1" class="d-flex justify-content-between align-items-center pt-3 border-top mt-3">
      <small class="text-muted">Trang {{ meta.page }}/{{ meta.totalPages }} · {{ meta.total }} đơn</small>
      <div class="d-flex gap-2">
        <button
          @click="$emit('page-change', meta.page - 1)"
          :disabled="meta.page <= 1"
          class="btn btn-outline-secondary btn-sm rounded-pill px-3"
        >
          <i class="fa-solid fa-chevron-left me-1"></i> Trước
        </button>
        <button
          @click="$emit('page-change', meta.page + 1)"
          :disabled="meta.page >= meta.totalPages"
          class="btn btn-outline-secondary btn-sm rounded-pill px-3"
        >
          Sau <i class="fa-solid fa-chevron-right ms-1"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from "vue";

defineProps({
  reservations: {
    type: Array,
    default: () => [],
  },
  meta: {
    type: Object,
    default: () => ({ page: 1, totalPages: 1, total: 0 }),
  },
  activeReservationId: {
    type: String,
    default: "",
  },
});

const emit = defineEmits([
  "page-change",
  "open-qr",
  "check-in",
  "custom-check-in",
  "confirm-deposit",
  "mark-no-show",
  "approve-reschedule",
  "reject-reschedule",
  "admin-reschedule",
  "admin-cancel",
]);

const openMenuId = ref(null);

const isActiveBooking = (res) => res.status === "CONFIRMED" || res.status === "PENDING";

const primaryAction = (res) => {
  if (res.rescheduleRequest?.status === "PENDING") return "APPROVE_RESCHEDULE";
  if (res.depositAmount > 0 && res.depositStatus !== "PAID" && isActiveBooking(res)) return "CONFIRM_DEPOSIT";
  if (isActiveBooking(res)) return "CHECK_IN";
  return null;
};

const toggleMenu = (id) => {
  openMenuId.value = openMenuId.value === id ? null : id;
};

const runAction = (event, res) => {
  openMenuId.value = null;
  emit(event, res);
};

const closeMenu = () => {
  openMenuId.value = null;
};

onMounted(() => window.addEventListener("click", closeMenu));
onUnmounted(() => window.removeEventListener("click", closeMenu));
</script>

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}
.act-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}
.act-more {
  width: 30px;
  height: 30px;
  padding: 0;
  display: inline-grid;
  place-items: center;
}
.act-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  z-index: 40;
  min-width: 185px;
  background: #fff;
  border: 1px solid #e6d7c3;
  border-radius: 12px;
  padding: 6px;
  display: grid;
  gap: 2px;
  text-align: left;
}
.act-menu button {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  border: 0;
  background: transparent;
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: #2b1d14;
  cursor: pointer;
}
.act-menu button:hover {
  background: #fbf6ec;
}
@media (min-width: 992px) {
  .tbl-wrap {
    overflow: visible;
  }
}
</style>
