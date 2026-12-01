<template>
  <div class="modal d-block bg-dark bg-opacity-50" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered" style="max-width: 600px">
      <div class="modal-content rounded-5 p-3 p-md-4 shadow-lg border-0">
        <div class="modal-header border-0 pb-1">
          <h5 class="modal-title fw-bold brand-font text-danger mb-0">
            <i class="fa-solid fa-user-gear text-warning me-2"></i>
            {{ isEditing ? "Chỉnh Sửa Thông Tin Nhân Sự" : "Thêm Nhân Sự Mới" }}
          </h5>
          <button @click="$emit('close')" type="button" class="btn-close" :disabled="saving"></button>
        </div>

        <div class="modal-body py-3">
          <form @submit.prevent="submit">
            <div class="row g-2 mb-3">
              <div class="col-sm-6">
                <label class="form-label small fw-semibold text-dark mb-1">Mã nhân viên</label>
                <input
                  v-model="form.employeeCode"
                  type="text"
                  class="form-control form-control-sm rounded-3 text-uppercase"
                  placeholder="VD: NV-001"
                />
              </div>
              <div class="col-sm-6">
                <label class="form-label small fw-semibold text-dark mb-1">Họ và tên *</label>
                <input
                  v-model="form.name"
                  type="text"
                  class="form-control form-control-sm rounded-3"
                  placeholder="Nhập họ và tên"
                  required
                />
              </div>
              <div class="col-sm-6">
                <label class="form-label small fw-semibold text-dark mb-1">Số điện thoại *</label>
                <input
                  v-model="form.phone"
                  type="tel"
                  class="form-control form-control-sm rounded-3"
                  placeholder="0901234567"
                  required
                />
              </div>
              <div class="col-sm-6">
                <label class="form-label small fw-semibold text-dark mb-1">Email đăng nhập *</label>
                <input
                  v-model="form.email"
                  type="email"
                  class="form-control form-control-sm rounded-3"
                  placeholder="nhanvien@3miencua.vn"
                  :disabled="isEditing"
                  required
                />
              </div>
            </div>

            <!-- Mật khẩu chỉ nhập khi tạo mới -->
            <div v-if="!isEditing" class="mb-3">
              <label class="form-label small fw-semibold text-dark mb-1">Mật khẩu khởi tạo *</label>
              <input
                v-model="form.password"
                type="text"
                class="form-control form-control-sm rounded-3"
                placeholder="Tối thiểu 6 ký tự"
                required
              />
            </div>

            <div class="row g-2 mb-3">
              <div class="col-sm-4">
                <label class="form-label small fw-semibold text-dark mb-1">Bộ phận</label>
                <select v-model="form.department" class="form-select form-select-sm rounded-3">
                  <option v-for="(label, value) in DEPARTMENTS" :key="value" :value="value">{{ label }}</option>
                </select>
              </div>
              <div class="col-sm-4">
                <label class="form-label small fw-semibold text-dark mb-1">Ca làm việc</label>
                <select v-model="form.shift" class="form-select form-select-sm rounded-3">
                  <option v-for="(label, value) in SHIFTS" :key="value" :value="value">{{ label }}</option>
                </select>
              </div>
              <div class="col-sm-4">
                <label class="form-label small fw-semibold text-dark mb-1">Vai trò hệ thống</label>
                <select v-model="form.role" class="form-select form-select-sm rounded-3">
                  <option v-for="(label, value) in ROLES" :key="value" :value="value">{{ label }}</option>
                </select>
              </div>
            </div>

            <div class="row g-2 mb-3">
              <div class="col-sm-6">
                <label class="form-label small fw-semibold text-dark mb-1">Lương cơ bản (đ)</label>
                <input
                  v-model.number="form.salary"
                  type="number"
                  min="0"
                  step="100000"
                  class="form-control form-control-sm rounded-3"
                  placeholder="VD: 8000000"
                />
              </div>
              <div class="col-sm-6">
                <label class="form-label small fw-semibold text-dark mb-1">Ngày nhận việc</label>
                <input v-model="form.hireDate" type="date" class="form-control form-control-sm rounded-3" />
              </div>
            </div>

            <div v-if="error" class="alert alert-danger small py-2 rounded-3 mb-3">
              <i class="fa-solid fa-circle-exclamation me-1"></i>{{ error }}
            </div>

            <div class="d-flex justify-content-end gap-2 pt-2 border-top">
              <button @click="$emit('close')" type="button" class="btn btn-light rounded-pill px-4 btn-sm" :disabled="saving">
                Hủy
              </button>
              <button type="submit" class="btn btn-danger rounded-pill px-4 fw-bold btn-sm shadow-sm" :disabled="saving">
                <span v-if="saving" class="spinner-border spinner-border-sm me-1.5"></span>
                <i v-else class="fa-solid fa-floppy-disk me-1.5"></i>
                {{ isEditing ? "Lưu Thay Đổi" : "Tạo Tài Khoản" }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import { users as usersApi, errorMessage } from "@/api";
import { toast } from "@/composables/useToast";
import { DEPARTMENTS, ROLES, SHIFTS, toDateInput } from "@/utils/staff";

// user = null → thêm mới; có user → sửa
const props = defineProps({
  user: { type: Object, default: null },
  nextCode: { type: String, default: "" },
});
const emit = defineEmits(["close", "saved"]);

const isEditing = !!props.user;
const saving = ref(false);
const error = ref("");

const u = props.user || {};
const form = reactive({
  employeeCode: isEditing ? u.employeeCode || "" : props.nextCode,
  name: u.name || "",
  email: u.email || "",
  phone: u.phone || "",
  password: "",
  role: u.role || "staff",
  department: u.department || "SERVICE",
  shift: isEditing ? u.shift || "FULLTIME" : "MORNING",
  salary: isEditing ? u.salary || 0 : 7000000,
  hireDate: toDateInput(u.hireDate),
});

const submit = async () => {
  error.value = "";
  saving.value = true;
  try {
    const { email, password, ...common } = form;
    if (isEditing) {
      await usersApi.update(props.user.id, common);
      toast.success("Cập nhật thông tin nhân sự thành công!");
    } else {
      await usersApi.create({ ...common, email, password });
      toast.success("Tạo tài khoản nhân sự mới thành công!");
    }
    emit("saved");
  } catch (err) {
    error.value = errorMessage(err) || "Lỗi lưu thông tin nhân sự";
  } finally {
    saving.value = false;
  }
};
</script>
