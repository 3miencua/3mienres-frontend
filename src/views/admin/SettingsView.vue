<template>
  <div>
    <header class="adm-h">
      <div>
        <h1>Cài đặt hệ thống</h1>
        <p>Thông tin định danh nhà hàng và tài khoản ngân hàng nhận cọc VietQR.</p>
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

      <div class="col-lg-6">
        <router-link to="/admin/policy" class="box d-flex align-items-center justify-content-between text-decoration-none text-dark">
          <div>
            <h5 class="mb-1"><i class="fa-solid fa-scale-balanced ico"></i>Quy tắc đặt bàn &amp; hoàn tiền</h5>
            <p class="small text-muted mb-0">Cấu hình slot, thời gian giữ bàn, mức hoàn cọc 24h / 6h.</p>
          </div>
          <i class="fa-solid fa-arrow-right text-muted"></i>
        </router-link>
      </div>

      <div class="col-lg-6">
        <router-link to="/admin/tiers" class="box d-flex align-items-center justify-content-between text-decoration-none text-dark">
          <div>
            <h5 class="mb-1"><i class="fa-solid fa-award ico"></i>Hạn mức hạng thành viên</h5>
            <p class="small text-muted mb-0">Điều chỉnh ngưỡng chi tiêu &amp; % ưu đãi từng hạng hội viên.</p>
          </div>
          <i class="fa-solid fa-arrow-right text-muted"></i>
        </router-link>
      </div>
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
    }
  } catch {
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

onMounted(loadSettings);
</script>

<style scoped>
.ico {
  color: var(--son);
  font-size: 15px;
  margin-right: 6px;
}
</style>
