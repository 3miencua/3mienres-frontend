<template>
  <div>
    <header class="adm-h">
      <div>
        <h1>Cài đặt</h1>
        <p>Thông tin nhà hàng, tài khoản nhận cọc, quy định đặt bàn và chính sách hoàn cọc.</p>
      </div>
      <div class="acts">
        <button type="button" class="btn pri sm" :disabled="saving || loading" @click="saveSettings">
          <span v-if="saving" class="spinner-border spinner-border-sm"></span>
          <i v-else class="fa-solid fa-floppy-disk"></i> Lưu thay đổi
        </button>
      </div>
    </header>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-danger" role="status"></div>
    </div>

    <div v-else class="row g-3">
      <!-- Thông tin nhà hàng -->
      <div class="col-lg-6">
        <div class="box h-100">
          <h4><i class="fa-solid fa-store ico"></i>Thông tin nhà hàng</h4>
          <div class="mb-3">
            <label class="form-label small fw-semibold">Tên nhà hàng</label>
            <input v-model="form.restaurantName" type="text" class="form-control" />
          </div>
          <div class="mb-3">
            <label class="form-label small fw-semibold">Hotline</label>
            <input v-model="form.hotline" type="text" class="form-control" />
          </div>
          <div class="mb-3">
            <label class="form-label small fw-semibold">Địa chỉ</label>
            <input v-model="form.address" type="text" class="form-control" />
          </div>
        </div>
      </div>

      <!-- Tài khoản ngân hàng -->
      <div class="col-lg-6">
        <div class="box h-100">
          <h4><i class="fa-solid fa-building-columns ico"></i>Tài khoản nhận cọc (VietQR)</h4>
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label small fw-semibold">Mã ngân hàng</label>
              <input v-model="form.bankAccount.bankId" type="text" class="form-control" placeholder="MB, VCB..." />
            </div>
            <div class="col-md-8">
              <label class="form-label small fw-semibold">Số tài khoản</label>
              <input v-model="form.bankAccount.accountNo" type="text" class="form-control" />
            </div>
            <div class="col-12">
              <label class="form-label small fw-semibold">Tên chủ tài khoản</label>
              <input v-model="form.bankAccount.accountName" type="text" class="form-control" />
            </div>
          </div>
        </div>
      </div>

      <!-- Quy định đặt bàn -->
      <div class="col-lg-6">
        <div class="box h-100">
          <h4><i class="fa-solid fa-calendar-days ico"></i>Quy định đặt bàn</h4>
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Thời lượng mặc định (phút)</label>
              <input v-model.number="form.reservation.defaultDurationMinutes" type="number" min="30" class="form-control" />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Giữ bàn khi khách trễ (phút)</label>
              <input v-model.number="form.reservation.gracePeriodMinutes" type="number" min="0" class="form-control" />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Đặt trước tối đa (ngày)</label>
              <input v-model.number="form.reservation.maxAdvanceDays" type="number" min="1" class="form-control" />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Tiền cọc mặc định (đ)</label>
              <input v-model.number="form.reservation.defaultDepositAmount" type="number" min="0" class="form-control" />
            </div>
          </div>
        </div>
      </div>

      <!-- Chính sách hoàn cọc + bàn -->
      <div class="col-lg-6">
        <div class="box h-100">
          <h4><i class="fa-solid fa-money-bill-transfer ico"></i>Hoàn cọc & ghép bàn</h4>
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label small fw-semibold">Hoàn 100% trước (giờ)</label>
              <input v-model.number="form.refund.fullRefundHours" type="number" min="0" class="form-control" />
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-semibold">Hoàn một phần trước (giờ)</label>
              <input v-model.number="form.refund.partialRefundHours" type="number" min="0" class="form-control" />
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-semibold">Tỷ lệ hoàn (%)</label>
              <input v-model.number="form.refund.partialRefundPercent" type="number" min="0" max="100" class="form-control" />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Số khách tối đa một bàn</label>
              <input v-model.number="form.table.maxSingleTableCapacity" type="number" min="1" max="20" class="form-control" />
            </div>
            <div class="col-md-6 d-flex align-items-end">
              <div class="form-check form-switch">
                <input v-model="form.table.allowCombination" type="checkbox" class="form-check-input" id="allowCombine" />
                <label class="form-check-label small fw-semibold" for="allowCombine">Cho phép ghép bàn</label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!loading" class="mt-3 text-end">
      <button type="button" class="btn pri" :disabled="saving" @click="saveSettings">
        <span v-if="saving" class="spinner-border spinner-border-sm"></span>
        <i v-else class="fa-solid fa-floppy-disk"></i> Lưu thay đổi
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { settings as settingsApi, errorMessage } from "@/api";
import { toast } from "../../composables/useToast";

const loading = ref(false);
const saving = ref(false);

const form = reactive({
  restaurantName: "",
  hotline: "",
  address: "",
  bankAccount: { bankId: "MB", accountNo: "", accountName: "" },
  reservation: { defaultDurationMinutes: 120, gracePeriodMinutes: 15, maxAdvanceDays: 30, defaultDepositAmount: 100000 },
  refund: { fullRefundHours: 24, partialRefundHours: 2, partialRefundPercent: 50 },
  table: { maxSingleTableCapacity: 20, allowCombination: true },
});

const loadSettings = async () => {
  loading.value = true;
  try {
    const s = await settingsApi.fetchAll();
    if (s) {
      form.restaurantName = s.restaurantName || "";
      form.hotline = s.hotline || "";
      form.address = s.address || "";
      form.bankAccount = { ...form.bankAccount, ...(s.bankAccount || {}) };
      form.reservation = { ...form.reservation, ...(s.reservation || {}) };
      form.refund = { ...form.refund, ...(s.refund || {}) };
      form.table = { ...form.table, ...(s.table || {}) };
    }
  } catch (err) {
    toast.error("Không tải được cài đặt nhà hàng");
  } finally {
    loading.value = false;
  }
};

const saveSettings = async () => {
  saving.value = true;
  try {
    await settingsApi.update(form);
    toast.success("Cập nhật cài đặt nhà hàng thành công!");
  } catch (err) {
    toast.error(errorMessage(err) || "Lưu cài đặt thất bại!");
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadSettings();
});
</script>

<style scoped>
.ico {
  color: var(--son);
  font-size: 15px;
}
</style>
