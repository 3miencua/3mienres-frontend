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

      <div v-else class="res-list">
        <div v-for="r in myList" :key="r.id" :class="['res-card', { on: selectedId === r.id }]">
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
import { computed, onMounted, reactive, ref } from "vue";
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
  if (route.query.code) lk.code = String(route.query.code).trim().toUpperCase();
  if (authStore.isAuthenticated) {
    await reservationStore.fetchMyReservations();
    const match = lk.code && myList.value.find((r) => r.reservationCode === lk.code);
    selectedId.value = match ? match.id : myList.value[0]?.id || null;
  }

  if (route.query.paid === "1") toast.success(isEn.value ? "Deposit payment successful!" : "Thanh toán cọc thành công!");
  else if (route.query.paid === "0") toast.error(isEn.value ? "Deposit payment incomplete." : "Thanh toán cọc chưa hoàn tất.");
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
.res-list {
  display: grid;
  gap: 12px;
}
.res-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  overflow: hidden;
}
.res-card.on {
  border-color: var(--son);
  box-shadow: var(--shadow-1);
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
}
</style>
