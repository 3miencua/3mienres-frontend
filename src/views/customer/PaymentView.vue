<template>
  <div class="qn wrap-n">
    <nav class="crumb">
      <router-link to="/">{{ t("Trang chủ", "Home") }}</router-link>
      <span>/</span>
      <router-link :to="backLink">{{ t("Đặt bàn", "Booking") }}</router-link>
      <span>/</span>
      <b>{{ t("Trả cọc", "Deposit") }}</b>
    </nav>

    <!-- Đang tải -->
    <div v-if="state === 'loading'" class="pay-l" aria-busy="true">
      <div class="box sk-b"></div>
      <div class="box sk-b"></div>
    </div>

    <!-- Khách vãng lai: xác minh bằng số điện thoại -->
    <form v-else-if="state === 'verify'" class="box narrow" @submit.prevent="verifyPhone">
      <span class="kick">{{ t("Mở phiếu cọc", "Open deposit slip") }}</span>
      <h1 class="h">{{ t("Trả cọc cho đơn", "Pay deposit for") }} {{ code }}</h1>
      <p class="muted">
        {{ t("Nhập số điện thoại bạn đã dùng khi đặt bàn để mở phiếu cọc.", "Enter the phone number used for this booking.") }}
      </p>
      <div class="fld">
        <label for="pay-phone">{{ t("Số điện thoại", "Phone number") }}</label>
        <input id="pay-phone" v-model.trim="phoneInput" inputmode="tel" autocomplete="tel" placeholder="09xx xxx xxx" required />
      </div>
      <div v-if="verifyError" class="alert err" role="alert">
        <i class="fa-solid fa-circle-exclamation"></i> <span>{{ verifyError }}</span>
      </div>
      <button class="btn pri lg block" type="submit" :disabled="verifying">
        <span v-if="verifying" class="spinner-border spinner-border-sm"></span>
        {{ t("Mở phiếu cọc", "Open deposit slip") }}
      </button>
    </form>

    <!-- Không trả được: đơn đã cọc, đã hủy, không cần cọc... -->
    <div v-else-if="state === 'blocked'" class="box narrow center">
      <i :class="['fa-solid', 'big-ic', isGood ? 'fa-circle-check ok-c' : 'fa-circle-info']"></i>
      <h1 class="h">{{ blockedTitle }}</h1>
      <p class="muted">{{ blockedText }}</p>
      <div class="acts">
        <router-link :to="backLink" class="btn pri">{{ t("Xem đơn đặt bàn", "View booking") }}</router-link>
        <router-link v-if="!isGood" to="/dat-ban" class="btn ghost">{{ t("Đặt bàn mới", "New booking") }}</router-link>
      </div>
    </div>

    <!-- Phiếu cọc + chọn cổng -->
    <template v-else-if="state === 'ready'">
      <div class="page-h">
        <div>
          <span class="kick">{{ t("Bước cuối", "Last step") }}</span>
          <h1>{{ t("Trả cọc giữ bàn", "Pay your deposit") }}</h1>
        </div>
      </div>

      <div class="pay-l">
        <div>
          <div class="box">
            <h4>{{ t("Chọn cách trả cọc", "Choose how to pay") }}</h4>
            <div role="radiogroup" :aria-label="t('Cách trả cọc', 'Payment method')">
              <template v-if="savedCards.length">
                <p class="cap">{{ t("Thẻ đã lưu", "Saved cards") }}</p>
                <label v-for="c in savedCards" :key="c.id" class="opt">
                  <input v-model="choice" type="radio" name="method" :value="`card:${c.id}`" />
                  <PayMark :kind="c.brand" :bank="c.bankCode || ''" />
                  <span class="grow">
                    <b class="nowrap">{{ cardTitle(c) }}</b>
                    <small>{{ cardSub(c) }}</small>
                  </span>
                  <span v-if="c.isDefault" class="pill">{{ t("Mặc định", "Default") }}</span>
                </label>
                <p class="cap">{{ t("Cách khác", "Other ways") }}</p>
              </template>

              <template v-for="m in methods" :key="m.id">
                <label class="opt">
                  <input v-model="choice" type="radio" name="method" :value="m.id" />
                  <PayMark :kind="m.mark" />
                  <span class="grow">
                    <b>{{ isEn ? m.nameEn : m.name }}</b>
                    <small>{{ isEn ? m.descEn : m.desc }}</small>
                  </span>
                </label>
                <div v-if="choice === m.id && m.card" class="more">
                  <p class="small muted">
                    <i class="fa-solid fa-lock" aria-hidden="true"></i>
                    {{
                      t(
                        "Bạn nhập số thẻ trên trang bảo mật của VNPay. 3 Miền không nhận và không lưu số thẻ của bạn.",
                        "You enter the card number on the VNPay secure page. We never receive it.",
                      )
                    }}
                  </p>
                  <label v-if="canSaveCard" class="save">
                    <input v-model="saveCard" type="checkbox" />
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
                  <p v-else-if="!authStore.isAuthenticated && cardsTokenOn" class="small">
                    <router-link :to="{ path: '/login', query: { redirect: route.fullPath } }">{{
                      t("Đăng nhập", "Sign in")
                    }}</router-link>
                    {{ t("để lưu thẻ và trả nhanh hơn lần sau.", "to save your card for faster checkout.") }}
                  </p>
                </div>
              </template>
            </div>

            <div v-if="payError" class="alert err" role="alert">
              <i class="fa-solid fa-triangle-exclamation"></i> <span>{{ payError }}</span>
            </div>

            <button class="btn pri lg block" type="button" :disabled="paying" @click="pay">
              <span v-if="paying" class="spinner-border spinner-border-sm"></span>
              {{ paying ? t("Đang mở trang thanh toán", "Opening payment page") : payLabel }}
            </button>
            <p class="small muted center fine">
              <i class="fa-solid fa-shield-halved"></i>
              {{
                t(
                  "Bấm nhiều lần cũng chỉ tạo một giao dịch. Link thanh toán có hiệu lực 15 phút.",
                  "Pressing twice still creates one payment. The link is valid for 15 minutes.",
                )
              }}
            </p>
          </div>

          <div class="box">
            <h4>{{ t("Nếu bạn cần hủy", "If you need to cancel") }}</h4>
            <ul class="pol">
              <li>
                <i class="fa-solid fa-circle-check ok-c"></i>
                {{ t("Hủy trước giờ đến hơn 24 giờ: hoàn lại toàn bộ tiền cọc.", "More than 24 hours before: full refund.") }}
              </li>
              <li>
                <i class="fa-solid fa-circle-xmark no-c"></i>
                {{
                  t(
                    "Hủy trong vòng 24 giờ hoặc không đến: nhà hàng giữ tiền cọc.",
                    "Within 24 hours or no-show: deposit is kept.",
                  )
                }}
              </li>
            </ul>
            <div class="alert info">
              <i class="fa-solid fa-building-columns"></i>
              <span>{{
                t(
                  "Muốn chuyển khoản ngân hàng? Dùng mã VietQR trong trang đơn đặt bàn, nhân viên sẽ xác nhận thủ công.",
                  "Prefer bank transfer? Use the VietQR code on your booking page.",
                )
              }}</span>
            </div>
          </div>
        </div>

        <article class="ticket sticky" :aria-label="t('Phiếu cọc', 'Deposit slip')">
          <div class="th">
            <span class="small">{{ t("Phiếu cọc giữ bàn", "Table deposit slip") }}</span>
            <h1>{{ money(reservation.depositAmount) }}</h1>
          </div>
          <div class="tb">
            <span class="kick">{{ t("Mã đặt bàn", "Booking code") }}</span>
            <div class="code">{{ reservation.reservationCode }}</div>
            <dl class="kv">
              <dt>{{ t("Khách", "Guest") }}</dt>
              <dd>{{ reservation.customerName }}</dd>
              <dt>{{ t("Giờ đến", "Arrival") }}</dt>
              <dd>{{ arrivalText }}</dd>
              <dt>{{ t("Số khách", "Guests") }}</dt>
              <dd>{{ reservation.guestsCount }} {{ t("người", "people") }}</dd>
              <template v-if="preOrderCount">
                <dt>{{ t("Món đặt trước", "Pre-ordered") }}</dt>
                <dd>{{ preOrderCount }} {{ t("món", "dishes") }}</dd>
              </template>
            </dl>
            <p class="small muted note">
              {{ t("Tiền cọc được trừ vào hóa đơn khi bạn dùng bữa.", "The deposit is deducted from your bill.") }}
            </p>
          </div>
        </article>
      </div>
    </template>
  </div>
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

const isGood = computed(() => ["paid", "free"].includes(blockedReason.value));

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
.pay-l {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 24px;
  align-items: start;
  padding-bottom: 60px;
}
.narrow {
  max-width: 480px;
  margin: 24px auto 60px;
}
.h {
  font-family: var(--fd);
  font-size: 28px;
  margin: 4px 0 8px;
}
.center {
  text-align: center;
}
.big-ic {
  font-size: 40px;
  color: var(--nghe);
  margin-bottom: 8px;
}
.ok-c {
  color: var(--la);
}
.no-c {
  color: var(--do);
}
.acts {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 16px;
}
.cap {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--mut);
  margin: 4px 0 8px;
}
.pill {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--son);
  color: #fff;
}
.nowrap {
  white-space: nowrap;
}
.more {
  margin: -4px 0 12px;
  padding: 12px 14px;
  border-radius: var(--r-md);
  background: var(--gao);
}
.more p {
  margin: 0;
}
.save {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-top: 10px;
  font-size: 14px;
  cursor: pointer;
}
.save input {
  accent-color: var(--son);
  width: 16px;
  height: 16px;
  margin-top: 3px;
}
.save small {
  display: block;
  color: var(--mut);
}
.fine {
  margin: 10px 0 0;
}
.pol {
  list-style: none;
  padding: 0;
  margin: 0 0 14px;
  display: grid;
  gap: 8px;
  font-size: 14px;
}
.pol i {
  margin-right: 6px;
}
.th .small {
  opacity: 0.9;
}
.th h1 {
  font-variant-numeric: tabular-nums;
}
.code {
  color: var(--son);
  margin-bottom: 14px;
}
.tb .kv {
  grid-template-columns: 110px 1fr;
}
.note {
  margin: 14px 0 0;
}
.sk-b {
  min-height: 320px;
  background: linear-gradient(90deg, #fff 0%, var(--gao) 50%, #fff 100%) 0 0 / 200% 100%;
  animation: sk 1.2s linear infinite;
}
@keyframes sk {
  to {
    background-position: -200% 0;
  }
}
@media (max-width: 960px) {
  .pay-l {
    grid-template-columns: 1fr;
  }
  .ticket {
    order: -1;
  }
}
</style>
