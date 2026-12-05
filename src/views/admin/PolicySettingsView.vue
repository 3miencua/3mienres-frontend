<template>
  <div>
    <header class="adm-h">
      <div>
        <h1>Chính sách đặt bàn &amp; hoàn cọc</h1>
        <p>Thiết lập thời lượng giữ bàn, slot đặt chỗ, tiền cọc và quy tắc hoàn tiền 3 mức.</p>
      </div>
      <div class="acts">
        <button type="button" class="btn pri sm" :disabled="saving || loading" @click="savePolicy">
          <span v-if="saving" class="spinner-border spinner-border-sm"></span>
          <i v-else class="fa-solid fa-floppy-disk"></i> Lưu quy tắc
        </button>
      </div>
    </header>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-danger" role="status"></div>
    </div>

    <div v-else class="row g-3">
      <div class="col-lg-6">
        <div class="box h-100">
          <h4><i class="fa-solid fa-calendar-days ico"></i>Quy định đặt bàn &amp; giữ chỗ</h4>
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Thời lượng mặc định (phút)</label>
              <input v-model.number="form.reservation.defaultDurationMinutes" type="number" min="30" class="form-control" />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Ân hạn giữ bàn khi khách trễ (phút)</label>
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

      <div class="col-lg-6">
        <div class="box h-100">
          <h4><i class="fa-solid fa-money-bill-transfer ico"></i>Luật hoàn tiền &amp; ghép bàn</h4>
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label small fw-semibold">Hoàn 100% trước (giờ)</label>
              <input v-model.number="form.refund.fullRefundHours" type="number" min="0" class="form-control" />
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-semibold">Hoàn 1 phần trước (giờ)</label>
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
                <input v-model="form.table.allowCombination" type="checkbox" class="form-check-input" id="polAllowCombine" />
                <label class="form-check-label small fw-semibold" for="polAllowCombine">Cho phép ghép bàn</label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { errorMessage, settings as settingsApi } from "@/api";
import { toast } from "../../composables/useToast";

const loading = ref(false);
const saving = ref(false);

const form = reactive({
  reservation: { defaultDurationMinutes: 120, gracePeriodMinutes: 15, maxAdvanceDays: 30, defaultDepositAmount: 200000 },
  refund: { fullRefundHours: 24, partialRefundHours: 6, partialRefundPercent: 50 },
  table: { maxSingleTableCapacity: 20, allowCombination: true },
});

const loadPolicy = async () => {
  loading.value = true;
  try {
    const s = await settingsApi.fetchAll();
    if (s) {
      form.reservation = { ...form.reservation, ...(s.reservation || {}) };
      form.refund = { ...form.refund, ...(s.refund || {}) };
      form.table = { ...form.table, ...(s.table || {}) };
    }
  } catch {
    toast.error("Không tải được quy tắc hệ thống");
  } finally {
    loading.value = false;
  }
};

const savePolicy = async () => {
  saving.value = true;
  try {
    await settingsApi.update(form);
    toast.success("Đã cập nhật quy tắc đặt bàn & hoàn tiền!");
  } catch (err) {
    toast.error(errorMessage(err) || "Lưu quy tắc thất bại!");
  } finally {
    saving.value = false;
  }
};

onMounted(loadPolicy);
</script>

<style scoped>
.ico {
  color: var(--son);
  font-size: 15px;
  margin-right: 6px;
}
</style>
