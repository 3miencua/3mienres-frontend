<template>
  <section class="pay-page">
    <div class="pay-wrap">
      <router-link :to="backLink" class="pay-back">
        <i class="fa-solid fa-chevron-left"></i> {{ t("Quay lại đơn đặt bàn", "Back to booking") }}
      </router-link>

      <!-- Đang tải -->
      <div v-if="state === 'loading'" class="pay-skeleton" aria-busy="true">
        <div class="sk sk-title"></div>
        <div class="sk sk-line"></div>
        <div class="sk sk-block"></div>
      </div>

      <!-- Khách vãng lai: xác minh bằng số điện thoại -->
      <form v-else-if="state === 'verify'" class="verify-card" @submit.prevent="verifyPhone">
        <h1 class="pay-h1">{{ t("Trả cọc cho đơn", "Pay deposit for") }} {{ code }}</h1>
        <p class="pay-lead">
          {{ t("Nhập số điện thoại bạn đã dùng khi đặt bàn để mở phiếu cọc.", "Enter the phone number used for this booking.") }}
        </p>
        <label class="field-label" for="pay-phone">{{ t("Số điện thoại", "Phone number") }}</label>
        <input
          id="pay-phone"
          v-model.trim="phoneInput"
          class="field"
          inputmode="tel"
          autocomplete="tel"
          placeholder="09xx xxx xxx"
          required
        />
        <p v-if="verifyError" class="field-error" role="alert">{{ verifyError }}</p>
        <button class="btn-pay" type="submit" :disabled="verifying">
          <span v-if="verifying" class="spinner-border spinner-border-sm me-2"></span>
          {{ t("Mở phiếu cọc", "Open deposit slip") }}
        </button>
      </form>

      <!-- Không trả được: đơn đã cọc, đã hủy, không cần cọc... -->
      <div v-else-if="state === 'blocked'" class="verify-card">
        <h1 class="pay-h1">{{ blockedTitle }}</h1>
        <p class="pay-lead">{{ blockedText }}</p>
        <router-link :to="backLink" class="btn-pay">{{ t("Xem đơn đặt bàn", "View booking") }}</router-link>
      </div>

      <!-- Phiếu cọc + chọn cổng -->
      <div v-else-if="state === 'ready'" class="pay-grid">
        <article class="slip" aria-label="Phiếu cọc">
          <header class="slip-head">
            <span class="slip-brand">3 Miền</span>
            <span class="slip-kind">{{ t("Phiếu cọc giữ bàn", "Table deposit slip") }}</span>
          </header>

          <p class="slip-code">{{ reservation.reservationCode }}</p>

          <dl class="slip-rows">
            <div>
              <dt>{{ t("Khách", "Guest") }}</dt>
              <dd>{{ reservation.customerName }}</dd>
            </div>
            <div>
              <dt>{{ t("Giờ đến", "Arrival") }}</dt>
              <dd>{{ arrivalText }}</dd>
            </div>
            <div>
              <dt>{{ t("Số khách", "Guests") }}</dt>
              <dd>{{ reservation.guestsCount }} {{ t("người", "people") }}</dd>
            </div>
            <div v-if="preOrderCount">
              <dt>{{ t("Món đặt trước", "Pre-ordered") }}</dt>
              <dd>{{ preOrderCount }} {{ t("món", "dishes") }}</dd>
            </div>
          </dl>

          <div class="slip-total">
            <span>{{ t("Tiền cọc", "Deposit") }}</span>
            <strong>{{ money(reservation.depositAmount) }}</strong>
          </div>
          <p class="slip-note">
            {{ t("Tiền cọc được trừ vào hóa đơn khi bạn dùng bữa.", "The deposit is deducted from your bill.") }}
          </p>
        </article>

        <div class="pay-side">
          <h1 class="pay-h1">{{ t("Chọn cách trả cọc", "Choose how to pay") }}</h1>

          <div class="methods" role="radiogroup" :aria-label="t('Cách trả cọc', 'Payment method')">
            <template v-if="savedCards.length">
              <p class="methods-cap">{{ t("Thẻ đã lưu", "Saved cards") }}</p>
              <label v-for="c in savedCards" :key="c.id" class="method" :class="{ on: choice === `card:${c.id}` }">
                <input type="radio" name="method" :value="`card:${c.id}`" v-model="choice" />
                <span class="radio" aria-hidden="true"></span>
                <PayMark :kind="c.brand" :bank="c.bankCode || ''" />
                <span class="method-text">
                  <strong class="nowrap">{{ cardTitle(c) }}</strong>
                  <small>{{ cardSub(c) }}</small>
                </span>
                <span v-if="c.isDefault" class="badge-default">{{ t("Mặc định", "Default") }}</span>
              </label>
              <p class="methods-cap">{{ t("Cách khác", "Other ways") }}</p>
            </template>

            <div v-for="m in methods" :key="m.id" class="method-wrap" :class="{ on: choice === m.id }">
              <label class="method" :class="{ on: choice === m.id }">
                <input type="radio" name="method" :value="m.id" v-model="choice" />
                <span class="radio" aria-hidden="true"></span>
                <PayMark :kind="m.mark" />
                <span class="method-text">
                  <strong>{{ isEn ? m.nameEn : m.name }}</strong>
                  <small>{{ isEn ? m.descEn : m.desc }}</small>
                </span>
              </label>
              <div v-if="choice === m.id && m.card" class="method-more">
                <p>
                  <i class="fa-solid fa-lock" aria-hidden="true"></i>
                  {{
                    t(
                      "Bạn nhập số thẻ trên trang bảo mật của VNPay. 3 Miền không nhận và không lưu số thẻ của bạn.",
                      "You enter the card number on the VNPay secure page. We never receive it.",
                    )
                  }}
                </p>
                <label v-if="canSaveCard" class="save-card">
                  <input type="checkbox" v-model="saveCard" />
                  <span>
                    {{ t("Lưu thẻ này cho lần sau", "Save this card for next time") }}
                    <small>{{
                      t(
                        "Chỉ giữ 4 số cuối để bạn nhận ra thẻ. Xóa bất cứ lúc nào trong Hồ sơ.",
                        "We keep only the last 4 digits. Remove it anytime in your profile.",
                      )
                    }}</small>
                  </span>
                </label>
                <p v-else-if="!authStore.isAuthenticated && cardsTokenOn" class="save-hint">
                  <router-link :to="{ path: '/login', query: { redirect: route.fullPath } }">{{
                    t("Đăng nhập", "Sign in")
                  }}</router-link>
                  {{ t("để lưu thẻ và trả nhanh hơn lần sau.", "to save your card for faster checkout.") }}
                </p>
              </div>
            </div>
          </div>

          <p v-if="payError" class="pay-error" role="alert">
            <i class="fa-solid fa-triangle-exclamation me-1"></i>{{ payError }}
          </p>

          <button class="btn-pay" type="button" :disabled="paying" @click="pay">
            <span v-if="paying" class="spinner-border spinner-border-sm me-2"></span>
            {{ paying ? t("Đang mở trang thanh toán", "Opening payment page") : payLabel }}
          </button>
          <p class="pay-fine">
            {{
              t(
                "Bấm nhiều lần cũng chỉ tạo một giao dịch. Link thanh toán có hiệu lực 15 phút.",
                "Pressing twice still creates one payment. The link is valid for 15 minutes.",
              )
            }}
          </p>

          <div class="policy">
            <h2>{{ t("Nếu bạn cần hủy", "If you need to cancel") }}</h2>
            <ul>
              <li>
                <span class="dot dot-ok"></span
                >{{ t("Hủy trước giờ đến hơn 24 giờ: hoàn lại toàn bộ tiền cọc.", "More than 24 hours before: full refund.") }}
              </li>
              <li>
                <span class="dot dot-no"></span
                >{{
                  t(
                    "Hủy trong vòng 24 giờ hoặc không đến: nhà hàng giữ tiền cọc.",
                    "Within 24 hours or no-show: deposit is kept.",
                  )
                }}
              </li>
            </ul>
            <p class="policy-alt">
              {{
                t(
                  "Muốn chuyển khoản ngân hàng? Dùng mã VietQR trong trang đơn đặt bàn, nhân viên sẽ xác nhận thủ công.",
                  "Prefer bank transfer? Use the VietQR code on your booking page.",
                )
              }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useReservationStore } from "../../stores/reservationStore";
import { useAuthStore } from "../../stores/authStore";
import { useLangStore } from "../../stores/langStore";
import { usePaymentMethodStore } from "../../stores/paymentMethodStore";
import PayMark from "../../components/customer/payment/PayMark.vue";

const route = useRoute();
const reservationStore = useReservationStore();
const authStore = useAuthStore();
const langStore = useLangStore();
const cardStore = usePaymentMethodStore();

const isEn = computed(() => langStore.isEnglish);
const t = (vi, en) => (isEn.value ? en : vi);

const code = String(route.params.code || "")
  .trim()
  .toUpperCase();
const phoneKey = `pay:phone:${code}`;

const state = ref("loading"); // loading | verify | ready | blocked
const reservation = ref(null);
const target = ref(null); // { reservationId } hoặc { code, phone }
const blockedReason = ref("");

const phoneInput = ref("");
const verifying = ref(false);
const verifyError = ref("");

// choice: "card:<id>" cho thẻ đã lưu, hoặc 1 trong các id của methods
const choice = ref(sessionStorage.getItem("pay:lastMethod") || "VNPAY_QR");
const saveCard = ref(false);
const paying = ref(false);
const payError = ref("");

const methods = [
  {
    id: "VNPAY_QR",
    mark: "QR",
    name: "Quét mã QR",
    nameEn: "Scan QR code",
    desc: "Mở app ngân hàng hoặc ví bất kỳ để quét, không cần nhập thẻ",
    descEn: "Scan with any banking or wallet app",
  },
  {
    id: "VNPAY_ATM",
    mark: "ATM",
    card: "DOMESTIC",
    name: "Thẻ ATM nội địa",
    nameEn: "Domestic ATM card",
    desc: "Thẻ ngân hàng Việt Nam đã bật thanh toán online",
    descEn: "Vietnamese bank card with online payments on",
  },
  {
    id: "VNPAY_INTCARD",
    mark: "CARDS",
    card: "INTERNATIONAL",
    name: "Thẻ Visa, Mastercard, JCB",
    nameEn: "Visa, Mastercard, JCB",
    desc: "Thẻ tín dụng hoặc ghi nợ quốc tế",
    descEn: "International credit or debit card",
  },
  {
    id: "MOMO",
    mark: "MOMO",
    name: "Ví MoMo",
    nameEn: "MoMo wallet",
    desc: "Mở app MoMo để xác nhận",
    descEn: "Confirm in the MoMo app",
  },
];

const savedCards = computed(() => (authStore.isAuthenticated && cardStore.tokenEnabled ? cardStore.cards : []));
const cardsTokenOn = computed(() => cardStore.tokenEnabled);
const selectedCard = computed(() =>
  choice.value.startsWith("card:") ? savedCards.value.find((c) => `card:${c.id}` === choice.value) : null,
);
const selectedMethod = computed(() => methods.find((m) => m.id === choice.value) || null);
const canSaveCard = computed(() => Boolean(selectedMethod.value?.card) && authStore.isAuthenticated && cardStore.tokenEnabled);

const brandName = { VISA: "Visa", MASTERCARD: "Mastercard", JCB: "JCB", AMEX: "Amex", ATM: "Thẻ ATM", CARD: "Thẻ" };
const cardTitle = (c) =>
  `${c.brand === "ATM" && c.bankCode ? `${t("Thẻ", "Card")} ${c.bankCode}` : brandName[c.brand] || t("Thẻ", "Card")} •••• ${c.last4 || ""}`;
const cardSub = (c) => {
  if (c.tokenExpiresAt) {
    const d = new Date(c.tokenExpiresAt);
    return `${t("Lưu đến", "Saved until")} ${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  }
  return c.cardType === "DOMESTIC" ? t("Thẻ nội địa", "Domestic card") : t("Thẻ quốc tế", "International card");
};

const payLabel = computed(() => {
  const amount = money(reservation.value?.depositAmount);
  if (selectedCard.value) return `${t("Trả", "Pay")} ${amount} ${t("bằng", "with")} ${cardTitle(selectedCard.value)}`;
  return `${t("Trả", "Pay")} ${amount}`;
});

// Gửi server: phương thức + thẻ (nếu có)
const paymentChoice = computed(() => {
  if (selectedCard.value) return { method: "VNPAY_SAVED", cardId: selectedCard.value.id };
  const m = selectedMethod.value || methods[0];
  return { method: m.id, saveCard: canSaveCard.value && saveCard.value };
});

const backLink = computed(() => (authStore.isAuthenticated ? `/tra-cuu?code=${code}` : "/dat-ban"));
const money = (v) => `${Math.round(Number(v) || 0).toLocaleString("vi-VN")}đ`;
const preOrderCount = computed(() => (reservation.value?.preOrderDishes || []).reduce((s, d) => s + (d.quantity || 0), 0));
const arrivalText = computed(() => {
  if (!reservation.value?.startAt) return "";
  return new Date(reservation.value.startAt).toLocaleString(isEn.value ? "en-GB" : "vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
});

const blockedTitle = computed(
  () =>
    ({
      paid: t("Đơn này đã nhận cọc", "Deposit already received"),
      closed: t("Đơn này không còn nhận cọc", "This booking can no longer be paid"),
      free: t("Đơn này không cần cọc", "No deposit needed"),
      late: t("Đã quá giờ hẹn của đơn này", "This booking time has passed"),
      missing: t("Không tìm thấy đơn đặt bàn", "Booking not found"),
    })[blockedReason.value],
);
const blockedText = computed(
  () =>
    ({
      paid: t("Bạn không cần trả thêm. Hẹn gặp bạn ở nhà hàng.", "Nothing more to pay. See you at the restaurant."),
      closed: t("Đơn đã hủy hoặc đã kết thúc. Bạn có thể đặt một bàn mới.", "The booking was cancelled or has ended."),
      free: t("Bàn của bạn đã được giữ mà không cần đặt cọc.", "Your table is held without a deposit."),
      late: t(
        "Tiền cọc chỉ trả được trước giờ đến. Bạn có thể đặt một bàn mới.",
        "Deposits can only be paid before arrival. You can book a new table.",
      ),
      missing: t("Kiểm tra lại mã đặt bàn trong tin nhắn xác nhận.", "Check the booking code in your confirmation message."),
    })[blockedReason.value],
);

function show(r, tg) {
  reservation.value = r;
  target.value = tg;
  if (r.depositStatus === "PAID") blockedReason.value = "paid";
  else if (!["PENDING", "CONFIRMED"].includes(r.status)) blockedReason.value = "closed";
  else if (r.startAt && new Date(r.startAt).getTime() < Date.now()) blockedReason.value = "late";
  else if (!(r.depositAmount > 0)) blockedReason.value = "free";
  state.value = blockedReason.value ? "blocked" : "ready";
}

async function loadByPhone(phone) {
  await reservationStore.trackReservation(code, phone);
  sessionStorage.setItem(phoneKey, phone);
  show(reservationStore.trackedReservation, { code, phone });
}

async function verifyPhone() {
  verifying.value = true;
  verifyError.value = "";
  try {
    await loadByPhone(phoneInput.value);
  } catch (e) {
    verifyError.value = e.message;
  } finally {
    verifying.value = false;
  }
}

// Mỗi (đơn, cổng) giữ 1 khóa trong tab này: bấm lại, F5 hay quay về từ cổng đều gửi đúng khóa cũ,
// server trả lại giao dịch đã tạo thay vì tạo link mới.
function idempotencyKey(fresh = false) {
  const c = paymentChoice.value;
  const k = `pay:key:${code}:${c.method}:${c.cardId || ""}:${c.saveCard ? 1 : 0}`;
  let key = !fresh && sessionStorage.getItem(k);
  if (!key) {
    key = crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(k, key);
  }
  return key;
}

async function pay() {
  if (paying.value) return;
  paying.value = true;
  payError.value = "";
  sessionStorage.setItem("pay:lastMethod", choice.value);
  const c = paymentChoice.value;
  try {
    let payment = await reservationStore.createOnlinePayment(c, target.value, idempotencyKey());
    // Khóa cũ thuộc về giao dịch đã thất bại / hết hạn: tạo khóa mới cho lần thử này
    if (payment.status === "FAILED" || payment.status === "EXPIRED") {
      payment = await reservationStore.createOnlinePayment(c, target.value, idempotencyKey(true));
    }
    if (payment.status === "PAID") {
      window.location.assign(`/thanh-toan/ket-qua?id=${payment.id}`);
      return;
    }
    if (!payment.payUrl)
      throw new Error(t("Cổng chưa trả về link thanh toán, bạn thử lại nhé", "No payment link yet, please retry"));
    window.location.assign(payment.payUrl);
  } catch (e) {
    if (e.status === 409 && /đã nộp cọc/i.test(e.message)) {
      blockedReason.value = "paid";
      state.value = "blocked";
    } else {
      payError.value = e.message;
    }
    paying.value = false;
  }
}

async function loadCards() {
  await cardStore.fetchCards();
  const valid = [...savedCards.value.map((c) => `card:${c.id}`), ...methods.map((m) => m.id)];
  // Có thẻ mặc định thì chọn sẵn thẻ đó, như các trang thanh toán quen thuộc
  if (cardStore.defaultCard && savedCards.value.length) choice.value = `card:${cardStore.defaultCard.id}`;
  else if (!valid.includes(choice.value)) choice.value = "VNPAY_QR";
}

onMounted(async () => {
  if (!methods.some((m) => m.id === choice.value)) choice.value = "VNPAY_QR";
  if (!code) {
    blockedReason.value = "missing";
    state.value = "blocked";
    return;
  }
  try {
    if (authStore.isAuthenticated) {
      await Promise.all([reservationStore.fetchMyReservations(), loadCards()]);
      const mine = reservationStore.myReservations.find((r) => r.reservationCode === code);
      if (mine) return show(mine, { reservationId: mine.id });
    }
    const phone = sessionStorage.getItem(phoneKey);
    if (phone) return await loadByPhone(phone);
  } catch (e) {
    /* rơi xuống bước nhập số điện thoại */
  }
  state.value = "verify";
});
</script>

<style scoped>
.pay-page {
  background: var(--gao);
  min-height: calc(100vh - 160px);
  padding: 32px 16px 72px;
  font-family: var(--f);
  color: var(--muc);
}
.pay-wrap {
  max-width: 980px;
  margin: 0 auto;
}
.pay-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--mut);
  text-decoration: none;
  font-size: 0.95rem;
  margin-bottom: 24px;
}
.pay-back:hover,
.pay-back:focus-visible {
  color: var(--son);
}

.pay-h1 {
  font-family: var(--fd);
  font-weight: 700;
  font-size: clamp(1.6rem, 3vw, 2.1rem);
  line-height: 1.15;
  margin: 0 0 18px;
}
.pay-lead {
  color: var(--mut);
  margin: -6px 0 20px;
  max-width: 46ch;
  line-height: 1.6;
}

.pay-grid {
  display: grid;
  grid-template-columns: minmax(0, 380px) minmax(0, 1fr);
  gap: 48px;
  align-items: start;
}

/* Phiếu cọc: tờ giấy dó có mép răng cưa ở đáy, chữ ký là con dấu son */
.slip {
  position: relative;
  background: #fff;
  border: 1px solid var(--line);
  padding: 26px 26px 34px;
  border-radius: var(--r-md) var(--r-md) 0 0;
  box-shadow: 0 18px 40px -28px rgba(43, 29, 20, 0.45);
  transform: rotate(-1.2deg);
}
.slip::after {
  content: "";
  position: absolute;
  left: -1px;
  right: -1px;
  bottom: -12px;
  height: 12px;
  background: radial-gradient(circle at 8px 0, transparent 7px, #fff 7.5px) 0 0 / 16px 12px repeat-x;
}
.slip-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-bottom: 1px dashed var(--line);
  padding-bottom: 14px;
}
.slip-brand {
  font-family: var(--fd);
  font-weight: 800;
  font-size: 1.3rem;
  color: var(--son);
}
.slip-kind {
  color: var(--mut);
  font-size: 0.85rem;
}
.slip-code {
  font-family: var(--fd);
  font-size: 1.9rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  margin: 18px 0 10px;
}
.slip-rows {
  margin: 0 0 18px;
}
.slip-rows > div {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 7px 0;
  font-size: 0.95rem;
}
.slip-rows dt {
  color: var(--mut);
  font-weight: 400;
}
.slip-rows dd {
  margin: 0;
  text-align: right;
  font-weight: 500;
}
.slip-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-top: 2px solid var(--muc);
  padding-top: 14px;
}
.slip-total span {
  font-weight: 600;
}
.slip-total strong {
  font-family: var(--fd);
  font-size: 2rem;
  color: var(--son);
}
.slip-note {
  color: var(--mut);
  font-size: 0.85rem;
  margin: 8px 0 0;
}

/* Danh sách cách trả: 1 khối liền, mỗi dòng 1 lựa chọn, dòng đang chọn mở thêm phần ghi chú */
.methods {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  margin-bottom: 20px;
  overflow: hidden;
}
.methods-cap {
  margin: 0;
  padding: 12px 18px 6px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--mut);
  background: var(--gao);
  border-bottom: 1px solid var(--line);
}
.methods-cap + .method,
.methods-cap + .method-wrap {
  border-top: 0;
}
.method-wrap + .method-wrap,
.method + .method,
.method + .methods-cap {
  border-top: 1px solid var(--line);
}
.method {
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  margin: 0;
  padding: 15px 18px;
  transition: background 0.15s;
  position: relative;
}
.method input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.method:hover {
  background: var(--gao);
}
.method.on {
  background: var(--son-l);
}
.method:has(input:focus-visible) {
  outline: 3px solid var(--nghe);
  outline-offset: -3px;
}
.radio {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  flex: none;
  border: 2px solid var(--gom);
  background: #fff;
  transition: border 0.15s;
}
.method.on .radio {
  border: 6px solid var(--son);
}
.method-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}
.method-text strong {
  font-weight: 600;
}
.method-text .nowrap {
  white-space: nowrap;
}
.method-text small {
  color: var(--mut);
  line-height: 1.4;
}
.badge-default {
  flex: none;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--la);
  background: #e7efe2;
  border-radius: 999px;
  padding: 3px 10px;
}
.method-wrap.on {
  background: var(--son-l);
}
.method-more {
  padding: 0 18px 16px 52px;
  font-size: 0.9rem;
}
.method-more > p {
  color: var(--mut);
  margin: 0 0 12px;
  line-height: 1.5;
}
.method-more .fa-lock {
  color: var(--la);
  margin-right: 4px;
}
.save-card {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  cursor: pointer;
  margin: 0;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  padding: 12px 14px;
}
.save-card input {
  width: 18px;
  height: 18px;
  margin-top: 2px;
  accent-color: var(--son);
  flex: none;
}
.save-card span {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-weight: 600;
}
.save-card small {
  font-weight: 400;
  color: var(--mut);
  line-height: 1.45;
}
.save-hint {
  margin: 0 !important;
}
.save-hint a {
  color: var(--son);
  font-weight: 600;
}

.btn-pay {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  background: var(--son);
  color: #fff;
  border: 0;
  border-radius: 999px;
  padding: 15px 22px;
  font-weight: 700;
  font-size: 1.05rem;
  text-decoration: none;
  transition: background 0.15s;
}
.btn-pay:hover {
  background: var(--son-d);
  color: #fff;
}
.btn-pay:focus-visible {
  outline: 3px solid var(--nghe);
  outline-offset: 3px;
}
.btn-pay:disabled {
  opacity: 0.7;
  cursor: progress;
}
.pay-fine {
  color: var(--mut);
  font-size: 0.85rem;
  margin: 10px 0 0;
  text-align: center;
}
.pay-error {
  background: var(--son-l);
  color: var(--son-d);
  border-radius: var(--r-sm);
  padding: 10px 14px;
  font-size: 0.92rem;
}

.policy {
  margin-top: 32px;
  padding-top: 22px;
  border-top: 1px solid var(--line);
}
.policy h2 {
  font-family: var(--fd);
  font-size: 1.2rem;
  font-weight: 700;
  margin: 0 0 10px;
}
.policy ul {
  list-style: none;
  padding: 0;
  margin: 0 0 12px;
}
.policy li {
  display: flex;
  gap: 10px;
  align-items: baseline;
  padding: 4px 0;
  line-height: 1.5;
}
.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex: none;
  transform: translateY(-1px);
}
.dot-ok {
  background: var(--la);
}
.dot-no {
  background: var(--son);
}
.policy-alt {
  color: var(--mut);
  font-size: 0.88rem;
  margin: 0;
}

.verify-card {
  max-width: 460px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 32px;
}
.field-label {
  display: block;
  font-weight: 600;
  margin-bottom: 6px;
}
.field {
  width: 100%;
  border: 1.5px solid var(--line);
  border-radius: var(--r-sm);
  padding: 12px 14px;
  font-size: 1.05rem;
  margin-bottom: 14px;
  background: var(--gao);
}
.field:focus {
  outline: none;
  border-color: var(--son);
  background: #fff;
}
.field-error {
  color: var(--son-d);
  font-size: 0.9rem;
  margin: -6px 0 14px;
}

.pay-skeleton {
  max-width: 640px;
}
.sk {
  background: var(--do);
  border-radius: var(--r-sm);
  margin-bottom: 14px;
  animation: sk 1.2s ease-in-out infinite alternate;
}
.sk-title {
  height: 34px;
  width: 60%;
}
.sk-line {
  height: 16px;
  width: 80%;
}
.sk-block {
  height: 220px;
}
@keyframes sk {
  to {
    opacity: 0.55;
  }
}

@media (max-width: 480px) {
  .method {
    gap: 10px;
    padding: 14px 12px;
  }
  .method-more {
    padding: 0 12px 14px 42px;
  }
  .badge-default {
    padding: 2px 8px;
    font-size: 0.72rem;
  }
}
@media (max-width: 820px) {
  .pay-grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }
  .slip {
    transform: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .sk {
    animation: none;
  }
}
</style>
