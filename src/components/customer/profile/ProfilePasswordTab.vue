<template>
  <div class="glass-card p-4 rounded-4 bg-white border shadow-2xs">
    <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
      <div>
        <h5 class="fw-bold brand-font text-dark mb-0">
          <i class="fa-solid fa-shield-halved text-danger me-2"></i
          >{{ langStore.isEnglish ? "Security & Password" : "Bảo Mật & Đổi Mật Khẩu" }}
        </h5>
        <small class="text-muted fs-8">{{
          langStore.isEnglish
            ? "Ensure your account stays secure with a strong password."
            : "Đảm bảo tài khoản được an toàn bằng mật khẩu độ dài tối thiểu 6 ký tự."
        }}</small>
      </div>
    </div>

    <div class="max-w-md space-y-3 mb-4">
      <div>
        <label class="form-label fw-semibold fs-7 text-dark">
          {{ langStore.isEnglish ? "Current Password" : "Mật khẩu hiện tại" }} <span class="text-danger">*</span>
        </label>
        <div class="input-group">
          <span class="input-group-text bg-light text-muted border-end-0"><i class="fa-solid fa-lock"></i></span>
          <input
            v-model="passwordForm.currentPassword"
            :type="showPass ? 'text' : 'password'"
            class="form-control border-start-0 border-end-0 fs-7 py-2.5"
            placeholder="••••••••"
          />
          <button @click="showPass = !showPass" class="input-group-text bg-light text-muted border-start-0" type="button">
            <i :class="showPass ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"></i>
          </button>
        </div>
      </div>

      <div>
        <label class="form-label fw-semibold fs-7 text-dark">
          {{ langStore.isEnglish ? "New Password" : "Mật khẩu mới (tối thiểu 6 ký tự)" }} <span class="text-danger">*</span>
        </label>
        <div class="input-group">
          <span class="input-group-text bg-light text-muted border-end-0"><i class="fa-solid fa-key"></i></span>
          <input
            v-model="passwordForm.newPassword"
            :type="showPass ? 'text' : 'password'"
            class="form-control border-start-0 border-end-0 fs-7 py-2.5"
            placeholder="••••••••"
          />
          <button @click="showPass = !showPass" class="input-group-text bg-light text-muted border-start-0" type="button">
            <i :class="showPass ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"></i>
          </button>
        </div>
      </div>
    </div>

    <div class="d-flex justify-content-end pt-2 border-top">
      <button @click="changePassword" :disabled="saving" class="btn btn-danger rounded-pill px-4 py-2.5 fw-bold shadow-sm">
        <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="fa-solid fa-key me-1.5"></i>
        {{ langStore.isEnglish ? "Update Password" : "Đổi Mật Khẩu Ngay" }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import { users as usersApi, errorMessage } from "@/api";
import { useLangStore } from "@/stores/langStore";
import { toast } from "@/composables/useToast";

const langStore = useLangStore();
const passwordForm = reactive({ currentPassword: "", newPassword: "" });
const showPass = ref(false);
const saving = ref(false);

const changePassword = async () => {
  const en = langStore.isEnglish;
  if (!passwordForm.currentPassword || !passwordForm.newPassword) {
    toast.error(en ? "Please enter current and new password" : "Vui lòng nhập mật khẩu hiện tại và mật khẩu mới");
    return;
  }
  if (passwordForm.newPassword.length < 6) {
    toast.error(en ? "New password must be at least 6 characters" : "Mật khẩu mới phải có tối thiểu 6 ký tự");
    return;
  }
  saving.value = true;
  try {
    await usersApi.changeMyPassword(passwordForm);
    toast.success(en ? "Password changed successfully!" : "Đổi mật khẩu thành công!");
    passwordForm.currentPassword = "";
    passwordForm.newPassword = "";
  } catch (err) {
    toast.error(errorMessage(err) || (en ? "Password change failed!" : "Đổi mật khẩu thất bại!"));
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
.hover-border-danger:hover {
  border-color: #dc2626 !important;
  transform: translateY(-1px);
}
.hover-lift:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08) !important;
}
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
</style>
