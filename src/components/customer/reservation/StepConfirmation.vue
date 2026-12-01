<template>
  <div class="step-panel">
    <h2 class="panel-title">{{ isEnglish ? "Check and confirm" : "Kiểm tra và xác nhận" }}</h2>
    <p class="confirm-line">{{ summarySentence }}</p>

    <div class="mb-4">
      <label class="field-label" for="rv-notes">
        {{ isEnglish ? "Anything we should know?" : "Quán cần lưu ý gì không?" }}
        <span class="optional">{{ isEnglish ? "(optional)" : "(không bắt buộc)" }}</span>
      </label>
      <textarea
        id="rv-notes"
        v-model="form.notes"
        rows="3"
        class="form-control"
        :placeholder="
          isEnglish
            ? 'Baby chair, birthday decorations, allergies, a window table…'
            : 'Ghế trẻ em, trang trí sinh nhật, dị ứng món, bàn gần cửa sổ…'
        "
      ></textarea>
    </div>

    <div class="mb-4">
      <label class="field-label" for="rv-voucher">{{ isEnglish ? "Voucher code" : "Mã giảm giá" }}</label>
      <div v-if="!appliedVoucher" class="voucher-row">
        <input
          id="rv-voucher"
          v-model="voucherInput"
          type="text"
          class="form-control voucher-input"
          :disabled="checkingVoucher"
          :aria-invalid="!!voucherError"
          :aria-describedby="voucherError ? 'rv-voucher-err' : undefined"
          autocomplete="off"
          @keyup.enter="handleApplyVoucher"
        />
        <button
          type="button"
          class="btn btn-outline-dark"
          :disabled="!voucherInput.trim() || checkingVoucher"
          @click="handleApplyVoucher"
        >
          <span v-if="checkingVoucher" class="spinner-border spinner-border-sm" aria-hidden="true"></span>
          <span v-else>{{ isEnglish ? "Apply" : "Áp dụng" }}</span>
        </button>
      </div>
      <div v-else class="voucher-on">
        <div>
          <strong>{{ appliedVoucher.code }}</strong>
          <span
            >{{ appliedVoucher.title }}, {{ isEnglish ? "saves" : "giảm" }}
            {{ (voucherDiscount || 0).toLocaleString("vi-VN") }}đ</span
          >
        </div>
        <button type="button" class="link-inline" @click="handleRemoveVoucher">
          {{ isEnglish ? "Remove" : "Bỏ mã" }}
        </button>
      </div>
      <small v-if="voucherError" id="rv-voucher-err" class="voucher-err" role="alert">{{ voucherError }}</small>
    </div>

    <dl class="bill">
      <div class="bill-row">
        <dt>{{ isEnglish ? "Table deposit" : "Cọc giữ bàn" }}</dt>
        <dd>{{ baseDeposit.toLocaleString("vi-VN") }}đ</dd>
      </div>
      <div v-if="preOrderTotal > 0" class="bill-row">
        <dt>{{ isEnglish ? "Pre-order deposit (50%)" : "Cọc món đặt trước (50%)" }}</dt>
        <dd>{{ (preOrderTotal * 0.5).toLocaleString("vi-VN") }}đ</dd>
      </div>
      <div v-if="voucherDiscount > 0" class="bill-row discount">
        <dt>{{ isEnglish ? "Voucher" : "Mã giảm giá" }} {{ appliedVoucher?.code }}</dt>
        <dd>−{{ voucherDiscount.toLocaleString("vi-VN") }}đ</dd>
      </div>
      <div class="bill-row total">
        <dt>{{ isEnglish ? "Deposit to pay now" : "Cọc cần chuyển khoản" }}</dt>
        <dd>{{ finalDeposit.toLocaleString("vi-VN") }}đ</dd>
      </div>
    </dl>
    <p class="bill-note">
      {{
        finalDeposit > 0
          ? isEnglish
            ? "You pay by VietQR on the next screen. The deposit comes off your final bill."
            : "Bạn chuyển khoản qua VietQR ở màn hình kế tiếp. Tiền cọc được trừ vào hóa đơn cuối."
          : isEnglish
            ? "No deposit needed for this booking."
            : "Đơn này không cần đặt cọc."
      }}
    </p>

    <div v-if="error" class="alert alert-danger py-2 px-3 small mb-4" role="alert">{{ error }}</div>

    <div class="panel-actions">
      <button type="button" @click="$emit('back')" class="btn btn-outline-dark">
        {{ isEnglish ? "Back" : "Quay lại" }}
      </button>
      <button type="button" @click="handleSubmit" :disabled="loading" class="btn btn-danger btn-lg px-4">
        <span v-if="loading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
        {{ isEnglish ? "Book this table" : "Đặt bàn" }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { vouchers, errorMessage } from "@/api";

// Form đặt bàn dùng chung giữa các bước: cha truyền bằng v-model:form
const form = defineModel("form", { type: Object, required: true });

const props = defineProps({
  tables: {
    type: Array,
    default: () => [],
  },
  preOrders: {
    type: Object,
    default: () => ({}),
  },
  dishes: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: "",
  },
  isEnglish: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["back", "submit", "apply-voucher"]);

const voucherInput = ref("");
const appliedVoucher = ref(null);
const voucherDiscount = ref(0);
const voucherError = ref("");
const checkingVoucher = ref(false);

const selectedTables = computed(() => {
  const ids = new Set(form.value.tableIds || []);
  return props.tables.filter((t) => ids.has(t.id));
});

// Một câu tóm tắt để khách đọc lại trước khi bấm đặt
const summarySentence = computed(() => {
  const en = props.isEnglish;
  const t = selectedTables.value[0];
  const d = form.value.startAt ? new Date(form.value.startAt) : null;
  const when =
    d && !Number.isNaN(d.getTime())
      ? `${d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}, ${d.toLocaleDateString(en ? "en-GB" : "vi-VN", { weekday: "long", day: "numeric", month: "numeric" })}`
      : "";
  const table = t ? `${en ? "Table" : "Bàn"} ${t.tableNumber}` : en ? "A table" : "Một bàn";
  return en
    ? `${table} at ${when}, for ${form.value.guestsCount} guests, booked by ${form.value.customerName}.`
    : `${table} lúc ${when}, cho ${form.value.guestsCount} người, đặt bởi ${form.value.customerName}.`;
});

const preOrderTotal = computed(() => {
  let total = 0;
  for (const [dishId, qty] of Object.entries(props.preOrders)) {
    if (qty > 0) {
      const dish = props.dishes.find((d) => d.id === dishId);
      if (dish) total += dish.price * qty;
    }
  }
  return total;
});

const baseDeposit = computed(() => {
  return form.value.guestsCount >= 4 || preOrderTotal.value > 0 ? 100000 : 0;
});

const totalDepositRaw = computed(() => {
  return Math.round(preOrderTotal.value * 0.5) + baseDeposit.value;
});

const finalDeposit = computed(() => {
  return Math.max(0, totalDepositRaw.value - voucherDiscount.value);
});

const handleApplyVoucher = async () => {
  const code = voucherInput.value.trim().toUpperCase();
  if (!code) return;

  voucherError.value = "";
  checkingVoucher.value = true;
  try {
    const orderValue = preOrderTotal.value > 0 ? preOrderTotal.value : totalDepositRaw.value;
    const { data } = await vouchers.validate(code, orderValue);
    appliedVoucher.value = data.voucher;
    voucherDiscount.value = data.discount || 0;
    emit("apply-voucher", {
      voucherCode: appliedVoucher.value.code,
      voucherDiscount: voucherDiscount.value,
    });
  } catch (err) {
    voucherError.value =
      errorMessage(err) || (props.isEnglish ? "Invalid promo code" : "Mã giảm giá không hợp lệ hoặc đã hết hạn");
  } finally {
    checkingVoucher.value = false;
  }
};

const handleRemoveVoucher = () => {
  appliedVoucher.value = null;
  voucherDiscount.value = 0;
  voucherError.value = "";
  voucherInput.value = "";
  emit("apply-voucher", {
    voucherCode: null,
    voucherDiscount: 0,
  });
};

const handleSubmit = () => {
  emit("submit", {
    voucherCode: appliedVoucher.value?.code || null,
    voucherDiscount: voucherDiscount.value,
  });
};
</script>

<style scoped>
.confirm-line {
  font-size: 1.0625rem;
  color: var(--cham);
  background: var(--suong);
  border-left: 4px solid var(--cham);
  border-radius: var(--r-sm);
  padding: 0.75rem 1rem;
  margin: 0 0 1.5rem;
}
.optional {
  font-weight: 400;
  color: var(--muted);
}
.voucher-row .btn {
  white-space: nowrap;
  flex-shrink: 0;
}
.voucher-row {
  display: flex;
  gap: 0.5rem;
  max-width: 420px;
}
.voucher-input {
  text-transform: uppercase;
  font-weight: 600;
}
.voucher-on {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  max-width: 420px;
  padding: 0.6rem 0.85rem;
  border: 1px solid var(--mien-nam);
  background: #ecf5ef;
  border-radius: var(--r-sm);
  font-size: 0.9375rem;
}
.voucher-on strong {
  color: var(--mien-nam);
  margin-right: 0.4rem;
}
.voucher-on span {
  color: var(--cham);
}
.voucher-err {
  display: block;
  margin-top: 0.35rem;
  color: var(--cua-dark);
  font-size: 0.875rem;
}
.link-inline {
  border: 0;
  background: none;
  padding: 0;
  color: var(--cua);
  font-weight: 600;
  font-size: 0.875rem;
  text-decoration: underline;
  text-underline-offset: 3px;
  white-space: nowrap;
}

.bill {
  margin: 0;
  max-width: 420px;
}
.bill-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.4rem 0;
  font-size: 0.9375rem;
}
.bill-row dt {
  font-weight: 400;
  color: var(--muted);
}
.bill-row dd {
  margin: 0;
  color: var(--cham);
  font-variant-numeric: tabular-nums;
}
.bill-row.discount dt,
.bill-row.discount dd {
  color: var(--mien-nam);
  font-weight: 600;
}
.bill-row.total {
  border-top: 2px solid var(--cham);
  margin-top: 0.35rem;
  padding-top: 0.6rem;
}
.bill-row.total dt {
  color: var(--cham);
  font-weight: 700;
}
.bill-row.total dd {
  color: var(--cua);
  font-weight: 700;
  font-size: 1.25rem;
}
.bill-note {
  max-width: 420px;
  font-size: 0.875rem;
  color: var(--muted);
  margin: 0.35rem 0 1.5rem;
}
</style>
