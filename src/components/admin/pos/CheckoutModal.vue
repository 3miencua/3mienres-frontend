<template>
  <div
    class="modal d-block pos-backdrop"
    tabindex="-1"
    role="dialog"
    aria-modal="true"
    aria-labelledby="pay-title"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-dialog-centered">
      <form class="modal-content pay" @submit.prevent="submit">
        <header class="pay-head">
          <div>
            <h2 id="pay-title" class="sign pay-title">Thanh toán bàn {{ tableNumbers }}</h2>
            <p class="pay-sub">{{ session.customerName || "Khách tại quán" }}, {{ session.actualGuestsCount || 1 }} người</p>
          </div>
          <button type="button" class="btn-close" aria-label="Đóng" @click="$emit('close')"></button>
        </header>

        <div class="pay-body">
          <fieldset class="mb-4">
            <legend class="field-label">Khách trả bằng</legend>
            <div class="methods">
              <label v-for="m in methods" :key="m.value" class="method" :class="{ on: form.paymentMethod === m.value }">
                <input v-model="form.paymentMethod" type="radio" name="pay-method" :value="m.value" class="visually-hidden" />
                <i :class="m.icon" aria-hidden="true"></i>
                <span>{{ m.label }}</span>
              </label>
            </div>
            <p v-if="isOnline" class="pay-hint">Hệ thống sẽ chuyển sang trang {{ methodLabel }} để khách quét mã.</p>
          </fieldset>

          <div class="row g-3 mb-3">
            <div class="col-sm-6">
              <label class="field-label" for="pay-voucher">Mã giảm giá</label>
              <input
                id="pay-voucher"
                v-model="form.voucherCode"
                type="text"
                class="form-control text-uppercase"
                autocomplete="off"
              />
            </div>
            <div class="col-sm-6">
              <label class="field-label" for="pay-discount">Giảm thêm (đồng)</label>
              <input
                id="pay-discount"
                v-model.number="form.discountAmount"
                type="number"
                min="0"
                step="1000"
                inputmode="numeric"
                class="form-control"
              />
            </div>
          </div>

          <div class="mb-2">
            <span id="pay-vat-label" class="field-label">Thuế VAT</span>
            <div class="chip-row" role="radiogroup" aria-labelledby="pay-vat-label">
              <button
                v-for="v in vatOptions"
                :key="v"
                type="button"
                role="radio"
                class="chip"
                :class="{ active: form.taxPercent === v }"
                :aria-checked="form.taxPercent === v"
                @click="form.taxPercent = v"
              >
                {{ v === 0 ? "Không tính" : `${v}%` }}
              </button>
            </div>
          </div>

          <div v-if="error" class="alert alert-danger py-2 px-3 small mt-3 mb-0" role="alert">{{ error }}</div>
        </div>

        <footer class="pay-foot">
          <button type="button" class="btn btn-outline-dark" @click="$emit('close')">Đóng</button>
          <button type="submit" class="btn btn-dark btn-lg" :disabled="submitting">
            <span v-if="submitting" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
            {{ isOnline ? `Tạo mã ${methodLabel}` : "Thu tiền và trả bàn" }}
          </button>
        </footer>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed, ref, watch } from "vue";

const props = defineProps({
  session: {
    type: Object,
    required: true,
  },
  error: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["close", "submit"]);

const methods = [
  { value: "CASH", label: "Tiền mặt", icon: "fa-solid fa-money-bill-wave" },
  { value: "BANK_TRANSFER", label: "Chuyển khoản", icon: "fa-solid fa-building-columns" },
  { value: "CARD", label: "Quẹt thẻ", icon: "fa-solid fa-credit-card" },
  { value: "MOMO", label: "MoMo", icon: "fa-solid fa-wallet" },
  { value: "VNPAY", label: "VNPay", icon: "fa-solid fa-qrcode" },
];

const vatOptions = [0, 8, 10];

const form = reactive({
  paymentMethod: "CASH",
  voucherCode: "",
  discountAmount: 0,
  taxPercent: 8,
});

const submitting = ref(false);

const isOnline = computed(() => ["MOMO", "VNPAY"].includes(form.paymentMethod));
const methodLabel = computed(() => methods.find((m) => m.value === form.paymentMethod)?.label || "");

const submit = () => {
  if (submitting.value) return;
  submitting.value = true;
  emit("submit", form);
};

// Có lỗi trả về thì cho bấm lại
watch(
  () => props.error,
  (v) => {
    if (v) submitting.value = false;
  },
);

const tableNumbers = computed(() => {
  const tables = props.session?.tables || [];
  return (
    tables
      .filter(Boolean)
      .map((t) => t.tableNumber || t)
      .join(" + ") || "?"
  );
});
</script>

<style scoped>
.pos-backdrop {
  background: rgba(16, 24, 42, 0.55);
}
.pay {
  border: 0;
  border-radius: var(--r-lg);
  overflow: hidden;
  background: var(--vo-so);
}
.pay-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.1rem 1.5rem;
  border-bottom: 2px solid var(--cham);
}
.pay-title {
  font-size: 1.75rem;
  line-height: 1;
  color: var(--cham);
  margin: 0;
}
.pay-sub {
  margin: 0.35rem 0 0;
  color: var(--muted);
}
.pay-body {
  padding: 1.25rem 1.5rem;
}
fieldset {
  border: 0;
  padding: 0;
  margin: 0;
}
legend {
  float: none;
}

.methods {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.5rem;
}
.method {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-height: 76px;
  padding: 0.5rem;
  border: 2px solid var(--line);
  border-radius: var(--r-sm);
  background: var(--vo-so);
  color: var(--cham);
  font-weight: 600;
  font-size: 0.875rem;
  line-height: 1.2;
  cursor: pointer;
  text-align: center;
}
.method i {
  font-size: 1.25rem;
  color: var(--muted);
}
.method:hover {
  border-color: var(--cham);
}
.method.on {
  border-color: var(--cham);
  background: var(--cham);
  color: #fff;
}
.method.on i {
  color: #fff;
}
.method:focus-within {
  outline: 3px solid var(--cua);
  outline-offset: 2px;
}
.pay-hint {
  margin: 0.5rem 0 0;
  font-size: 0.875rem;
  color: var(--muted);
}

.pay-foot {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem;
  padding: 1rem 1.5rem 1.25rem;
  border-top: 1px solid var(--line);
}
.pay-foot .btn {
  min-height: 48px;
  font-weight: 700;
}
@media (max-width: 575.98px) {
  .methods {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .pay-head,
  .pay-body,
  .pay-foot {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}
</style>
