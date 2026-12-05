<template>
  <div class="qn wrap-n" style="max-width: 860px; padding-bottom: 60px">
    <nav class="crumb" aria-label="breadcrumb">
      <router-link to="/">{{ isEn ? "Home" : "Trang chủ" }}</router-link>
      <i class="fa-solid fa-chevron-right"></i>
      <b>{{ isEn ? "Look up" : "Tra cứu" }}</b>
    </nav>
    <div class="page-h">
      <div>
        <span class="kick">{{ isEn ? "No sign-in needed" : "Không cần đăng nhập" }}</span>
        <h1>{{ isEn ? "Look up a booking" : "Tra cứu đặt bàn" }}</h1>
      </div>
    </div>

    <!-- Tra cứu bằng mã + SĐT -->
    <form class="box lk-form" @submit.prevent="lookup">
      <div class="fld">
        <label for="lk-code">{{ isEn ? "Booking code" : "Mã đặt bàn" }}</label>
        <input id="lk-code" v-model="lk.code" placeholder="RES-123456" autocomplete="off" required />
      </div>
      <div class="fld">
        <label for="lk-phone">{{ isEn ? "Phone used to book" : "Số điện thoại đặt" }}</label>
        <input id="lk-phone" v-model="lk.phone" type="tel" placeholder="09xx" autocomplete="tel" required />
      </div>
      <button class="btn pri" type="submit" :disabled="lk.loading">
        <span v-if="lk.loading" class="spinner-border spinner-border-sm"></span>
        <i v-else class="fa-solid fa-magnifying-glass"></i>
        {{ isEn ? "Look up" : "Tra cứu" }}
      </button>
    </form>

    <div v-if="lk.error" class="alert err" style="margin-top: 14px">
      <i class="fa-solid fa-circle-exclamation"></i>
      <span>{{ lk.error }}</span>
    </div>
    <div v-if="lk.result" class="res-card on" style="margin-top: 14px">
      <ReservationRow :r="lk.result" :open="lk.open" :is-en="isEn" @toggle="lk.open = !lk.open" />
      <ReservationDetailPanel
        v-if="lk.open"
        :r="lk.result"
        :is-english="isEn"
        @demo-deposit="handleDemoConfirmDeposit"
        @reschedule="openReschedule"
        @cancel="handleCancel"
      />
    </div>

    <!-- Đơn của tài khoản đang đăng nhập -->
    <section class="mine">
      <div class="page-h" style="margin-bottom: 14px">
        <h3>{{ isEn ? "My bookings" : "Đặt bàn của tôi" }}</h3>
        <router-link v-if="authStore.isAuthenticated" to="/dat-ban" class="btn ghost sm">
          <i class="fa-solid fa-plus"></i> {{ isEn ? "New booking" : "Đặt bàn mới" }}
        </router-link>
      </div>

      <div v-if="!authStore.isAuthenticated" class="box tint signin">
        <i class="fa-solid fa-user-lock"></i>
        <span>
          {{ isEn ? "Sign in to see every booking on your account." : "Đăng nhập để xem mọi lượt đặt bàn của bạn." }}
        </span>
        <router-link :to="{ path: '/login', query: { redirect: '/tra-cuu' } }" class="btn dark sm">
          {{ isEn ? "Sign in" : "Đăng nhập" }}
        </router-link>
      </div>

      <div v-else-if="reservationStore.loading && !myList.length" class="empty">
        <div class="spinner-border text-danger" role="status"></div>
      </div>

      <div v-else-if="!myList.length" class="box empty">
        <div class="ei"><i class="fa-solid fa-calendar-xmark"></i></div>
        <h3>{{ isEn ? "No bookings yet" : "Chưa có lượt đặt bàn nào" }}</h3>
        <p>{{ isEn ? "Book your first table and enjoy three regions." : "Đặt bàn ngay để thưởng thức món ba miền." }}</p>
        <router-link to="/dat-ban" class="btn pri">{{ isEn ? "Book a table" : "Đặt bàn" }}</router-link>
      </div>

      <div v-else>
        <!-- Ghim đơn sắp tới gần nhất -->
        <div v-if="nextUpcoming" class="upcoming-hero">
          <div class="up-left">
            <span class="up-badge">
              <i class="fa-regular fa-clock"></i>
              {{ formatCountdown(nextUpcoming.startAt, nowTick, isEn) }}
            </span>
            <div class="up-title">
              <strong>{{ nextUpcoming.reservationCode }}</strong>
              <span>· {{ formatDateTime(nextUpcoming.startAt) }} · {{ nextUpcoming.guestCount }} {{ isEn ? "guests" : "khách" }}</span>
            </div>
          </div>
          <div class="up-actions">
            <button type="button" class="btn ghost sm" @click="copyCode(nextUpcoming.reservationCode)">
              <i class="fa-regular fa-copy"></i>
              {{ copiedCode === nextUpcoming.reservationCode ? (isEn ? "Copied" : "Đã chép") : (isEn ? "Copy" : "Chép mã") }}
            </button>
            <button type="button" class="btn pri sm" @click="focusBooking(nextUpcoming)">
              <i class="fa-solid fa-qrcode"></i> {{ isEn ? "Details & QR" : "Xem chi tiết / QR" }}
            </button>
          </div>
        </div>

        <!-- Thanh tab trạng thái + tìm nhanh -->
        <div class="res-toolbar">
          <div class="res-tabs" role="tablist">
            <button
              v-for="tab in statusTabs"
              :key="tab.key"
              type="button"
              role="tab"
              :aria-selected="activeGroup === tab.key"
              :class="['res-tab', { on: activeGroup === tab.key }]"
              @click="selectGroup(tab.key)"
            >
              <span>{{ tab.label }}</span>
              <span class="cnt">{{ groupCounts[tab.key] }}</span>
            </button>
          </div>

          <div class="res-search">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input
              v-model="searchQuery"
              type="search"
              :placeholder="isEn ? 'Search code, note, table...' : 'Tìm mã đơn, ghi chú, bàn...'"
            />
          </div>
        </div>

        <div v-if="!filteredList.length" class="box empty" style="padding: 28px 18px">
          <p style="margin-bottom: 10px">{{ isEn ? "No matching bookings found." : "Không tìm thấy đơn đặt bàn phù hợp." }}</p>
          <button type="button" class="btn ghost sm" @click="resetFilters">
            {{ isEn ? "Clear filters" : "Xóa bộ lọc" }}
          </button>
        </div>

        <div v-else class="res-list">
          <div
            v-for="r in visibleList"
            :id="`res-card-${r.id}`"
            :key="r.id"
            :class="['res-card', { on: selectedId === r.id }]"
          >
            <ReservationRow :r="r" :open="selectedId === r.id" :is-en="isEn" @toggle="toggleDetail(r)" />
            <ReservationDetailPanel
              v-if="selectedId === r.id"
              :r="r"
              :is-english="isEn"
              @demo-deposit="handleDemoConfirmDeposit"
              @reschedule="openReschedule"
              @cancel="handleCancel"
            />
          </div>

          <div v-if="hasMore" class="load-more">
            <button type="button" class="btn ghost" @click="visibleLimit += PAGE_SIZE">
              {{ isEn ? `Show more (${filteredList.length - visibleList.length} left)` : `Xem thêm (còn ${filteredList.length - visibleList.length} đơn)` }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Dời lịch -->
    <div v-if="showRescheduleModal" class="rs-back" @click.self="showRescheduleModal = false">
      <form class="box rs" @submit.prevent="submitReschedule">
        <h4>{{ isEn ? "Request a new time" : "Xin dời giờ đến" }} · {{ rescheduleTarget?.reservationCode }}</h4>
        <p class="small muted">
          {{
            isEn
              ? "The manager will confirm the new time; your table stays held until then."
              : "Quản lý sẽ duyệt giờ mới; bàn cũ vẫn được giữ cho tới khi duyệt."
          }}
        </p>
        <div class="fld">
          <label for="rs-at">{{ isEn ? "New date & time" : "Ngày giờ mới" }}</label>
          <input id="rs-at" v-model="newStartAt" type="datetime-local" required />
        </div>
        <div v-if="actionError" class="alert err">
          <i class="fa-solid fa-circle-exclamation"></i><span>{{ actionError }}</span>
        </div>
        <div style="display: flex; gap: 8px; justify-content: flex-end">
          <button type="button" class="btn ghost" @click="showRescheduleModal = false">{{ isEn ? "Close" : "Đóng" }}</button>
          <button type="submit" class="btn pri">{{ isEn ? "Send request" : "Gửi yêu cầu" }}</button>
        </div>
      </form>
    </div>

    <ConfirmModal
      :show="showCancelConfirm"
      :title="isEn ? 'Cancel Reservation' : 'Hủy Đơn Đặt Bàn'"
      :message="cancelConfirmMessage"
      :confirm-text="isEn ? 'Confirm Cancel' : 'Xác Nhận Hủy'"
      :cancel-text="isEn ? 'Keep Reservation' : 'Giữ Lại Đơn'"
      confirm-variant="danger"
      icon="fa-solid fa-calendar-xmark"
      :loading="cancelLoading"
      @cancel="showCancelConfirm = false"
      @confirm="executeCancelReservation"
    />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { reservations as reservationApi } from "@/api";
import ConfirmModal from "@/components/common/ConfirmModal.vue";
import ReservationDetailPanel from "@/components/customer/ReservationDetailPanel.vue";
import ReservationRow from "@/components/customer/reservation/ReservationRow.vue";
import { useRealtime } from "@/composables/useRealtime";
import { toast } from "@/composables/useToast";
import { useAuthStore } from "@/stores/authStore";
import { useLangStore } from "@/stores/langStore";
import { useReservationStore } from "@/stores/reservationStore";
import {
  countByGroup,
  filterReservations,
  findNextUpcoming,
  formatCountdown,
} from "@/utils/reservationFilter";

const PAGE_SIZE = 6;

const route = useRoute();
const router = useRouter();
const reservationStore = useReservationStore();
const authStore = useAuthStore();
const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

// Lắng nghe realtime từ Socket.io
useRealtime();

const myList = computed(() => reservationStore.myReservations);
const selectedId = ref(null);
const toggleDetail = (r) => {
  selectedId.value = selectedId.value === r.id ? null : r.id;
};

/* ---------- Bộ lọc, tìm kiếm, phân trang & Upcoming Hero ---------- */
const activeGroup = ref("ALL");
const searchQuery = ref("");
const visibleLimit = ref(PAGE_SIZE);
const copiedCode = ref("");
const nowTick = ref(new Date());
let timerId = null;

const groupCounts = computed(() => countByGroup(myList.value));
const nextUpcoming = computed(() => findNextUpcoming(myList.value, nowTick.value));
const filteredList = computed(() =>
  filterReservations(myList.value, { group: activeGroup.value, query: searchQuery.value }),
);
const visibleList = computed(() => filteredList.value.slice(0, visibleLimit.value));
const hasMore = computed(() => filteredList.value.length > visibleLimit.value);

const statusTabs = computed(() => [
  { key: "ALL", label: isEn.value ? "All" : "Tất cả" },
  { key: "UPCOMING", label: isEn.value ? "Upcoming" : "Sắp tới" },
  { key: "ACTIVE", label: isEn.value ? "Dining" : "Đang dùng bữa" },
  { key: "COMPLETED", label: isEn.value ? "Completed" : "Hoàn tất" },
  { key: "CANCELLED", label: isEn.value ? "Cancelled" : "Đã hủy" },
]);

const selectGroup = (key) => {
  activeGroup.value = key;
  visibleLimit.value = PAGE_SIZE;
};

const resetFilters = () => {
  activeGroup.value = "ALL";
  searchQuery.value = "";
  visibleLimit.value = PAGE_SIZE;
};

watch(searchQuery, () => {
  visibleLimit.value = PAGE_SIZE;
});

const formatDateTime = (d) =>
  new Date(d).toLocaleString(isEn.value ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    copiedCode.value = code;
    setTimeout(() => {
      if (copiedCode.value === code) copiedCode.value = "";
    }, 1800);
  } catch {
    toast.info(code);
  }
};

const focusBooking = async (r) => {
  activeGroup.value = "ALL";
  searchQuery.value = "";
  const idx = myList.value.findIndex((item) => item.id === r.id);
  if (idx >= visibleLimit.value) visibleLimit.value = idx + 1;
  selectedId.value = r.id;
  await nextTick();
  document.getElementById(`res-card-${r.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
};

/* ---------- Tra cứu không cần đăng nhập ---------- */
const lk = reactive({ code: "", phone: "", loading: false, error: "", result: null, open: true });

const lookup = async () => {
  lk.error = "";
  lk.result = null;
  lk.loading = true;
  try {
    const data = await reservationApi.track(lk.code.trim().toUpperCase(), lk.phone.trim());
    lk.result = { ...data.reservation, session: data.session, orders: data.orders || [], invoice: data.invoice };
    lk.open = true;
  } catch (err) {
    lk.error = err.message;
  } finally {
    lk.loading = false;
  }
};

const refresh = async () => {
  if (lk.result) await lookup();
  if (authStore.isAuthenticated) await reservationStore.fetchMyReservations();
};

/** Hủy / dời lịch cần tài khoản: khách tra cứu chưa đăng nhập thì chuyển qua đăng nhập. */
const needLogin = () => {
  if (authStore.isAuthenticated) return false;
  toast.info(isEn.value ? "Please sign in to change this booking." : "Vui lòng đăng nhập để thay đổi đơn đặt bàn.");
  router.push({ path: "/login", query: { redirect: "/tra-cuu" } });
  return true;
};

const handleDemoConfirmDeposit = async (r) => {
  try {
    const res = await reservationStore.demoConfirmDeposit(r.id);
    toast.success(res.message || "Đã giả lập thanh toán nộp cọc thành công!");
    await refresh();
  } catch (err) {
    toast.error(err.message || "Lỗi giả lập nộp cọc!");
  }
};

/* ---------- Hủy ---------- */
const showCancelConfirm = ref(false);
const cancelTarget = ref(null);
const cancelLoading = ref(false);

const cancelConfirmMessage = computed(() => {
  if (!cancelTarget.value) return "";
  const r = cancelTarget.value;
  const hoursBefore = (new Date(r.startAt).getTime() - Date.now()) / (1000 * 60 * 60);
  const isPaid = r.depositStatus === "PAID" && r.depositAmount > 0;
  const amt = `${Number(r.depositAmount || 0).toLocaleString("vi-VN")}đ`;

  if (isPaid) {
    if (hoursBefore <= 24) {
      return isEn.value
        ? `⚠️ REFUND POLICY WARNING: You are cancelling within 24 hours of your booking. According to restaurant policy, your deposit of ${amt} WILL BE FORFEITED. Do you wish to proceed?`
        : `⚠️ CẢNH BÁO QUY ĐỊNH HOÀN CỌC: Bạn đang hủy đơn CẬN NGÀY (dưới 24 giờ trước giờ hẹn). Theo quy định của nhà hàng, bạn sẽ BỊ MẤT TOÀN BỘ TIỀN CỌC (${amt}). Bạn có chắc chắn muốn hủy không?`;
    }
    return isEn.value
      ? `✅ REFUND ELIGIBLE: You are cancelling more than 24 hours in advance. You will receive a 100% REFUND of your deposit (${amt}). Confirm cancellation?`
      : `✅ CHÍNH SÁCH HOÀN TIỀN: Bạn đang hủy đơn TRƯỚC 24 GIỜ. Bạn sẽ được HOÀN LẠI 100% TIỀN CỌC (${amt}). Bàn đã giữ sẽ được giải phóng. Bạn có chắc chắn muốn hủy?`;
  }

  return isEn.value
    ? "Are you sure you want to cancel this reservation? The reserved tables will be released."
    : "Bạn có chắc chắn muốn hủy đơn đặt bàn này? Bàn đã giữ sẽ được giải phóng.";
});

const handleCancel = (r) => {
  if (needLogin()) return;
  cancelTarget.value = r;
  showCancelConfirm.value = true;
};

const executeCancelReservation = async () => {
  if (!cancelTarget.value) return;
  cancelLoading.value = true;
  try {
    await reservationStore.cancelReservation(cancelTarget.value.id, "Khách tự hủy online");
    toast.success(isEn.value ? "Reservation cancelled." : "Đã hủy đơn đặt bàn.");
    showCancelConfirm.value = false;
    cancelTarget.value = null;
    await refresh();
  } catch (err) {
    toast.error(err.message);
  } finally {
    cancelLoading.value = false;
  }
};

/* ---------- Dời lịch ---------- */
const showRescheduleModal = ref(false);
const rescheduleTarget = ref(null);
const newStartAt = ref("");
const actionError = ref("");

const openReschedule = (r) => {
  if (needLogin()) return;
  rescheduleTarget.value = r;
  newStartAt.value = "";
  actionError.value = "";
  showRescheduleModal.value = true;
};

const submitReschedule = async () => {
  actionError.value = "";
  if (!newStartAt.value) {
    actionError.value = isEn.value ? "Please select a new time." : "Vui lòng chọn thời gian mới.";
    return;
  }
  try {
    const res = await reservationStore.rescheduleReservation(rescheduleTarget.value.id, new Date(newStartAt.value).toISOString());
    toast.success(
      res.message || (isEn.value ? "Reschedule request sent to manager!" : "Yêu cầu dời lịch đã gửi tới Quản lý nhà hàng!"),
    );
    showRescheduleModal.value = false;
    await refresh();
  } catch (err) {
    actionError.value = err.message;
  }
};

onMounted(async () => {
  timerId = setInterval(() => {
    nowTick.value = new Date();
  }, 60000);

  if (route.query.code) lk.code = String(route.query.code).trim().toUpperCase();
  if (authStore.isAuthenticated) {
    await reservationStore.fetchMyReservations();
    const match = lk.code && myList.value.find((r) => r.reservationCode === lk.code);
    selectedId.value = match ? match.id : myList.value[0]?.id || null;
  }

  if (route.query.paid === "1") toast.success(isEn.value ? "Deposit payment successful!" : "Thanh toán cọc thành công!");
  else if (route.query.paid === "0") toast.error(isEn.value ? "Deposit payment incomplete." : "Thanh toán cọc chưa hoàn tất.");
});

onUnmounted(() => {
  if (timerId) clearInterval(timerId);
});
</script>

<style scoped>
.lk-form {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 12px;
  align-items: end;
}
.lk-form .fld {
  margin: 0;
}
.lk-form .btn {
  height: 44px;
}
.mine {
  margin-top: 40px;
}
.signin {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.signin > i {
  color: var(--son);
  font-size: 20px;
}
.signin > span {
  flex: 1;
  min-width: 200px;
}
.upcoming-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  padding: 16px 18px;
  margin-bottom: 16px;
  background: linear-gradient(135deg, #fbf6ec 0%, #f3eadb 100%);
  border: 1px solid #e3a72f;
  border-left: 4px solid var(--son);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-1);
}
.up-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: var(--son);
  background: #fff;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid #edb9b0;
  margin-bottom: 6px;
}
.up-title {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
  font-size: 15px;
}
.up-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.res-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.res-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.res-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: #fff;
  color: var(--muc-2);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}
.res-tab .cnt {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--do);
  color: var(--muc);
}
.res-tab.on {
  background: var(--muc);
  border-color: var(--muc);
  color: #fff;
}
.res-tab.on .cnt {
  background: var(--nghe);
  color: var(--muc);
}
.res-search {
  position: relative;
  min-width: 220px;
  flex: 1;
  max-width: 280px;
}
.res-search > i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--gom);
  font-size: 13px;
}
.res-search > input {
  width: 100%;
  height: 36px;
  padding: 6px 12px 6px 34px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: #fff;
  font-size: 13px;
}
.res-list {
  display: grid;
  gap: 12px;
}
.res-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  overflow: hidden;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}
.res-card.on {
  border-color: var(--son);
  box-shadow: var(--shadow-1);
}
.load-more {
  display: flex;
  justify-content: center;
  margin-top: 6px;
}
.rs-back {
  position: fixed;
  inset: 0;
  z-index: 1050;
  background: rgba(43, 29, 20, 0.45);
  display: grid;
  place-items: center;
  padding: 18px;
}
.rs {
  width: 100%;
  max-width: 440px;
}
@media (max-width: 640px) {
  .lk-form {
    grid-template-columns: 1fr;
  }
  .res-search {
    max-width: 100%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .res-tab,
  .res-card {
    transition: none;
  }
}
</style>
