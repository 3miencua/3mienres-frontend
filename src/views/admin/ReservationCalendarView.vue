<template>
  <div class="reservation-calendar-view">
    <!-- ═══ 1. HEADER & CONTROLS ═══ -->
    <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
      <div>
        <h2 class="fw-bold brand-font mb-1 text-dark">
          <i class="fa-solid fa-calendar-days text-danger me-2"></i>Lịch Đặt Bàn (Reservation Calendar)
        </h2>
        <p class="text-muted small mb-0">Quan sát trực quan mật độ và lịch hẹn khách đặt bàn theo Ngày, Tuần và Toàn Tháng</p>
      </div>

      <!-- Navigation & Mode Switcher -->
      <div class="d-flex gap-2 align-items-center flex-wrap">
        <!-- View Mode Switcher: Month / Week / Day -->
        <div class="btn-group btn-group-sm p-1 bg-light border rounded-pill shadow-2xs">
          <button
            @click="currentViewMode = 'month'"
            :class="[
              'btn rounded-pill px-3 fw-bold fs-8',
              currentViewMode === 'month' ? 'btn-danger text-white' : 'btn-light text-dark',
            ]"
          >
            <i class="fa-solid fa-calendar-days me-1"></i> Tháng
          </button>
          <button
            @click="currentViewMode = 'week'"
            :class="[
              'btn rounded-pill px-3 fw-bold fs-8',
              currentViewMode === 'week' ? 'btn-danger text-white' : 'btn-light text-dark',
            ]"
          >
            <i class="fa-solid fa-calendar-week me-1"></i> Tuần
          </button>
          <button
            @click="currentViewMode = 'day'"
            :class="[
              'btn rounded-pill px-3 fw-bold fs-8',
              currentViewMode === 'day' ? 'btn-danger text-white' : 'btn-light text-dark',
            ]"
          >
            <i class="fa-solid fa-calendar-day me-1"></i> Ngày
          </button>
        </div>

        <!-- Date Navigator (< Today >) -->
        <div class="d-flex align-items-center bg-white border rounded-pill p-1 shadow-2xs gap-1">
          <button @click="navigateDate(-1)" class="btn btn-sm btn-light rounded-circle px-2 py-1" title="Trước">
            <i class="fa-solid fa-chevron-left fs-8"></i>
          </button>
          <button @click="goToToday" class="btn btn-sm btn-outline-danger rounded-pill px-2.5 py-1 fw-bold fs-8">Hôm Nay</button>
          <button @click="navigateDate(1)" class="btn btn-sm btn-light rounded-circle px-2 py-1" title="Sau">
            <i class="fa-solid fa-chevron-right fs-8"></i>
          </button>
        </div>

        <router-link to="/admin/reservations" class="btn btn-outline-secondary btn-sm rounded-pill px-3 shadow-2xs">
          <i class="fa-solid fa-list me-1"></i> Dạng Danh Sách
        </router-link>
        <button @click="fetchReservations" class="btn btn-outline-danger btn-sm rounded-pill px-3 shadow-2xs">
          <i class="fa-solid fa-rotate me-1"></i> Làm mới
        </button>
      </div>
    </div>

    <!-- ═══ 2. PERIOD TITLE & FILTER BAR ═══ -->
    <div class="d-flex justify-content-between align-items-center mb-3 bg-white p-3 rounded-4 border shadow-2xs flex-wrap gap-2">
      <!-- Title Period (e.g., Tháng 08/2026 or Tuần 34, 2026) -->
      <div class="d-flex align-items-center gap-2">
        <h4 class="fw-extrabold brand-font text-danger mb-0 fs-5">
          {{ periodTitle }}
        </h4>
        <span class="badge bg-danger bg-opacity-10 text-danger rounded-pill px-2.5 py-1 fs-8 fw-semibold">
          {{ filteredReservations.length }} lượt đặt
        </span>
      </div>

      <!-- Filters: Status & Area -->
      <div class="d-flex gap-2 align-items-center flex-wrap">
        <select v-model="filterStatus" class="form-select form-select-sm fs-8 fw-semibold" style="width: 150px">
          <option value="">Tất cả trạng thái</option>
          <option value="CONFIRMED">Đã duyệt (Confirmed)</option>
          <option value="ARRIVED">Đang ăn (Arrived)</option>
          <option value="PENDING">Chờ duyệt (Pending)</option>
          <option value="NO_SHOW">Vắng mặt (No-Show)</option>
          <option value="COMPLETED">Hoàn tất (Completed)</option>
        </select>

        <select v-model="filterArea" class="form-select form-select-sm fs-8 fw-semibold" style="width: 160px">
          <option value="">Tất cả khu vực</option>
          <option v-for="area in tableStore.areas" :key="area.id" :value="area.id">
            {{ area.name }}
          </option>
        </select>
      </div>
    </div>

    <!-- ═══ 3. KPI SUMMARY STRIP ═══ -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-md-3">
        <div class="bg-white p-3 rounded-4 border shadow-2xs d-flex align-items-center gap-3">
          <div class="p-2.5 bg-danger bg-opacity-10 text-danger rounded-4">
            <i class="fa-solid fa-calendar-check fs-4"></i>
          </div>
          <div>
            <small class="text-muted fs-8 d-block">Tổng Lượt Đặt</small>
            <strong class="text-dark fs-5">{{ filteredReservations.length }}</strong>
          </div>
        </div>
      </div>

      <div class="col-6 col-md-3">
        <div class="bg-white p-3 rounded-4 border shadow-2xs d-flex align-items-center gap-3">
          <div class="p-2.5 bg-warning bg-opacity-15 text-warning rounded-4">
            <i class="fa-solid fa-users fs-4"></i>
          </div>
          <div>
            <small class="text-muted fs-8 d-block">Tổng Khách Dự Kiến</small>
            <strong class="text-dark fs-5">{{ totalGuests }} người</strong>
          </div>
        </div>
      </div>

      <div class="col-6 col-md-3">
        <div class="bg-white p-3 rounded-4 border shadow-2xs d-flex align-items-center gap-3">
          <div class="p-2.5 bg-success bg-opacity-10 text-success rounded-4">
            <i class="fa-solid fa-money-bill-wave fs-4"></i>
          </div>
          <div>
            <small class="text-muted fs-8 d-block">Tiền Cọc Thu Được</small>
            <strong class="text-success fs-5">{{ totalDeposit.toLocaleString("vi-VN") }}đ</strong>
          </div>
        </div>
      </div>

      <div class="col-6 col-md-3">
        <div class="bg-white p-3 rounded-4 border shadow-2xs d-flex align-items-center gap-3">
          <div class="p-2.5 bg-primary bg-opacity-10 text-primary rounded-4">
            <i class="fa-solid fa-door-open fs-4"></i>
          </div>
          <div>
            <small class="text-muted fs-8 d-block">Đã Check-in / Đến Ăn</small>
            <strong class="text-primary fs-5">{{ countStatus("ARRIVED") + countStatus("COMPLETED") }} đơn</strong>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══ 4. MAIN CALENDAR BODIES ═══ -->
    <div v-if="loading" class="text-center py-5 bg-white rounded-4 border">
      <div class="spinner-border text-danger" role="status"></div>
      <p class="text-muted small mt-2">Đang tải dữ liệu lịch đặt bàn...</p>
    </div>

    <CalendarMonthGrid
      v-else-if="currentViewMode === 'month'"
      :days="monthCalendarDays"
      @day-click="openDayDetail"
      @open="openReservationDetail"
    />
    <CalendarWeekGrid v-else-if="currentViewMode === 'week'" :days="weekDays" @open="openReservationDetail" />
    <CalendarDayTable
      v-else-if="currentViewMode === 'day'"
      :date="selectedDate"
      :reservations="dayViewReservations"
      @open="openReservationDetail"
    />

    <ReservationDetailModal
      v-if="selectedReservation"
      :reservation="selectedReservation"
      @close="selectedReservation = null"
      @deposit="openDepositModal"
      @check-in="handleCheckInFromModal"
    />

    <!-- Modal Xác Nhận Thu Cọc -->
    <DepositConfirmModal
      v-if="depositModalReservation"
      :reservation="depositModalReservation"
      :loading="depositLoading"
      @close="depositModalReservation = null"
      @submit="handleDepositModalSubmit"
    />
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from "vue";
import { useReservationStore } from "../../stores/reservationStore";
import { useTableStore } from "../../stores/tableStore";
import { useSessionStore } from "../../stores/sessionStore";
import { toast } from "../../composables/useToast";
import { reservations as rsvApi } from "@/api";
import DepositConfirmModal from "../../components/admin/reservation/DepositConfirmModal.vue";
import ReservationDetailModal from "@/components/admin/reservation/ReservationDetailModal.vue";
import CalendarMonthGrid from "@/components/admin/reservation/CalendarMonthGrid.vue";
import CalendarWeekGrid from "@/components/admin/reservation/CalendarWeekGrid.vue";
import CalendarDayTable from "@/components/admin/reservation/CalendarDayTable.vue";
import { getStartOfWeek } from "@/utils/reservationCalendar";

const reservationStore = useReservationStore();
const tableStore = useTableStore();
const sessionStore = useSessionStore();

const loading = ref(false);
const currentViewMode = ref("month"); // 'month' | 'week' | 'day'
const selectedDate = ref(new Date());

const filterStatus = ref("");
const filterArea = ref("");
const selectedReservation = ref(null);

const rawReservations = ref([]);

// ═══ LẤY DỮ LIỆU ĐẶT BÀN ═══
const fetchReservations = async () => {
  loading.value = true;
  try {
    rawReservations.value = await rsvApi.listAll();
  } catch (err) {
    toast.error("Không tải được dữ liệu đặt bàn: " + err.message);
    rawReservations.value = [];
  } finally {
    loading.value = false;
  }
};

// ═══ LỌC DỮ LIỆU ═══
const filteredReservations = computed(() => {
  return rawReservations.value.filter((r) => {
    if (filterStatus.value && r.status !== filterStatus.value) return false;
    if (filterArea.value) {
      const hasArea =
        r.tables &&
        r.tables.some((t) => {
          const areaId = (t.area?.id || t.area || t.areaId || "").toString();
          return areaId === filterArea.value.toString();
        });
      if (!hasArea) return false;
    }
    return true;
  });
});

// ═══ THỐNG KÊ KPI ═══
const totalGuests = computed(() => {
  return filteredReservations.value.reduce((sum, r) => sum + (r.guestsCount || 0), 0);
});

const totalDeposit = computed(() => {
  return filteredReservations.value.filter((r) => r.depositStatus === "PAID").reduce((sum, r) => sum + (r.depositAmount || 0), 0);
});

const countStatus = (status) => {
  return filteredReservations.value.filter((r) => r.status === status).length;
};

// ═══ TIÊU ĐỀ KỲ ĐANG XEM ═══
const periodTitle = computed(() => {
  const d = selectedDate.value;
  if (currentViewMode.value === "month") {
    return `Tháng ${String(d.getMonth() + 1).padStart(2, "0")} / ${d.getFullYear()}`;
  } else if (currentViewMode.value === "week") {
    const startOfWeek = getStartOfWeek(d);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    return `Tuần từ ${startOfWeek.getDate()}/${startOfWeek.getMonth() + 1} - ${endOfWeek.getDate()}/${endOfWeek.getMonth() + 1}/${endOfWeek.getFullYear()}`;
  } else {
    return `Ngày ${d.getDate()} Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`;
  }
});

// ═══ HELPER LỊCH THÁNG (MONTH CALENDAR) ═══
const monthCalendarDays = computed(() => {
  const year = selectedDate.value.getFullYear();
  const month = selectedDate.value.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  // Thứ 2 = 0, Chủ nhật = 6 (theo chuẩn VN)
  let firstDayIndex = firstDayOfMonth.getDay() - 1;
  if (firstDayIndex === -1) firstDayIndex = 6;

  const days = [];
  const todayStr = new Date().toISOString().split("T")[0];

  // 1. Ngày đệm tháng trước
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, prevMonthLastDay - i);
    const dateString = d.toISOString().split("T")[0];
    days.push({
      dateString,
      dayNumber: d.getDate(),
      isCurrentMonth: false,
      isToday: dateString === todayStr,
      reservations: getReservationsForDate(dateString),
      totalGuests: getGuestsForDate(dateString),
    });
  }

  // 2. Ngày trong tháng hiện tại
  for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
    const dateString = `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
    days.push({
      dateString,
      dayNumber: i,
      isCurrentMonth: true,
      isToday: dateString === todayStr,
      reservations: getReservationsForDate(dateString),
      totalGuests: getGuestsForDate(dateString),
    });
  }

  // 3. Ngày đệm tháng sau (đủ 35 hoặc 42 ô)
  const remaining = (7 - (days.length % 7)) % 7;
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(year, month + 1, i);
    const dateString = d.toISOString().split("T")[0];
    days.push({
      dateString,
      dayNumber: i,
      isCurrentMonth: false,
      isToday: dateString === todayStr,
      reservations: getReservationsForDate(dateString),
      totalGuests: getGuestsForDate(dateString),
    });
  }

  return days;
});

// ═══ HELPER LỊCH TUẦN (WEEK CALENDAR) ═══
const weekDays = computed(() => {
  const start = getStartOfWeek(selectedDate.value);
  const weekdayNames = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"];
  const days = [];
  const todayStr = new Date().toISOString().split("T")[0];

  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const dateString = d.toISOString().split("T")[0];
    days.push({
      dateString,
      weekdayName: weekdayNames[i],
      formattedDate: `${d.getDate()}/${d.getMonth() + 1}`,
      isToday: dateString === todayStr,
      reservations: getReservationsForDate(dateString),
      totalGuests: getGuestsForDate(dateString),
    });
  }
  return days;
});

// ═══ HELPER LỊCH NGÀY (DAY VIEW) ═══
const dayViewReservations = computed(() => {
  const dateString = selectedDate.value.toISOString().split("T")[0];
  return getReservationsForDate(dateString).sort((a, b) => new Date(a.startAt) - new Date(b.startAt));
});

// ═══ DATE UTILS ═══
function getReservationsForDate(dateString) {
  return filteredReservations.value.filter((r) => {
    const rDate = new Date(r.startAt).toISOString().split("T")[0];
    return rDate === dateString;
  });
}

function getGuestsForDate(dateString) {
  return getReservationsForDate(dateString).reduce((sum, r) => sum + (r.guestsCount || 0), 0);
}

const navigateDate = (step) => {
  const d = new Date(selectedDate.value);
  if (currentViewMode.value === "month") {
    d.setMonth(d.getMonth() + step);
  } else if (currentViewMode.value === "week") {
    d.setDate(d.getDate() + step * 7);
  } else {
    d.setDate(d.getDate() + step);
  }
  selectedDate.value = d;
};

const goToToday = () => {
  selectedDate.value = new Date();
};

const openDayDetail = (day) => {
  selectedDate.value = new Date(day.dateString);
  currentViewMode.value = "day";
};

const openReservationDetail = (res) => {
  selectedReservation.value = res;
};

const depositModalReservation = ref(null);
const depositLoading = ref(false);

const openDepositModal = (res) => {
  depositModalReservation.value = res;
};

const handleDepositModalSubmit = async ({ reservationId, paymentMethod }) => {
  depositLoading.value = true;
  try {
    const res = await reservationStore.confirmDeposit(reservationId, paymentMethod);
    toast.success(res.message || "Xác nhận thu cọc thành công!");
    depositModalReservation.value = null;
    if (selectedReservation.value && selectedReservation.value.id === reservationId) {
      selectedReservation.value.depositStatus = "PAID";
      selectedReservation.value.depositMethod = paymentMethod;
    }
    await fetchReservations();
  } catch (err) {
    toast.error(err.message);
  } finally {
    depositLoading.value = false;
  }
};

const handleCheckInFromModal = async (reservation) => {
  try {
    const tableIds = reservation.tables && reservation.tables.length > 0 ? reservation.tables.map((t) => t.id || t) : [];
    await sessionStore.checkInReservation(reservation.id, reservation.guestsCount, tableIds);
    toast.success(`Check-in mở bàn thành công cho khách hàng ${reservation.customerName}!`);
    selectedReservation.value = null;
    await fetchReservations();
  } catch (err) {
    toast.error("Lỗi Check-in: " + err.message);
  }
};

onMounted(async () => {
  tableStore.fetchTables();
  tableStore.fetchAreas();
  await fetchReservations();
});
</script>

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
.fw-extrabold {
  font-weight: 800;
}
</style>
