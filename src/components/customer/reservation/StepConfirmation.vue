<template>
  <div>
    <div class="box tint">
      <span class="kick">{{ isEnglish ? "Please check" : "Kiểm tra lại" }}</span>
      <p class="sent">{{ summarySentence }}</p>
      <button type="button" class="lnk" @click="$emit('back')">
        <i class="fa-solid fa-pen"></i> {{ isEnglish ? "Edit" : "Sửa" }}
      </button>
    </div>

    <div class="box">
      <h4>{{ isEnglish ? "Notes for the restaurant" : "Ghi chú cho nhà hàng" }}</h4>
      <div class="fld">
        <textarea
          v-model="form.notes"
          rows="3"
          :aria-label="isEnglish ? 'Notes' : 'Ghi chú'"
          :placeholder="isEnglish ? 'Allergies, baby chair, birthday cake…' : 'Dị ứng, ghế trẻ em, bánh sinh nhật…'"
        ></textarea>
      </div>
    </div>

    <div class="box">
      <h4>{{ isEnglish ? "Promo code" : "Mã giảm giá" }}</h4>
      <div v-if="appliedVoucher" class="alert ok vch">
        <i class="fa-solid fa-ticket"></i>
        <span>
          <b>{{ appliedVoucher.code }}</b> · −{{ voucherDiscount.toLocaleString("vi-VN") }}đ
        </span>
        <button type="button" class="lnk" @click="handleRemoveVoucher">{{ isEnglish ? "Remove" : "Bỏ mã" }}</button>
      </div>
      <form v-else class="vrow" @submit.prevent="handleApplyVoucher">
        <input
          v-model="voucherInput"
          type="text"
          :aria-label="isEnglish ? 'Promo code' : 'Mã giảm giá'"
          :placeholder="isEnglish ? 'Enter code' : 'Nhập mã'"
          autocapitalize="characters"
        />
        <button type="submit" class="btn ghost" :disabled="checkingVoucher || !voucherInput.trim()">
          <span v-if="checkingVoucher" class="spinner-border spinner-border-sm"></span>
          <template v-else>{{ isEnglish ? "Apply" : "Áp dụng" }}</template>
        </button>
      </form>
      <p v-if="voucherError" class="v-err" role="alert">{{ voucherError }}</p>
    </div>

    <div class="box sum">
      <span class="kick">{{ isEnglish ? "Deposit" : "Tiền cọc" }}</span>
      <div v-if="preOrderTotal > 0" class="r">
        <span>{{ isEnglish ? "Pre-order (50%)" : "Món đặt trước (50%)" }}</span>
        <b>{{ Math.round(preOrderTotal * 0.5).toLocaleString("vi-VN") }}đ</b>
      </div>
      <div v-if="baseDeposit > 0" class="r">
        <span>{{ isEnglish ? "Table hold" : "Giữ bàn" }}</span>
        <b>{{ baseDeposit.toLocaleString("vi-VN") }}đ</b>
      </div>
      <div v-if="voucherDiscount > 0" class="r">
        <span>{{ isEnglish ? "Promo" : "Giảm giá" }}</span>
        <b class="disc">−{{ voucherDiscount.toLocaleString("vi-VN") }}đ</b>
      </div>
      <div class="r t">
        <span>{{ isEnglish ? "Pay now" : "Cần cọc" }}</span>
        <b>{{ finalDeposit > 0 ? finalDeposit.toLocaleString("vi-VN") + "đ" : isEnglish ? "Free" : "Miễn phí" }}</b>
      </div>
      <p class="small muted note">
        {{
          finalDeposit > 0
            ? isEnglish
              ? "The deposit is deducted from your bill. Pay by bank transfer after booking."
              : "Tiền cọc được trừ vào hóa đơn. Chuyển khoản sau khi đặt."
            : isEnglish
              ? "No deposit needed for this booking."
              : "Đặt bàn này không cần cọc."
        }}
      </p>
    </div>

    <div v-if="error" class="alert err" role="alert">
      <i class="fa-solid fa-circle-exclamation"></i> <span>{{ error }}</span>
    </div>

    <div class="bk-act">
      <button type="button" class="btn ghost" :disabled="loading" @click="$emit('back')">
        <i class="fa-solid fa-arrow-left"></i> {{ isEnglish ? "Back" : "Quay lại" }}
      </button>
      <button type="button" class="btn pri lg" :disabled="loading" @click="handleSubmit">
        <span v-if="loading" class="spinner-border spinner-border-sm"></span>
        <i v-else class="fa-solid fa-check"></i>
        {{ isEnglish ? "Confirm booking" : "Xác nhận đặt bàn" }}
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
.sent {
  font-family: var(--fd);
  font-size: 20px;
  line-height: 1.4;
  margin: 4px 0 8px;
}
.lnk {
  border: 0;
  background: none;
  padding: 0;
  color: var(--son);
  font-weight: 700;
  font-size: 14px;
}
.lnk:hover {
  text-decoration: underline;
}
.fld textarea {
  width: 100%;
  resize: vertical;
}
.vrow {
  display: flex;
  gap: 8px;
}
.vrow input {
  flex: 1;
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  border: 1.5px solid var(--line);
  border-radius: var(--r-sm);
  font: inherit;
  text-transform: uppercase;
}
.vrow input:focus {
  outline: none;
  border-color: var(--son);
}
.vch {
  margin: 0;
  align-items: center;
}
.vch span {
  flex: 1;
}
.v-err {
  color: var(--do);
  font-size: 13px;
  margin: 8px 0 0;
}
.disc {
  color: var(--la);
}
.note {
  margin: 10px 0 0;
}
</style>
