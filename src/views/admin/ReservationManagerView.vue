<template>
  <div class="reservation-manager">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
      <div>
        <h2 class="fw-bold brand-font mb-1 text-dark">
          <i class="fa-solid fa-qrcode text-danger me-2"></i>Quản Lý Đặt Bàn & Check-in Bằng Ảnh QR
        </h2>
        <p class="text-muted small mb-0">
          Tải ảnh thẻ/mã QR do khách hàng xuất trình để hệ thống tự động giải mã và mở bàn tức thì
        </p>
      </div>

      <!-- Quick Search & Refresh -->
      <div class="d-flex gap-2 align-items-center flex-wrap">
        <button
          @click="showCreateModal = true"
          class="btn btn-danger btn-sm rounded-pill px-3 fw-bold shadow-2xs"
          title="Tạo đơn đặt bàn trực tiếp khi khách gọi qua Hotline"
        >
          <i class="fa-solid fa-plus me-1"></i> Đặt Bàn Mới (Hotline)
        </button>
        <div class="input-group input-group-sm" style="width: 220px">
          <span class="input-group-text bg-white"><i class="fa-solid fa-magnifying-glass text-muted"></i></span>
          <input v-model="search" @keyup.enter="onSearch" type="text" class="form-control" placeholder="Tìm mã / tên / SĐT..." />
        </div>
        <router-link
          to="/admin/calendar"
          class="btn btn-outline-danger btn-sm rounded-pill px-3 shadow-2xs"
          title="Xem dạng cuốn lịch Tháng / Tuần / Ngày"
        >
          <i class="fa-solid fa-calendar-days me-1"></i> Cuốn Lịch
        </router-link>
        <button
          @click="showTimelineModal = true"
          class="btn btn-outline-primary btn-sm rounded-pill px-3 shadow-2xs"
          title="Xem lịch đặt bàn theo từng khung giờ trong ngày"
        >
          <i class="fa-solid fa-clock me-1"></i> Timeline Ngày
        </button>
        <button
          @click="handleScanNoShow"
          class="btn btn-outline-dark btn-sm rounded-pill px-3 shadow-2xs"
          title="Quét các đơn quá giờ hẹn để chuyển sang No-Show"
        >
          <i class="fa-solid fa-user-clock me-1"></i> Quét No-Show
        </button>
        <button @click="fetchReservations" class="btn btn-outline-danger btn-sm rounded-pill px-3 shadow-2xs">
          <i class="fa-solid fa-rotate me-1"></i> Làm mới
        </button>
      </div>
    </div>

    <!-- 1. Hub Tiếp Nhận & Check-in Bằng Ảnh QR -->
    <QRCheckInHub
      :matched-reservation="matchedReservation"
      :latest-confirmed-reservation="latestConfirmedReservation"
      :check-in-loading="checkInLoading"
      @code-scanned="handleCodeScanned"
      @check-in="handleCheckIn"
      @custom-check-in="openCustomCheckIn"
      @confirm-deposit="handleConfirmDeposit"
      @clear="activeCode = ''"
    />

    <!-- 2. Bảng Danh Sách Đơn Đặt Bàn -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-danger" role="status"></div>
      <p class="text-muted small mt-2">Đang tải danh sách đặt bàn...</p>
    </div>

    <ReservationTable
      v-else
      :reservations="filteredReservations"
      :meta="meta"
      :active-reservation-id="matchedReservation?.id"
      @page-change="goPage"
      @open-qr="selectedResQR = $event"
      @check-in="handleCheckIn"
      @custom-check-in="openCustomCheckIn"
      @confirm-deposit="handleConfirmDeposit"
      @approve-reschedule="handleApproveReschedule"
      @reject-reschedule="handleRejectReschedule"
      @admin-reschedule="openAdminReschedule"
      @admin-cancel="openAdminCancel"
      @mark-no-show="handleMarkNoShow"
    />

    <!-- 3. Modal Xem / Tải QR của đơn -->
    <ReservationQRModal :reservation="selectedResQR" @close="selectedResQR = null" />

    <!-- 4. Modal Tùy chỉnh Check-in -->
    <CheckInCustomModal
      v-if="customCheckInReservation"
      :reservation="customCheckInReservation"
      :loading="checkInLoading"
      @close="customCheckInReservation = null"
      @submit="handleCustomCheckInSubmit"
      @submit-merge="handleCustomCheckInMergeSubmit"
    />

    <!-- 5. Modal Lịch Đặt Bàn Hôm Nay (Timeline) -->
    <TableTimelineModal v-if="showTimelineModal" @close="showTimelineModal = false" />

    <!-- 6. Modal Xác Nhận Thu Cọc (Tiền mặt / Chuyển khoản) -->
    <DepositConfirmModal
      v-if="depositModalReservation"
      :reservation="depositModalReservation"
      :loading="depositLoading"
      @close="depositModalReservation = null"
      @submit="handleDepositModalSubmit"
    />

    <!-- 7. Modal Quản Lý Dời Lịch Đặt Bàn (Admin Reschedule) -->
    <AdminRescheduleModal
      v-if="rescheduleModalReservation"
      :reservation="rescheduleModalReservation"
      :loading="rescheduleActionLoading"
      @close="rescheduleModalReservation = null"
      @submit="handleAdminRescheduleSubmit"
    />

    <!-- 8. Modal Quản Lý Tiếp Nhận Đặt Bàn Mới (Hotline / Walk-in) -->
    <AdminCreateReservationModal
      v-if="showCreateModal"
      :loading="createActionLoading"
      @close="showCreateModal = false"
      @submit="handleAdminCreateSubmit"
    />

    <!-- 9. Modal Quản Lý Hủy Đơn Đặt Bàn (Admin Cancel) -->
    <AdminCancelReservationModal
      v-if="cancelModalReservation"
      :reservation="cancelModalReservation"
      :loading="cancelActionLoading"
      @close="cancelModalReservation = null"
      @submit="handleAdminCancelSubmit"
    />

    <!-- 10. Modal Xác Nhận Đánh Dấu No-Show -->
    <ConfirmModal
      :show="showNoShowConfirm"
      title="Xác nhận đánh dấu No-Show"
      :message="`Xác nhận đánh dấu No-Show (Khách vắng mặt) cho đơn ${noShowTargetReservation?.reservationCode}? Các bàn đã giữ sẽ được giải phóng ngay lập tức.`"
      confirm-text="Xác nhận No-Show"
      cancel-text="Hủy"
      confirm-variant="dark"
      icon="fa-solid fa-user-xmark"
      :loading="noShowLoading"
      @cancel="showNoShowConfirm = false"
      @confirm="executeMarkNoShow"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useSessionStore } from "../../stores/sessionStore";
import { useReservationStore } from "../../stores/reservationStore";
import { toast } from "../../composables/useToast";
import QRCheckInHub from "../../components/admin/reservation/QRCheckInHub.vue";
import ReservationTable from "../../components/admin/reservation/ReservationTable.vue";
import ReservationQRModal from "../../components/admin/reservation/ReservationQRModal.vue";
import CheckInCustomModal from "../../components/admin/reservation/CheckInCustomModal.vue";
import TableTimelineModal from "../../components/admin/reservation/TableTimelineModal.vue";
import DepositConfirmModal from "../../components/admin/reservation/DepositConfirmModal.vue";
import AdminRescheduleModal from "../../components/admin/reservation/AdminRescheduleModal.vue";
import AdminCreateReservationModal from "../../components/admin/reservation/AdminCreateReservationModal.vue";
import AdminCancelReservationModal from "../../components/admin/reservation/AdminCancelReservationModal.vue";
import { reservations as rsvApi } from "@/api";
import ConfirmModal from "../../components/common/ConfirmModal.vue";

const sessionStore = useSessionStore();
const reservationStore = useReservationStore();

const loading = ref(false);
const checkInLoading = ref(false);
const activeCode = ref("");
const search = ref("");
const page = ref(1);
const selectedResQR = ref(null);
const directMatchedReservation = ref(null);

const reservations = computed(() => reservationStore.allReservations);
const meta = computed(() => reservationStore.reservationMeta);

const latestConfirmedReservation = computed(() => {
  return reservations.value.find((r) => r.status === "CONFIRMED") || reservations.value[0] || null;
});

const matchedReservation = computed(() => {
  if (directMatchedReservation.value) return directMatchedReservation.value;
  const code = activeCode.value.trim().toUpperCase();
  if (!code) return null;
  return reservations.value.find((r) => r.reservationCode?.toUpperCase() === code || r.customerPhone === code);
});

const filteredReservations = computed(() => {
  if (!activeCode.value) return reservations.value;
  const keyword = activeCode.value.trim().toUpperCase();
  return reservations.value.filter((r) => r.reservationCode?.includes(keyword) || r.customerPhone?.includes(keyword));
});

const fetchReservations = async () => {
  loading.value = true;
  try {
    await reservationStore.fetchAllReservations({ search: search.value, page: page.value, limit: 15 });
  } catch (err) {
    toast.error("Lỗi lấy danh sách đặt bàn: " + err.message);
  } finally {
    loading.value = false;
  }
};

const goPage = (p) => {
  if (p < 1 || p > meta.value.totalPages) return;
  page.value = p;
  fetchReservations();
};

const onSearch = () => {
  page.value = 1;
  fetchReservations();
};

const handleCodeScanned = async (code) => {
  activeCode.value = code;
  directMatchedReservation.value = null;

  if (!code) return;

  const cleanCode = code.trim().toUpperCase();
  const localFound = reservations.value.find(
    (r) => r.reservationCode?.toUpperCase() === cleanCode || r.customerPhone === cleanCode,
  );
  if (localFound) {
    directMatchedReservation.value = localFound;
    return;
  }

  try {
    // Tra cứu công khai cần cả SĐT nên quầy tìm qua danh sách quản trị
    const { items } = await rsvApi.list({ search: cleanCode, limit: 1 });
    if (items.length) {
      directMatchedReservation.value = items[0];
    }
  } catch (err) {
    console.warn("Không tìm thấy đơn đặt bàn:", err);
  }
};

const depositModalReservation = ref(null);
const depositLoading = ref(false);

const handleConfirmDeposit = (reservation) => {
  depositModalReservation.value = reservation;
};

const handleDepositModalSubmit = async ({ reservationId, paymentMethod }) => {
  depositLoading.value = true;
  try {
    const res = await reservationStore.confirmDeposit(reservationId, paymentMethod);
    toast.success(res.message || "Xác nhận thu tiền cọc thành công!");
    depositModalReservation.value = null;
    await fetchReservations();
  } catch (err) {
    toast.error(err.message);
  } finally {
    depositLoading.value = false;
  }
};

const handleCheckIn = async (reservation) => {
  checkInLoading.value = true;
  try {
    const tableIds = reservation.tables && reservation.tables.length > 0 ? reservation.tables.map((t) => t.id || t) : [];
    await sessionStore.checkInReservation(reservation.id, reservation.guestsCount, tableIds);
    toast.success(`Check-in mở bàn thành công cho khách hàng ${reservation.customerName}!`);
    await fetchReservations();
  } catch (err) {
    toast.error("Lỗi Check-in: " + err.message);
  } finally {
    checkInLoading.value = false;
  }
};

const handleApproveReschedule = async (reservation) => {
  try {
    const res = await reservationStore.approveReschedule(reservation.id);
    toast.success(res.message || `Đã duyệt dời lịch thành công cho đơn ${reservation.reservationCode}!`);
    await fetchReservations();
  } catch (err) {
    toast.error("Lỗi duyệt dời lịch: " + err.message);
  }
};

const handleRejectReschedule = async (reservation) => {
  try {
    const res = await reservationStore.rejectReschedule(reservation.id, "Nhà hàng đã kín bàn trong khung giờ này");
    toast.info(res.message || `Đã từ chối dời lịch cho đơn ${reservation.reservationCode}`);
    await fetchReservations();
  } catch (err) {
    toast.error("Lỗi: " + err.message);
  }
};

const showNoShowConfirm = ref(false);
const noShowTargetReservation = ref(null);
const noShowLoading = ref(false);

const handleMarkNoShow = (reservation) => {
  noShowTargetReservation.value = reservation;
  showNoShowConfirm.value = true;
};

const executeMarkNoShow = async () => {
  if (!noShowTargetReservation.value) return;
  noShowLoading.value = true;
  try {
    await reservationStore.markNoShow(noShowTargetReservation.value.id, "Nhân viên xác nhận khách không đến");
    toast.success(`Đã đánh dấu No-Show cho đơn ${noShowTargetReservation.value.reservationCode}`);
    showNoShowConfirm.value = false;
    noShowTargetReservation.value = null;
    await fetchReservations();
  } catch (err) {
    toast.error(err.message);
  } finally {
    noShowLoading.value = false;
  }
};

const handleScanNoShow = async () => {
  loading.value = true;
  try {
    const res = await reservationStore.scanNoShow();
    toast.success(res.message || "Đã hoàn tất quét No-Show!");
    await fetchReservations();
  } catch (err) {
    toast.error(err.message);
  } finally {
    loading.value = false;
  }
};

const showTimelineModal = ref(false);
const customCheckInReservation = ref(null);

// Modal Dời Lịch (Admin Reschedule)
const rescheduleModalReservation = ref(null);
const rescheduleActionLoading = ref(false);

const openAdminReschedule = (reservation) => {
  rescheduleModalReservation.value = reservation;
};

const handleAdminRescheduleSubmit = async ({ reservationId, startAt, tableIds, reason }) => {
  rescheduleActionLoading.value = true;
  try {
    const res = await reservationStore.adminRescheduleReservation(reservationId, { startAt, tableIds, reason });
    toast.success(res.message || "Đã dời lịch đặt bàn thành công!");
    rescheduleModalReservation.value = null;
    await fetchReservations();
  } catch (err) {
    toast.error("Lỗi dời lịch: " + err.message);
  } finally {
    rescheduleActionLoading.value = false;
  }
};

// Modal Tạo Đơn Mới (Hotline / Walk-in)
const showCreateModal = ref(false);
const createActionLoading = ref(false);

const handleAdminCreateSubmit = async (payload) => {
  createActionLoading.value = true;
  try {
    const res = await reservationStore.adminCreateReservation(payload);
    toast.success(res.message || "Tạo đơn đặt bàn qua Hotline thành công!");
    showCreateModal.value = false;
    await fetchReservations();
  } catch (err) {
    toast.error("Lỗi tạo đơn: " + err.message);
  } finally {
    createActionLoading.value = false;
  }
};

// Modal Hủy Đơn (Admin Cancel)
const cancelModalReservation = ref(null);
const cancelActionLoading = ref(false);

const openAdminCancel = (reservation) => {
  cancelModalReservation.value = reservation;
};

const handleAdminCancelSubmit = async ({ reservationId, reason }) => {
  cancelActionLoading.value = true;
  try {
    const res = await reservationStore.adminCancelReservation(reservationId, reason);
    toast.success(res.message || "Đã hủy đơn đặt bàn thành công!");
    cancelModalReservation.value = null;
    await fetchReservations();
  } catch (err) {
    toast.error("Lỗi hủy đơn: " + err.message);
  } finally {
    cancelActionLoading.value = false;
  }
};

const openCustomCheckIn = (reservation) => {
  customCheckInReservation.value = reservation;
};

const handleCustomCheckInSubmit = async ({ reservationId, actualGuestsCount, tableIds }) => {
  checkInLoading.value = true;
  try {
    await sessionStore.checkInReservation(reservationId, actualGuestsCount, tableIds);
    toast.success("Check-in tùy chỉnh mở bàn thành công!");
    customCheckInReservation.value = null;
    await fetchReservations();
  } catch (err) {
    toast.error("Lỗi Check-in: " + err.message);
  } finally {
    checkInLoading.value = false;
  }
};

const handleCustomCheckInMergeSubmit = async (payload) => {
  checkInLoading.value = true;
  try {
    const res = await sessionStore.checkInAndMergeReservation(payload);
    toast.success(res.message || "Check-in ghép vào bàn người quen thành công!");
    customCheckInReservation.value = null;
    await fetchReservations();
  } catch (err) {
    toast.error("Lỗi ghép bàn: " + err.message);
  } finally {
    checkInLoading.value = false;
  }
};

onMounted(() => {
  fetchReservations();
});
</script>

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}
</style>
