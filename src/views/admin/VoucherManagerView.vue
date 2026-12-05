<template>
  <div>
    <header class="adm-h">
      <div>
        <h1>Mã ưu đãi</h1>
        <p>Tạo và theo dõi mã giảm giá khách nhập khi thanh toán.</p>
      </div>
      <div class="acts">
        <button type="button" class="btn pri sm" :aria-expanded="showForm" @click="showForm = !showForm">
          <i :class="showForm ? 'fa-solid fa-xmark' : 'fa-solid fa-plus'"></i> {{ showForm ? "Đóng" : "Tạo mã mới" }}
        </button>
      </div>
    </header>

    <form v-if="showForm" class="box mb-3" @submit.prevent="submitVoucher">
      <h4>Mã ưu đãi mới</h4>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label small fw-semibold" for="v-code">Mã</label>
          <input id="v-code" v-model="form.code" type="text" class="form-control text-uppercase" placeholder="GIAM10" required />
        </div>
        <div class="col-md-4">
          <label class="form-label small fw-semibold" for="v-title">Tên hiển thị</label>
          <input id="v-title" v-model="form.title" type="text" class="form-control" placeholder="Giảm 10% hóa đơn" />
        </div>
        <div class="col-md-4">
          <label class="form-label small fw-semibold" for="v-type">Kiểu giảm</label>
          <BaseSelect
            id="v-type"
            v-model="form.type"
            class="w-100"
            aria-label="Kiểu giảm"
            :options="[
              { value: 'PERCENT', label: 'Theo phần trăm' },
              { value: 'FIXED', label: 'Số tiền cố định' },
            ]"
          />
        </div>
        <div class="col-md-3">
          <label class="form-label small fw-semibold" for="v-val">Mức giảm ({{ form.type === "PERCENT" ? "%" : "đ" }})</label>
          <input id="v-val" v-model.number="form.value" type="number" min="0" class="form-control" />
        </div>
        <div class="col-md-3">
          <label class="form-label small fw-semibold" for="v-min">Hóa đơn tối thiểu (đ)</label>
          <input id="v-min" v-model.number="form.minOrderValue" type="number" min="0" class="form-control" />
        </div>
        <div class="col-md-3">
          <label class="form-label small fw-semibold" for="v-max">Giảm tối đa (đ, 0 = không giới hạn)</label>
          <input id="v-max" v-model.number="form.maxDiscount" type="number" min="0" class="form-control" />
        </div>
        <div class="col-md-3">
          <label class="form-label small fw-semibold" for="v-end">Hết hạn ngày</label>
          <input id="v-end" v-model="form.endDate" type="date" class="form-control" />
        </div>
      </div>
      <div class="d-flex gap-2 mt-3">
        <button type="submit" :disabled="saving" class="btn pri sm">
          <span v-if="saving" class="spinner-border spinner-border-sm"></span>
          <i v-else class="fa-solid fa-floppy-disk"></i> Lưu mã
        </button>
        <button type="button" class="btn ghost sm" @click="showForm = false">Hủy</button>
      </div>
    </form>

    <div v-if="vouchers.length === 0" class="t-empty">
      <i class="fa-solid fa-ticket"></i>
      <span><b>Chưa có mã ưu đãi nào.</b> Bấm "Tạo mã mới" để thêm.</span>
    </div>
    <div v-else class="tw">
      <table class="tbl">
        <thead>
          <tr>
            <th>Mã</th>
            <th>Tên</th>
            <th>Mức giảm</th>
            <th>Hết hạn</th>
            <th class="r">Đã dùng</th>
            <th>Trạng thái</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="v in vouchers" :key="v.id">
            <td>
              <span class="code-b">{{ v.code }}</span>
            </td>
            <td>{{ v.title }}</td>
            <td>
              <b>{{ v.type === "PERCENT" ? `${v.value}%` : `${v.value.toLocaleString("vi-VN")}đ` }}</b>
              <small v-if="v.minOrderValue > 0" class="text-muted d-block"
                >hóa đơn từ {{ v.minOrderValue.toLocaleString("vi-VN") }}đ</small
              >
            </td>
            <td class="num">{{ new Date(v.endDate).toLocaleDateString("vi-VN") }}</td>
            <td class="r num">{{ v.usedCount }}/{{ v.usageLimit || "∞" }}</td>
            <td>
              <span :class="['stat', v.isActive ? 'g' : 'r']">{{ v.isActive ? "Đang chạy" : "Đã tắt" }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import BaseSelect from "@/components/common/BaseSelect.vue";
import { ref, reactive, onMounted } from "vue";
import { vouchers as vouchersApi, errorMessage } from "@/api";
import { toast } from "../../composables/useToast";

const vouchers = ref([]);
const showForm = ref(false);
const saving = ref(false);

const form = reactive({
  code: "",
  title: "",
  type: "PERCENT",
  value: 10,
  minOrderValue: 0,
  maxDiscount: 0,
  endDate: "",
});

const fetchVouchers = async () => {
  try {
    vouchers.value = (await vouchersApi.list()).items;
  } catch (err) {
    toast.error("Lỗi lấy danh sách voucher");
  }
};

const submitVoucher = async () => {
  saving.value = true;
  try {
    await vouchersApi.create(form);
    toast.success("Tạo voucher thành công!");
    showForm.value = false;
    Object.assign(form, { code: "", title: "", type: "PERCENT", value: 10, minOrderValue: 0, maxDiscount: 0, endDate: "" });
    await fetchVouchers();
  } catch (err) {
    toast.error(errorMessage(err) || "Tạo voucher thất bại!");
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  fetchVouchers();
});
</script>
