<template>
  <section class="cards-panel">
    <header class="cp-head">
      <h2>{{ t("Phương thức thanh toán", "Payment methods") }}</h2>
      <p>
        {{
          t(
            "Thẻ đã lưu để trả cọc đặt bàn nhanh hơn. Số thẻ do VNPay giữ, 3 Miền chỉ biết 4 số cuối.",
            "Cards saved for faster deposits. VNPay keeps the card number, we only see the last 4 digits.",
          )
        }}
      </p>
    </header>

    <div v-if="store.loading && !store.loaded" class="cp-skeleton" aria-busy="true"></div>

    <!-- Dịch vụ lưu thẻ chưa bật (chưa đăng ký VNPay Token) -->
    <div v-else-if="!store.tokenEnabled" class="cp-off">
      <i class="fa-regular fa-credit-card" aria-hidden="true"></i>
      <div>
        <strong>{{ t("Chưa lưu được thẻ", "Card saving is not available yet") }}</strong>
        <p>
          {{
            t(
              "Bạn vẫn trả cọc online bằng QR, thẻ ATM, thẻ quốc tế hoặc MoMo ở bước thanh toán.",
              "You can still pay deposits with QR, ATM card, international card or MoMo at checkout.",
            )
          }}
        </p>
      </div>
    </div>

    <template v-else>
      <!-- Thẻ mặc định: hiện như một tấm thẻ thật -->
      <div v-if="primary" class="cp-primary">
        <div class="lacquer" :class="`lq-${primary.brand.toLowerCase()}`">
          <div class="lq-top">
            <span class="lq-brand">{{ brandName(primary) }}</span>
            <PayMark :kind="primary.brand" :bank="primary.bankCode || ''" />
          </div>
          <p class="lq-number">
            <span>••••</span><span>••••</span><span>••••</span><span>{{ primary.last4 }}</span>
          </p>
          <div class="lq-bottom">
            <span>{{
              primary.cardType === "DOMESTIC" ? t("Thẻ nội địa", "Domestic card") : t("Thẻ quốc tế", "International card")
            }}</span>
            <span v-if="primary.tokenExpiresAt">{{ t("Lưu đến", "Saved until") }} {{ monthYear(primary.tokenExpiresAt) }}</span>
          </div>
        </div>
        <div class="cp-primary-side">
          <span class="badge-default">{{ t("Thẻ mặc định", "Default card") }}</span>
          <p>
            {{
              t(
                "Được chọn sẵn khi bạn trả cọc. Bạn vẫn đổi được sang cách khác trước khi trả.",
                "Pre-selected when you pay a deposit. You can still pick another way.",
              )
            }}
          </p>
          <template v-if="confirmId === primary.id">
            <p class="confirm-text">{{ t("Xóa thẻ", "Remove card") }} {{ brandName(primary) }} {{ primary.last4 }}?</p>
            <div class="cp-actions">
              <button class="btn-danger-soft" :disabled="busyId === primary.id" @click="remove(primary)">
                {{ t("Xóa thẻ", "Remove card") }}
              </button>
              <button class="btn-ghost" @click="confirmId = ''">{{ t("Giữ lại", "Keep it") }}</button>
            </div>
          </template>
          <button v-else class="btn-link-danger" @click="confirmId = primary.id">
            {{ t("Xóa thẻ này", "Remove this card") }}
          </button>
        </div>
      </div>

      <!-- Các thẻ khác -->
      <ul v-if="others.length" class="cp-list">
        <li v-for="c in others" :key="c.id" class="cp-row">
          <PayMark :kind="c.brand" :bank="c.bankCode || ''" />
          <span class="cp-row-text">
            <strong>{{ brandName(c) }} •••• {{ c.last4 }}</strong>
            <small>{{
              c.tokenExpiresAt
                ? `${t("Lưu đến", "Saved until")} ${monthYear(c.tokenExpiresAt)}`
                : c.cardType === "DOMESTIC"
                  ? t("Thẻ nội địa", "Domestic card")
                  : t("Thẻ quốc tế", "International card")
            }}</small>
          </span>
          <template v-if="confirmId === c.id">
            <span class="confirm-text">{{ t("Xóa thẻ này?", "Remove this card?") }}</span>
            <button class="btn-danger-soft" :disabled="busyId === c.id" @click="remove(c)">{{ t("Xóa", "Remove") }}</button>
            <button class="btn-ghost" @click="confirmId = ''">{{ t("Giữ lại", "Keep") }}</button>
          </template>
          <template v-else>
            <button class="btn-ghost" :disabled="busyId === c.id" @click="makeDefault(c)">
              {{ t("Đặt làm mặc định", "Make default") }}
            </button>
            <button class="btn-icon" :aria-label="t('Xóa thẻ', 'Remove card')" @click="confirmId = c.id">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </template>
        </li>
      </ul>

      <p v-if="!store.cards.length" class="cp-empty">
        {{
          t(
            'Bạn chưa lưu thẻ nào. Thêm thẻ ở dưới, hoặc tick "Lưu thẻ này cho lần sau" khi trả cọc.',
            'No saved cards yet. Add one below, or tick "Save this card" when paying.',
          )
        }}
      </p>

      <div class="cp-add">
        <button class="btn-add" :disabled="adding !== '' || atLimit" @click="add('DOMESTIC')">
          <span v-if="adding === 'DOMESTIC'" class="spinner-border spinner-border-sm"></span>
          <i v-else class="fa-solid fa-plus"></i>
          {{ t("Thêm thẻ ATM nội địa", "Add domestic ATM card") }}
        </button>
        <button class="btn-add" :disabled="adding !== '' || atLimit" @click="add('INTERNATIONAL')">
          <span v-if="adding === 'INTERNATIONAL'" class="spinner-border spinner-border-sm"></span>
          <i v-else class="fa-solid fa-plus"></i>
          {{ t("Thêm thẻ Visa, Mastercard, JCB", "Add Visa, Mastercard, JCB") }}
        </button>
      </div>
      <p class="cp-fine">
        <template v-if="atLimit">{{
          t(
            "Bạn đã lưu tối đa 5 thẻ. Xóa bớt một thẻ để thêm thẻ mới.",
            "You have saved the maximum of 5 cards. Remove one to add another.",
          )
        }}</template>
        <template v-else>{{
          t(
            "Bạn sẽ được đưa sang trang VNPay để nhập thẻ, không bị trừ tiền.",
            "You will enter the card on the VNPay page. You will not be charged.",
          )
        }}</template>
      </p>
    </template>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { usePaymentMethodStore } from "../../../stores/paymentMethodStore";
import { useLangStore } from "../../../stores/langStore";
import { toast } from "../../../composables/useToast";
import PayMark from "./PayMark.vue";

const store = usePaymentMethodStore();
const langStore = useLangStore();
const route = useRoute();
const router = useRouter();
const t = (vi, en) => (langStore.isEnglish ? en : vi);

const confirmId = ref("");
const busyId = ref("");
const adding = ref("");

const primary = computed(() => store.defaultCard);
const others = computed(() => store.cards.filter((c) => !primary.value || c.id !== primary.value.id));
const atLimit = computed(() => store.cards.length >= 5);

const names = { VISA: "Visa", MASTERCARD: "Mastercard", JCB: "JCB", AMEX: "Amex", CARD: "Thẻ" };
const brandName = (c) => (c.brand === "ATM" ? `${t("Thẻ", "Card")} ${c.bankCode || "ATM"}` : names[c.brand] || t("Thẻ", "Card"));
const monthYear = (d) => {
  const x = new Date(d);
  return `${String(x.getMonth() + 1).padStart(2, "0")}/${x.getFullYear()}`;
};

async function add(cardType) {
  adding.value = cardType;
  try {
    window.location.assign(await store.startAddCard(cardType));
  } catch (e) {
    toast.error(e.message);
    adding.value = "";
  }
}

async function remove(c) {
  busyId.value = c.id;
  try {
    await store.removeCard(c.id);
    toast.success(t("Đã xóa thẻ", "Card removed"));
    confirmId.value = "";
  } catch (e) {
    toast.error(e.message);
  } finally {
    busyId.value = "";
  }
}

async function makeDefault(c) {
  busyId.value = c.id;
  try {
    await store.setDefault(c.id);
    toast.success(t("Đã đổi thẻ mặc định", "Default card changed"));
  } catch (e) {
    toast.error(e.message);
  } finally {
    busyId.value = "";
  }
}

onMounted(async () => {
  await store.fetchCards();
  // VNPay đưa khách về đây sau khi lưu thẻ
  const result = route.query.card;
  if (result) {
    const msg = {
      added: [true, t("Đã lưu thẻ", "Card saved")],
      cancelled: [false, t("Bạn đã hủy, chưa có thẻ nào được lưu", "Cancelled, no card was saved")],
      invalid: [false, t("Kết quả từ VNPay không hợp lệ, thẻ chưa được lưu", "Invalid response from VNPay, card not saved")],
      failed: [false, t("Chưa lưu được thẻ, bạn thử lại nhé", "Could not save the card, please try again")],
    }[result];
    if (msg) (msg[0] ? toast.success : toast.error)(msg[1]);
    const query = { ...route.query };
    delete query.card;
    router.replace({ query });
  }
});
</script>

<style scoped>
.cards-panel {
  font-family: var(--f);
  color: var(--muc);
}
.cp-head {
  border-bottom: 1px solid var(--line);
  padding-bottom: 14px;
  margin-bottom: 22px;
}
.cp-head h2 {
  font-family: var(--fd);
  font-weight: 700;
  font-size: 1.45rem;
  margin: 0 0 4px;
}
.cp-head p {
  color: var(--mut);
  margin: 0;
  font-size: 0.92rem;
  max-width: 60ch;
  line-height: 1.55;
}

.cp-skeleton {
  height: 190px;
  border-radius: var(--r-md);
  background: var(--do);
  animation: sk 1.2s ease-in-out infinite alternate;
}
@keyframes sk {
  to {
    opacity: 0.55;
  }
}

.cp-off {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  background: var(--gao);
  border: 1px dashed var(--line);
  border-radius: var(--r-md);
  padding: 20px;
}
.cp-off > i {
  font-size: 1.6rem;
  color: var(--mut);
  margin-top: 2px;
}
.cp-off p {
  color: var(--mut);
  margin: 4px 0 0;
  font-size: 0.92rem;
  line-height: 1.5;
}

/* Thẻ mặc định: tấm sơn mài, nền mực, viền son, hoa văn sóng nước chìm */
.cp-primary {
  display: grid;
  grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
  gap: 28px;
  align-items: center;
  margin-bottom: 26px;
}
.lacquer {
  position: relative;
  aspect-ratio: 1.586;
  border-radius: 14px;
  padding: 20px 22px;
  color: var(--gao);
  overflow: hidden;
  isolation: isolate;
  background:
    radial-gradient(120% 90% at 100% 0%, rgba(179, 38, 30, 0.55), transparent 60%),
    linear-gradient(160deg, #3a281c, var(--muc) 60%);
  box-shadow:
    0 22px 40px -26px rgba(43, 29, 20, 0.8),
    inset 0 0 0 1px rgba(227, 167, 47, 0.25);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.lacquer::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  opacity: 0.12;
  background: repeating-radial-gradient(circle at 0 100%, transparent 0 14px, var(--nghe) 14px 15px);
}
.lq-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.lq-brand {
  font-family: var(--fd);
  font-weight: 700;
  font-size: 1.15rem;
}
.lq-number {
  display: flex;
  gap: 14px;
  margin: 0;
  font-size: 1.15rem;
  letter-spacing: 0.08em;
  font-variant-numeric: tabular-nums;
}
.lq-number span:last-child {
  font-weight: 700;
}
.lq-bottom {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: rgba(251, 246, 236, 0.75);
}
.cp-primary-side p {
  color: var(--mut);
  font-size: 0.92rem;
  line-height: 1.55;
  margin: 10px 0 12px;
}
.cp-primary-side .confirm-text {
  color: var(--muc);
  font-weight: 600;
  margin-bottom: 8px;
}

.badge-default {
  display: inline-block;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--la);
  background: #e7efe2;
  border-radius: 999px;
  padding: 3px 12px;
}

.cp-list {
  list-style: none;
  padding: 0;
  margin: 0 0 20px;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: #fff;
}
.cp-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  flex-wrap: wrap;
}
.cp-row + .cp-row {
  border-top: 1px solid var(--line);
}
.cp-row-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 160px;
}
.cp-row-text small {
  color: var(--mut);
}
.cp-row .confirm-text {
  font-weight: 600;
  font-size: 0.92rem;
}

.cp-empty {
  color: var(--mut);
  background: var(--gao);
  border-radius: var(--r-md);
  padding: 16px 18px;
  margin-bottom: 18px;
  line-height: 1.5;
}

.cp-add {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.btn-add {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #fff;
  color: var(--muc);
  border: 1.5px dashed var(--gom);
  border-radius: var(--r-md);
  padding: 12px 16px;
  font-weight: 600;
  transition:
    border-color 0.15s,
    color 0.15s;
}
.btn-add:hover:not(:disabled) {
  border-color: var(--son);
  color: var(--son);
}
.btn-add:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.cp-fine {
  color: var(--mut);
  font-size: 0.85rem;
  margin: 10px 0 0;
}

.cp-actions {
  display: flex;
  gap: 8px;
}
.btn-ghost {
  background: transparent;
  border: 1px solid var(--line);
  color: var(--muc);
  border-radius: 999px;
  padding: 6px 14px;
  font-size: 0.88rem;
  font-weight: 600;
}
.btn-ghost:hover:not(:disabled) {
  border-color: var(--muc);
}
.btn-danger-soft {
  background: var(--son);
  color: #fff;
  border: 0;
  border-radius: 999px;
  padding: 6px 14px;
  font-size: 0.88rem;
  font-weight: 600;
}
.btn-danger-soft:hover:not(:disabled) {
  background: var(--son-d);
}
.btn-link-danger {
  background: none;
  border: 0;
  padding: 0;
  color: var(--son);
  font-weight: 600;
  font-size: 0.92rem;
}
.btn-link-danger:hover {
  text-decoration: underline;
}
.btn-icon {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid transparent;
  background: transparent;
  color: var(--mut);
}
.btn-icon:hover {
  color: var(--son);
  border-color: var(--line);
}
.cards-panel button:focus-visible {
  outline: 3px solid var(--nghe);
  outline-offset: 2px;
}

@media (max-width: 720px) {
  .cp-primary {
    grid-template-columns: 1fr;
    gap: 18px;
  }
  .lacquer {
    max-width: 360px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cp-skeleton {
    animation: none;
  }
}
</style>
