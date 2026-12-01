<template>
  <div class="resv-page">
    <div class="container">
      <header class="resv-head">
        <h1 class="sign resv-title">{{ langStore.isEnglish ? "Book a table" : "Đặt bàn" }}</h1>
        <p class="resv-lede">
          {{
            langStore.isEnglish
              ? "Pick a time and a table, pre-order if you like. We hold the table for 15 minutes after your arrival time."
              : "Chọn giờ, chọn bàn, đặt món trước nếu muốn. Quán giữ bàn 15 phút sau giờ hẹn."
          }}
          <a href="tel:19001234" class="resv-phone">{{ langStore.isEnglish ? "Or call 1900 1234" : "Hoặc gọi 1900 1234" }}</a>
        </p>
      </header>

      <!-- Chưa đăng nhập -->
      <section v-if="!authStore.isAuthenticated" class="resv-gate">
        <h2 class="gate-title">{{ langStore.isEnglish ? "Sign in to book online" : "Đăng nhập để đặt bàn online" }}</h2>
        <p class="gate-text">
          {{
            langStore.isEnglish
              ? "Your booking, deposit and check-in code are kept in your account so you can find them later."
              : "Đơn đặt bàn, tiền cọc và mã check-in được lưu trong tài khoản để bạn tra lại khi cần."
          }}
        </p>
        <div class="gate-actions">
          <router-link to="/login?redirect=/dat-ban" class="btn btn-danger btn-lg px-4">
            {{ langStore.isEnglish ? "Sign in" : "Đăng nhập" }}
          </router-link>
          <router-link to="/register" class="btn btn-outline-dark btn-lg px-4">
            {{ langStore.isEnglish ? "Create an account" : "Tạo tài khoản" }}
          </router-link>
        </div>
        <p class="gate-alt">
          {{ langStore.isEnglish ? "Prefer not to sign up? Call" : "Không muốn tạo tài khoản? Gọi" }}
          <a href="tel:19001234">1900 1234</a>
          {{ langStore.isEnglish ? "and we will book for you." : "để quán đặt giúp." }}
        </p>
      </section>

      <!-- Đặt thành công -->
      <ReservationSuccessBox
        v-else-if="successData"
        :success-data="successData"
        :is-english="langStore.isEnglish"
        @demo-deposit="handleDemoDepositSuccess"
        @reset="resetForm"
      />

      <!-- Các bước đặt bàn -->
      <div v-else>
        <ol class="steps" :aria-label="langStore.isEnglish ? 'Booking steps' : 'Các bước đặt bàn'">
          <li v-for="s in steps" :key="s.n" :class="['step', { current: currentStep === s.n, done: currentStep > s.n }]">
            <button
              type="button"
              class="step-btn"
              :aria-current="currentStep === s.n ? 'step' : undefined"
              @click="goToStep(s.n)"
            >
              <span class="step-num">
                <i v-if="currentStep > s.n" class="fa-solid fa-check" aria-hidden="true"></i>
                <template v-else>{{ s.n }}</template>
              </span>
              <span class="step-label">{{ langStore.isEnglish ? s.en : s.vi }}</span>
            </button>
          </li>
        </ol>

        <div class="resv-layout">
          <div class="resv-panel">
            <StepContactInfo
              v-if="currentStep === 1"
              v-model:form="form"
              :error="stepError"
              :is-english="langStore.isEnglish"
              @next="validateAndNext(1)"
            />

            <StepTableSelect
              v-else-if="currentStep === 2"
              v-model:form="form"
              :tables="tableStore.tables"
              :areas="tableStore.areas"
              :occupied-table-ids="occupiedTableIds"
              :loading-tables="loadingOccupied"
              :error="stepError"
              :is-english="langStore.isEnglish"
              @time-change="fetchOccupiedTables"
              @select-table="handleTableSelect"
              @back="currentStep = 1"
              @next="validateAndNext(2)"
            />

            <StepPreOrder
              v-else-if="currentStep === 3"
              :dishes="menuStore.dishes"
              :pre-orders="form.preOrders"
              :guests-count="form.guestsCount"
              :is-english="langStore.isEnglish"
              @update-qty="updatePreOrderQuantity"
              @remove-dish="removePreOrderDish"
              @back="currentStep = 2"
              @next="currentStep = 4"
            />

            <StepConfirmation
              v-else-if="currentStep === 4"
              v-model:form="form"
              :tables="tableStore.tables"
              :pre-orders="form.preOrders"
              :dishes="menuStore.dishes"
              :loading="reservationStore.loading"
              :error="stepError"
              :is-english="langStore.isEnglish"
              @back="currentStep = 3"
              @submit="handleSubmitReservation"
            />
          </div>

          <ReservationTicket
            class="resv-ticket"
            :form="form"
            :table="selectedTable"
            :items="preOrderItems"
            :deposit="estimatedDeposit"
            :is-english="langStore.isEnglish"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useAuthStore } from "../../stores/authStore";
import { useTableStore } from "../../stores/tableStore";
import { useMenuStore } from "../../stores/menuStore";
import { useReservationStore } from "../../stores/reservationStore";
import { useLangStore } from "../../stores/langStore";
import { toast } from "../../composables/useToast";
import { tables as tablesApi } from "@/api";
import StepContactInfo from "../../components/customer/reservation/StepContactInfo.vue";
import StepTableSelect from "../../components/customer/reservation/StepTableSelect.vue";
import StepPreOrder from "../../components/customer/reservation/StepPreOrder.vue";
import StepConfirmation from "../../components/customer/reservation/StepConfirmation.vue";
import ReservationTicket from "../../components/customer/reservation/ReservationTicket.vue";
import ReservationSuccessBox from "../../components/customer/reservation/ReservationSuccessBox.vue";

const authStore = useAuthStore();
const tableStore = useTableStore();
const menuStore = useMenuStore();
const reservationStore = useReservationStore();
const langStore = useLangStore();

const currentStep = ref(1);
const stepError = ref("");
const successData = ref(null);

const form = reactive({
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  guestsCount: 2,
  startAt: "",
  type: "NORMAL",
  durationMinutes: 120,
  tableIds: [],
  preOrders: {},
  notes: "",
});

const steps = [
  { n: 1, vi: "Thông tin", en: "Details" },
  { n: 2, vi: "Giờ & bàn", en: "Time & table" },
  { n: 3, vi: "Món đặt trước", en: "Pre-order" },
  { n: 4, vi: "Xác nhận", en: "Confirm" },
];

// Dữ liệu cho phiếu đặt bàn bên phải
const selectedTable = computed(() => {
  const id = (form.tableIds || [])[0];
  if (!id) return null;
  return (tableStore.tables || []).find((t) => t.id === id) || null;
});

const preOrderItems = computed(() => {
  const list = [];
  for (const [dishId, qty] of Object.entries(form.preOrders)) {
    if (qty > 0) {
      const dish = (menuStore.dishes || []).find((d) => d.id === dishId);
      if (dish) list.push({ dish, quantity: qty });
    }
  }
  return list;
});

// Cùng công thức với StepPreOrder / StepConfirmation (chưa tính voucher)
const estimatedDeposit = computed(() => {
  const total = preOrderItems.value.reduce((s, i) => s + i.dish.price * i.quantity, 0);
  const base = form.guestsCount >= 4 || total > 0 ? 100000 : 0;
  return Math.round(total * 0.5) + base;
});

const occupiedTableIds = ref(new Set());
const loadingOccupied = ref(false);

const initDefaultTime = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 30);
  now.setMinutes(0, 0, 0);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  form.startAt = `${year}-${month}-${day}T${hours}:${minutes}`;
};

const fetchOccupiedTables = async () => {
  if (!form.startAt) return;
  loadingOccupied.value = true;
  try {
    const data = await tablesApi.availability({ startAt: form.startAt });
    const occupied = data?.occupiedTableIds || [];
    occupiedTableIds.value = new Set(occupied);
    form.tableIds = form.tableIds.filter((id) => !occupiedTableIds.value.has(id));
  } catch {
    occupiedTableIds.value = new Set();
  } finally {
    loadingOccupied.value = false;
  }
};

const handleTableSelect = (table) => {
  form.tableIds = [table.id];
};

const updatePreOrderQuantity = (dishId, delta) => {
  const current = form.preOrders[dishId] || 0;
  const next = current + delta;
  if (next <= 0) delete form.preOrders[dishId];
  else form.preOrders[dishId] = next;
};

const removePreOrderDish = (dishId) => {
  delete form.preOrders[dishId];
};

const validateAndNext = (step) => {
  stepError.value = "";
  if (step === 1) {
    if (!form.customerName.trim()) {
      stepError.value = "Vui lòng nhập họ và tên";
      return;
    }
    if (!form.customerPhone.trim()) {
      stepError.value = "Vui lòng nhập số điện thoại";
      return;
    }
    if (!form.guestsCount || form.guestsCount < 1) {
      stepError.value = "Vui lòng nhập số lượng khách hợp lệ (tối thiểu 1 người)";
      return;
    }
    // Nếu thời gian khởi tạo trước đó đã trôi vào quá khứ, tự động làm mới lại
    if (!form.startAt || new Date(form.startAt) <= new Date()) {
      initDefaultTime();
    }
    currentStep.value = 2;
    fetchOccupiedTables();
  } else if (step === 2) {
    if (!form.startAt) {
      stepError.value = "Vui lòng chọn thời gian bắt đầu dùng bữa";
      return;
    }
    const chosenTime = new Date(form.startAt);
    if (Number.isNaN(chosenTime.getTime()) || chosenTime <= new Date()) {
      stepError.value =
        "Thời gian bắt đầu phải là thời điểm hợp lệ trong tương lai. Vui lòng chọn lại ngày và giờ trước khi qua Bước 3!";
      return;
    }
    if (!form.tableIds || form.tableIds.length === 0) {
      stepError.value = "Vui lòng chọn 1 bàn mong muốn";
      return;
    }
    currentStep.value = 3;
  }
};

const goToStep = (step) => {
  if (step < currentStep.value) {
    stepError.value = "";
    currentStep.value = step;
  } else if (step === 2 && currentStep.value === 1) {
    validateAndNext(1);
  } else if (step === 3 && currentStep.value <= 2) {
    validateAndNext(2);
  }
};

const handleSubmitReservation = async (voucherData) => {
  stepError.value = "";
  try {
    const formattedDishes = [];
    for (const [dishId, qty] of Object.entries(form.preOrders)) {
      if (qty > 0) formattedDishes.push({ dish: dishId, quantity: qty });
    }

    const payload = {
      customerName: form.customerName.trim(),
      customerPhone: form.customerPhone.trim(),
      customerEmail: form.customerEmail ? form.customerEmail.trim() : undefined,
      guestsCount: form.guestsCount,
      startAt: new Date(form.startAt).toISOString(),
      type: form.type || "NORMAL",
      durationMinutes: form.type === "EVENT" ? form.durationMinutes : 120,
      tableIds: form.tableIds,
      preOrderDishes: formattedDishes,
      voucherCode: voucherData?.voucherCode || undefined,
      notes: form.notes ? form.notes.trim() : undefined,
    };

    const res = await reservationStore.createReservation(payload);
    successData.value = res;
    toast.success("Đặt bàn thành công!");
  } catch (err) {
    stepError.value = err.message || "Đặt bàn thất bại!";
  }
};

const handleDemoDepositSuccess = async () => {
  if (!successData.value?.reservation?.id) return;
  try {
    await reservationStore.demoConfirmDeposit(successData.value.reservation.id);
    toast.success("Đã giả lập thanh toán nộp cọc thành công!");
    successData.value.deposit.status = "PAID";
  } catch (err) {
    toast.error(err.message || "Lỗi giả lập nộp cọc");
  }
};

const resetForm = () => {
  successData.value = null;
  currentStep.value = 1;
  form.tableIds = [];
  form.preOrders = {};
  form.notes = "";
  initDefaultTime();
};

const route = useRoute();

// Thanh "đặt bàn nhanh" ở trang chủ gửi sang ?ngay=YYYY-MM-DD&gio=HH:mm&khach=N
const applyQuickBooking = () => {
  const { ngay, gio, khach } = route.query;
  if (/^\d{4}-\d{2}-\d{2}$/.test(ngay || "") && /^\d{2}:\d{2}$/.test(gio || "")) form.startAt = `${ngay}T${gio}`;
  const n = parseInt(khach, 10);
  if (n >= 1 && n <= 30) form.guestsCount = n;
};

const checkPreSelectedDish = () => {
  const preDishId = route.query.preDishId;
  if (preDishId) {
    const qty = parseInt(route.query.qty, 10) || 1;
    form.preOrders[preDishId] = qty;
  }
};

onMounted(async () => {
  initDefaultTime();
  applyQuickBooking();
  checkPreSelectedDish();
  if (authStore.user) {
    form.customerName = authStore.user.name || "";
    form.customerPhone = authStore.user.phone || "";
    form.customerEmail = authStore.user.email || "";
  }
  tableStore.fetchTables();
  tableStore.fetchAreas();
  menuStore.fetchDishes();
});

watch(
  () => route.query.preDishId,
  () => {
    checkPreSelectedDish();
  },
);
</script>

<style scoped>
.resv-page {
  padding: 2.5rem 0 4rem;
  min-height: 70vh;
}
.resv-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 2rem;
  padding-bottom: 1.25rem;
  margin-bottom: 1.75rem;
  border-bottom: 2px solid var(--cham);
}
.resv-title {
  font-size: clamp(2.5rem, 5vw, 4rem);
  color: var(--cua);
  line-height: 0.95;
  margin: 0;
}
.resv-lede {
  margin: 0;
  color: var(--muted);
  max-width: 52ch;
}
.resv-phone {
  display: inline-block;
  font-weight: 600;
  color: var(--cham);
  margin-left: 0.25rem;
}

/* Cổng đăng nhập */
.resv-gate {
  max-width: 560px;
  background: var(--vo-so);
  border-radius: var(--r-lg);
  border-left: 6px solid var(--cua);
  box-shadow: var(--shadow-1);
  padding: 2rem 2rem 1.75rem;
}
.gate-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--cham);
  margin-bottom: 0.5rem;
}
.gate-text {
  color: var(--muted);
  margin-bottom: 1.5rem;
}
.gate-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.gate-alt {
  margin: 1.25rem 0 0;
  font-size: 0.875rem;
  color: var(--muted);
}
.gate-alt a {
  font-weight: 600;
  color: var(--cham);
}

/* Thanh bước */
.steps {
  list-style: none;
  margin: 0 0 1.5rem;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-bottom: 1px solid var(--line);
}
.step-btn {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  border: 0;
  background: transparent;
  padding: 0.75rem 0.25rem;
  margin-bottom: -1px;
  border-bottom: 3px solid transparent;
  color: var(--muted);
  text-align: left;
}
.step-num {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 0.8125rem;
  font-weight: 700;
  border: 1.5px solid currentColor;
}
.step-label {
  font-weight: 600;
  font-size: 0.9375rem;
}
.step.done .step-btn {
  color: var(--cham);
}
.step.done .step-num {
  background: var(--cham);
  border-color: var(--cham);
  color: #fff;
}
.step.current .step-btn {
  color: var(--cua);
  border-bottom-color: var(--cua);
}
.step.current .step-num {
  background: var(--cua);
  border-color: var(--cua);
  color: #fff;
}

/* Bố cục 2 cột: bước hiện tại + phiếu */
.resv-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 2rem;
  align-items: start;
}
.resv-panel {
  background: var(--vo-so);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-1);
  padding: 2rem;
  min-height: 420px;
}
.resv-ticket {
  position: sticky;
  top: 96px;
}

@media (max-width: 1199.98px) {
  .resv-layout {
    grid-template-columns: minmax(0, 1fr) 280px;
    gap: 1.5rem;
  }
}
@media (max-width: 991.98px) {
  .resv-layout {
    grid-template-columns: 1fr;
  }
  .resv-ticket {
    position: static;
  }
}
@media (max-width: 575.98px) {
  .resv-page {
    padding-top: 1.5rem;
  }
  .resv-panel {
    padding: 1.25rem;
    min-height: 0;
  }
  .resv-gate {
    padding: 1.5rem 1.25rem;
  }
  .step-btn {
    flex-direction: column;
    gap: 0.3rem;
    text-align: center;
  }
  .step-label {
    font-size: 0.75rem;
  }
}
</style>
