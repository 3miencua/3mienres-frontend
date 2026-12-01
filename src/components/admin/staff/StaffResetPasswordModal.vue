<template>
  <div class="modal d-block bg-dark bg-opacity-50" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered" style="max-width: 440px">
      <div class="modal-content rounded-5 p-3 p-md-4 shadow-lg border-0">
        <div class="modal-header border-0 pb-1">
          <div>
            <h5 class="modal-title fw-bold brand-font text-danger mb-0">
              <i class="fa-solid fa-key text-warning me-2"></i>Cấp Lại Mật Khẩu
            </h5>
            <small class="text-muted fs-8">
              Nhân sự: <strong>{{ user.name }}</strong> ({{ user.email }})
            </small>
          </div>
          <button @click="$emit('close')" type="button" class="btn-close" :disabled="saving"></button>
        </div>

        <div class="modal-body py-3">
          <label class="form-label small fw-semibold text-dark mb-1">Mật khẩu mới *</label>
          <input
            v-model="password"
            type="text"
            class="form-control form-control-sm rounded-3"
            placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
            required
          />
        </div>

        <div class="modal-footer border-0 pt-1">
          <button @click="$emit('close')" class="btn btn-light rounded-pill px-4 btn-sm" :disabled="saving">Hủy</button>
          <button
            @click="submit"
            class="btn btn-warning rounded-pill px-4 fw-bold btn-sm text-dark shadow-sm"
            :disabled="saving || password.length < 6"
          >
            <span v-if="saving" class="spinner-border spinner-border-sm me-1.5"></span>
            <i v-else class="fa-solid fa-check me-1.5"></i>
            Xác Nhận Đổi Mật Khẩu
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { users as usersApi, errorMessage } from "@/api";
import { toast } from "@/composables/useToast";

const props = defineProps({ user: { type: Object, required: true } });
const emit = defineEmits(["close"]);

const password = ref("");
const saving = ref(false);

const submit = async () => {
  saving.value = true;
  try {
    const res = await usersApi.resetPassword(props.user.id, password.value.trim());
    toast.success(res.message || "Đặt lại mật khẩu thành công!");
    emit("close");
  } catch (err) {
    toast.error(errorMessage(err) || "Lỗi đặt lại mật khẩu");
  } finally {
    saving.value = false;
  }
};
</script>
