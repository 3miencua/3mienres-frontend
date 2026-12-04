<template>
  <div class="qn wrap-n res-w">
    <div class="ticket" :class="`is-${view}`" aria-live="polite">
      <div class="th">
        <span class="kick">
          <i v-if="view === 'paid'" class="fa-solid fa-circle-check"></i>
          <span v-else-if="view === 'pending'" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
          <i v-else class="fa-solid fa-circle-exclamation"></i>
          {{ kickText }}
        </span>
        <h1>{{ title }}</h1>
      </div>

      <div class="tb">
        <p class="lead-t">{{ lead }}</p>

        <dl v-if="payment" class="kv">
          <template v-if="payment.reservation">
            <dt>{{ t("Mã đặt bàn", "Booking code") }}</dt>
            <dd class="code-t">{{ payment.reservation.code }}</dd>
          </template>
          <template v-if="payment.reservation?.startAt">
            <dt>{{ t("Giờ đến", "Arrival") }}</dt>
            <dd>{{ when(payment.reservation.startAt) }}</dd>
          </template>
          <dt>{{ t("Số tiền", "Amount") }}</dt>
          <dd>{{ money(payment.amount) }}</dd>
          <dt>{{ t("Cổng", "Gateway") }}</dt>
          <dd>{{ payment.provider === "MOMO" ? "MoMo" : "VNPay" }}</dd>
          <template v-if="payment.paidAt">
            <dt>{{ t("Lúc", "At") }}</dt>
            <dd>{{ when(payment.paidAt) }}</dd>
          </template>
        </dl>

        <div v-if="payment?.refundRequired" class="alert warn">
          <i class="fa-solid fa-rotate-left"></i>
          <span>{{
            t(
              "Đơn này đã được cọc bằng một giao dịch khác trước đó. Khoản vừa trả sẽ được nhà hàng hoàn lại về tài khoản của bạn trong 3 đến 5 ngày làm việc.",
              "This booking was already paid by another transaction. This payment will be refunded within 3 to 5 working days.",
            )
          }}</span>
        </div>

        <ul v-if="view === 'paid'" class="timeline">
          <li class="d">
            <b>{{ t("Đã đặt bàn", "Booked") }}</b>
          </li>
          <li class="d">
            <b>{{ t("Đã nhận cọc", "Deposit received") }}</b>
            <small v-if="payment?.paidAt">{{ when(payment.paidAt) }}</small>
          </li>
          <li>
            <b>{{ t("Đến nhà hàng và check-in", "Arrive and check in") }}</b>
            <small>{{ t("Đưa mã QR cho nhân viên đón", "Show your QR at the door") }}</small>
          </li>
        </ul>

        <div class="acts">
          <template v-if="view === 'paid'">
            <router-link :to="trackLink" class="btn pri">{{ t("Xem đơn đặt bàn", "View booking") }}</router-link>
            <router-link to="/thuc-don" class="btn ghost">{{ t("Xem thực đơn", "Browse menu") }}</router-link>
          </template>
          <template v-else-if="view === 'pending'">
            <button class="btn pri" type="button" :disabled="checking" @click="check(true)">
              <span v-if="checking" class="spinner-border spinner-border-sm"></span>
              {{ t("Kiểm tra lại", "Check again") }}
            </button>
            <router-link :to="trackLink" class="btn ghost">{{ t("Xem đơn đặt bàn", "View booking") }}</router-link>
          </template>
          <template v-else>
            <router-link v-if="retryLink" :to="retryLink" class="btn pri">{{ t("Trả cọc lại", "Try again") }}</router-link>
            <router-link :to="trackLink" class="btn ghost">{{ t("Xem đơn đặt bàn", "View booking") }}</router-link>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRoute } from "vue-router";
import { useReservationStore } from "../../stores/reservationStore";
import { useLangStore } from "../../stores/langStore";
import { useAuthStore } from "../../stores/authStore";

const route = useRoute();
const reservationStore = useReservationStore();
const langStore = useLangStore();
const authStore = useAuthStore();
const t = (vi, en) => (langStore.isEnglish ? en : vi);

const POLL_MS = 2000;
const POLL_LIMIT_MS = 60000;

const payment = ref(null);
const missing = ref(false);
const checking = ref(false);
const timedOut = ref(false);
let timer = null;
let startedAt = Date.now();

// paid | pending | failed | expired | missing
const view = computed(() => {
  if (missing.value) return "missing";
  if (!payment.value) return "pending";
  const s = payment.value.status;
  if (s === "PAID") return "paid";
  if (s === "FAILED") return "failed";
  if (s === "EXPIRED") return "expired";
  return "pending";
});

const kickText = computed(() =>
  view.value === "paid"
    ? t("Cảm ơn bạn!", "Thank you!")
    : view.value === "pending"
      ? t("Chờ chút nhé", "One moment")
      : t("Ôi, có lỗi", "Something went wrong"),
);
const title = computed(
  () =>
    ({
      paid: t("Đã giữ bàn cho bạn", "Your table is held"),
      pending: timedOut.value
        ? t("Cổng thanh toán chưa xác nhận", "Waiting for the gateway")
        : t("Đang xác nhận thanh toán", "Confirming payment"),
      failed: t("Thanh toán chưa thành công", "Payment did not go through"),
      expired: t("Link thanh toán đã hết hạn", "Payment link expired"),
      missing: t("Không tìm thấy giao dịch", "Payment not found"),
    })[view.value],
);
const lead = computed(
  () =>
    ({
      paid: t(
        "Tiền cọc đã về. Nhà hàng đã xác nhận đơn và gửi thông báo cho bạn.",
        "Deposit received. Your booking is confirmed.",
      ),
      pending: timedOut.value
        ? t(
            "Nếu tài khoản của bạn đã bị trừ tiền, đơn sẽ tự cập nhật khi cổng báo về. Đừng thanh toán lại, hãy bấm kiểm tra sau ít phút.",
            "If you were charged, the booking updates once the gateway reports back. Do not pay again.",
          )
        : t("Đang chờ cổng thanh toán báo kết quả, thường mất vài giây.", "Waiting for the gateway, usually a few seconds."),
      failed: t(
        "Bạn chưa bị trừ tiền cho giao dịch này. Bạn có thể trả lại hoặc chọn cổng khác.",
        "You were not charged. You can try again or pick another gateway.",
      ),
      expired: t(
        "Giao dịch quá 15 phút nên đã đóng. Tạo link mới để trả cọc.",
        "The 15-minute link closed. Create a new one to pay.",
      ),
      missing: t("Mở lại đơn đặt bàn để xem tình trạng tiền cọc.", "Open your booking to see the deposit status."),
    })[view.value],
);

const code = computed(() => payment.value?.reservation?.code || "");
const trackLink = computed(() => (authStore.isAuthenticated && code.value ? `/tra-cuu?code=${code.value}` : "/tra-cuu"));
const retryLink = computed(() => (code.value ? `/thanh-toan/coc/${code.value}` : ""));

const money = (v) => `${Math.round(Number(v) || 0).toLocaleString("vi-VN")}đ`;
const when = (d) =>
  new Date(d).toLocaleString(langStore.isEnglish ? "en-GB" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

async function check(manual = false) {
  const id = route.query.id;
  if (!id) {
    missing.value = true;
    return;
  }
  if (manual) {
    checking.value = true;
    timedOut.value = false;
    startedAt = Date.now();
  }
  try {
    payment.value = await reservationStore.getPayment(id);
  } catch (e) {
    if (e.response?.status === 404) missing.value = true;
  } finally {
    checking.value = false;
  }
  schedule();
}

function schedule() {
  clearTimeout(timer);
  if (view.value !== "pending") return;
  if (Date.now() - startedAt > POLL_LIMIT_MS) {
    timedOut.value = true;
    return;
  }
  timer = setTimeout(check, POLL_MS);
}

onMounted(() => check());
onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped>
.res-w {
  max-width: 640px;
  padding-top: 40px;
  padding-bottom: 70px;
}
.th .kick {
  color: var(--nghe);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.is-paid .th {
  background: var(--la);
}
.is-pending .th {
  background: var(--muc);
}
.lead-t {
  margin: 0 0 16px;
}
.kv {
  margin-bottom: 16px;
}
.code-t {
  font-family: var(--fd);
  font-size: 18px;
  letter-spacing: 0.04em;
  color: var(--son);
}
.timeline {
  margin: 18px 0 4px;
}
.acts {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 12px;
}
</style>
