<template>
  <section class="res-page">
    <div class="res-card" :class="`is-${view}`" aria-live="polite">
      <!-- Con dấu: đóng xuống khi tiền cọc đã về -->
      <div class="seal-zone">
        <div v-if="view === 'paid'" class="seal">
          <span class="seal-top">{{ t("Đã nhận", "Received") }}</span>
          <span class="seal-main">{{ t("Cọc", "Paid") }}</span>
        </div>
        <div v-else-if="view === 'pending'" class="ring" aria-hidden="true"></div>
        <div v-else class="mark-fail" aria-hidden="true"><i class="fa-solid fa-xmark"></i></div>
      </div>

      <h1 class="res-h1">{{ title }}</h1>
      <p class="res-lead">{{ lead }}</p>

      <dl v-if="payment" class="res-rows">
        <div v-if="payment.reservation">
          <dt>{{ t("Mã đặt bàn", "Booking code") }}</dt>
          <dd>{{ payment.reservation.code }}</dd>
        </div>
        <div v-if="payment.reservation?.startAt">
          <dt>{{ t("Giờ đến", "Arrival") }}</dt>
          <dd>{{ when(payment.reservation.startAt) }}</dd>
        </div>
        <div>
          <dt>{{ t("Số tiền", "Amount") }}</dt>
          <dd>{{ money(payment.amount) }}</dd>
        </div>
        <div>
          <dt>{{ t("Cổng", "Gateway") }}</dt>
          <dd>{{ payment.provider === "MOMO" ? "MoMo" : "VNPay" }}</dd>
        </div>
        <div v-if="payment.paidAt">
          <dt>{{ t("Lúc", "At") }}</dt>
          <dd>{{ when(payment.paidAt) }}</dd>
        </div>
      </dl>

      <p v-if="payment?.refundRequired" class="res-refund">
        <i class="fa-solid fa-rotate-left me-1"></i>
        {{
          t(
            "Đơn này đã được cọc bằng một giao dịch khác trước đó. Khoản vừa trả sẽ được nhà hàng hoàn lại về tài khoản của bạn trong 3 đến 5 ngày làm việc.",
            "This booking was already paid by another transaction. This payment will be refunded within 3 to 5 working days.",
          )
        }}
      </p>

      <div class="res-actions">
        <template v-if="view === 'paid'">
          <router-link :to="trackLink" class="btn-main">{{ t("Xem đơn đặt bàn", "View booking") }}</router-link>
          <router-link to="/thuc-don" class="btn-ghost">{{ t("Xem thực đơn", "Browse menu") }}</router-link>
        </template>
        <template v-else-if="view === 'pending'">
          <button class="btn-main" type="button" :disabled="checking" @click="check(true)">
            <span v-if="checking" class="spinner-border spinner-border-sm me-2"></span>
            {{ t("Kiểm tra lại", "Check again") }}
          </button>
          <router-link :to="trackLink" class="btn-ghost">{{ t("Xem đơn đặt bàn", "View booking") }}</router-link>
        </template>
        <template v-else>
          <router-link v-if="retryLink" :to="retryLink" class="btn-main">{{ t("Trả cọc lại", "Try again") }}</router-link>
          <router-link :to="trackLink" class="btn-ghost">{{ t("Xem đơn đặt bàn", "View booking") }}</router-link>
        </template>
      </div>
    </div>
  </section>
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
.res-page {
  background: var(--gao);
  min-height: calc(100vh - 160px);
  padding: 48px 16px 80px;
  font-family: var(--f);
  color: var(--muc);
}
.res-card {
  max-width: 520px;
  margin: 0 auto;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 36px 32px 32px;
  text-align: center;
}
.seal-zone {
  height: 128px;
  display: grid;
  place-items: center;
  margin-bottom: 14px;
}

/* Con dấu son: vuông, viền đôi, nghiêng, đóng xuống một lần */
.seal {
  width: 112px;
  height: 112px;
  border: 4px double var(--son);
  border-radius: 14px;
  color: var(--son);
  display: flex;
  flex-direction: column;
  justify-content: center;
  transform: rotate(-8deg);
  background: rgba(179, 38, 30, 0.04);
  animation: stamp 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.25) both;
}
.seal-top {
  font-size: 0.85rem;
  font-weight: 600;
}
.seal-main {
  font-family: var(--fd);
  font-weight: 800;
  font-size: 2.4rem;
  line-height: 1;
}
@keyframes stamp {
  0% {
    transform: rotate(-8deg) scale(1.8);
    opacity: 0;
  }
  70% {
    transform: rotate(-8deg) scale(0.94);
    opacity: 1;
  }
  100% {
    transform: rotate(-8deg) scale(1);
  }
}

.ring {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: 4px solid var(--do);
  border-top-color: var(--nghe);
  animation: spin 0.9s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.mark-fail {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--do);
  display: grid;
  place-items: center;
  color: var(--gom);
  font-size: 1.9rem;
}

.res-h1 {
  font-family: var(--fd);
  font-weight: 700;
  font-size: clamp(1.6rem, 4vw, 2rem);
  margin: 0 0 8px;
}
.res-lead {
  color: var(--mut);
  line-height: 1.6;
  margin: 0 auto 22px;
  max-width: 42ch;
}

.res-rows {
  text-align: left;
  border-top: 1px dashed var(--line);
  border-bottom: 1px dashed var(--line);
  padding: 10px 0;
  margin: 0 0 22px;
}
.res-rows > div {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 6px 0;
}
.res-rows dt {
  color: var(--mut);
  font-weight: 400;
}
.res-rows dd {
  margin: 0;
  font-weight: 600;
}

.res-refund {
  text-align: left;
  background: var(--nghe-l);
  border-radius: var(--r-sm);
  padding: 12px 14px;
  font-size: 0.92rem;
  line-height: 1.5;
  margin-bottom: 22px;
}

.res-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.btn-main,
.btn-ghost {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  border-radius: 999px;
  padding: 13px 20px;
  font-weight: 700;
  text-decoration: none;
}
.btn-main {
  background: var(--son);
  color: #fff;
  border: 0;
}
.btn-main:hover {
  background: var(--son-d);
  color: #fff;
}
.btn-main:disabled {
  opacity: 0.7;
}
.btn-ghost {
  color: var(--muc);
  border: 1.5px solid var(--line);
  background: transparent;
}
.btn-ghost:hover {
  border-color: var(--muc);
  color: var(--muc);
}
.btn-main:focus-visible,
.btn-ghost:focus-visible {
  outline: 3px solid var(--nghe);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .seal {
    animation: none;
  }
  .ring {
    animation-duration: 2.4s;
  }
}
</style>
