<template>
  <div class="qn wrap-n">
    <nav class="crumb">
      <router-link to="/">{{ isEn ? "Home" : "Trang chủ" }}</router-link>
      <span>/</span>
      <b>{{ isEn ? "Book a table" : "Đặt bàn" }}</b>
    </nav>

    <div class="page-h">
      <div>
        <span class="kick">{{ isEn ? "Hold a table in 60 seconds" : "Giữ chỗ trong 60 giây" }}</span>
        <h1>{{ isEn ? "Book a table" : "Đặt bàn" }}</h1>
      </div>
      <router-link class="lnk" to="/tra-cuu">
        {{ isEn ? "Already booked? Look it up" : "Đã đặt? Tra cứu" }} <i class="fa-solid fa-arrow-right"></i>
      </router-link>
    </div>

    <!-- Chưa đăng nhập -->
    <div v-if="!authStore.isAuthenticated" class="box tint gate">
      <i class="fa-solid fa-calendar-check"></i>
      <div class="gate-t">
        <b>{{ isEn ? "Sign in to book online" : "Đăng nhập để đặt bàn online" }}</b>
        <p class="small muted">
          {{
            isEn
              ? "Your booking, deposit and check-in code are kept in your account so you can find them later."
              : "Đơn đặt bàn, tiền cọc và mã check-in được lưu trong tài khoản để bạn tra lại khi cần."
          }}
        </p>
        <p class="small muted">
          {{ isEn ? "Prefer not to sign up? Call" : "Không muốn tạo tài khoản? Gọi" }}
          <a href="tel:19001234"><b>1900 1234</b></a>
          {{ isEn ? "and we will book for you." : "để quán đặt giúp." }}
        </p>
      </div>
      <div class="gate-a">
        <router-link :to="{ path: '/login', query: { redirect: '/dat-ban' } }" class="btn pri">
          {{ isEn ? "Sign in" : "Đăng nhập" }}
        </router-link>
        <router-link to="/register" class="btn ghost">{{ isEn ? "Create an account" : "Tạo tài khoản" }}</router-link>
      </div>
    </div>

    <!-- Đặt thành công -->
    <ReservationSuccessBox
      v-else-if="successData"
      :success-data="successData"
      :is-english="isEn"
      @demo-deposit="handleDemoDepositSuccess"
      @reset="resetForm"
    />

    <!-- Các bước đặt bàn -->
    <template v-else>
      <ol class="steps" :aria-label="isEn ? 'Booking steps' : 'Các bước đặt bàn'">
        <li v-for="s in steps" :key="s.n" :class="{ on: currentStep === s.n, done: currentStep > s.n }">
          <button type="button" :aria-current="currentStep === s.n ? 'step' : undefined" @click="goToStep(s.n)">
            <b>
              <i v-if="currentStep > s.n" class="fa-solid fa-check" aria-hidden="true"></i>
              <template v-else>{{ s.n }}</template>
            </b>
            <span>{{ isEn ? s.en : s.vi }}</span>
          </button>
        </li>
      </ol>

      <div class="bk">
        <div>
          <StepContactInfo
            v-if="currentStep === 1"
            v-model:form="form"
            :error="stepError"
            :is-english="isEn"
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
            :is-english="isEn"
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
            :is-english="isEn"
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
            :is-english="isEn"
            @back="currentStep = 3"
            @submit="handleSubmitReservation"
          />
        </div>

        <ReservationTicket
          class="sticky"
          :form="form"
          :table="selectedTable"
          :items="preOrderItems"
          :deposit="estimatedDeposit"
          :is-english="isEn"
        />
      </div>
    </template>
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
import { usePreOrderDraftStore } from "../../stores/preOrderDraftStore";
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
const preOrderDraftStore = usePreOrderDraftStore();
const isEn = computed(() => langStore.isEnglish);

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
  if (next <= 0) {
    delete form.preOrders[dishId];
    preOrderDraftStore.removeDish(dishId);
  } else {
    form.preOrders[dishId] = next;
    preOrderDraftStore.setQuantity(dishId, next);
  }
};

const removePreOrderDish = (dishId) => {
  delete form.preOrders[dishId];
  preOrderDraftStore.removeDish(dishId);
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
    preOrderDraftStore.clear();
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
  preOrderDraftStore.clear();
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
    preOrderDraftStore.setQuantity(preDishId, qty);
  }
};

onMounted(async () => {
  initDefaultTime();
  applyQuickBooking();
  Object.assign(form.preOrders, preOrderDraftStore.items);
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
.lnk {
  color: var(--son);
  font-weight: 700;
  text-decoration: none;
}
.lnk:hover {
  text-decoration: underline;
}
.gate {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 60px;
}
.gate > i {
  font-size: 30px;
  color: var(--son);
}
.gate-t {
  flex: 1;
  min-width: 240px;
}
.gate-t p {
  margin: 4px 0 0;
}
.gate-a {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
