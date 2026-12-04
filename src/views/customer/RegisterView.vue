<template>
  <AuthShell
    :kick="isEn ? 'Rice Grain member' : 'Thành viên Hạt Gạo'"
    :title="isEn ? 'Earn points from your first meal' : 'Tích điểm từ bữa đầu tiên'"
    :desc="
      isEn
        ? 'Earn points on every order, get a birthday treat and move up tiers to hold your table longer.'
        : 'Tích điểm mỗi đơn, chè tặng tháng sinh nhật, lên hạng để được giữ bàn lâu hơn.'
    "
  >
    <h1>{{ isEn ? "Create account" : "Tạo tài khoản" }}</h1>
    <p class="sub">
      {{ isEn ? "Already have an account?" : "Đã có tài khoản?" }}
      <router-link class="lnk" to="/login">{{ isEn ? "Sign in" : "Đăng nhập" }}</router-link>
    </p>

    <div v-if="errorMsg" class="alert err">
      <i class="fa-solid fa-circle-exclamation"></i>
      <span>{{ errorMsg }}</span>
    </div>
    <div v-if="successMsg" class="alert ok">
      <i class="fa-solid fa-circle-check"></i>
      <span>{{ successMsg }}</span>
    </div>

    <form @submit.prevent="handleRegister">
      <div class="fld">
        <label for="rn">{{ langStore.t("auth.name") }}</label>
        <input id="rn" v-model="form.name" autocomplete="name" placeholder="Nguyễn Văn A" required />
      </div>
      <div class="row2">
        <div class="fld">
          <label for="re">Email</label>
          <input id="re" v-model="form.email" type="email" autocomplete="email" required />
        </div>
        <div class="fld">
          <label for="rp">{{ langStore.t("auth.phone") }}</label>
          <input id="rp" v-model="form.phone" type="tel" autocomplete="tel" placeholder="09xx" required />
        </div>
      </div>
      <div class="fld">
        <label for="rpw">{{ langStore.t("auth.password") }}</label>
        <div class="pw-wrap">
          <input
            id="rpw"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            minlength="6"
            required
          />
          <button
            type="button"
            :aria-label="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
            @click="showPassword = !showPassword"
          >
            <i :class="['fa-solid', showPassword ? 'fa-eye-slash' : 'fa-eye']"></i>
          </button>
        </div>
        <div class="bar" :class="strength.cls" style="margin: 8px 0 4px">
          <i :style="{ width: strength.score * 25 + '%' }"></i>
        </div>
        <span class="hint">{{ strength.label }}</span>
      </div>
      <label class="check">
        <input type="checkbox" required />
        <span>{{ isEn ? "I agree to the terms & privacy policy" : "Tôi đồng ý điều khoản & chính sách bảo mật" }}</span>
      </label>
      <button class="btn pri lg block" type="submit" :disabled="authStore.loading || !!successMsg">
        <span v-if="authStore.loading" class="spinner-border spinner-border-sm"></span>
        {{ isEn ? "Create account" : "Tạo tài khoản" }}
      </button>
    </form>
  </AuthShell>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import AuthShell from "@/components/customer/AuthShell.vue";
import { useAuthStore } from "@/stores/authStore";
import { useLangStore } from "@/stores/langStore";

const authStore = useAuthStore();
const langStore = useLangStore();
const router = useRouter();
const isEn = computed(() => langStore.isEnglish);

const showPassword = ref(false);
const errorMsg = ref("");
const successMsg = ref("");
const form = reactive({
  name: "",
  phone: "",
  email: "",
  password: "",
});

const LABELS_VI = ["Ít nhất 6 ký tự, nên có chữ hoa và số.", "Yếu", "Tạm được", "Mạnh", "Rất mạnh"];
const LABELS_EN = ["At least 6 characters, ideally with capitals and digits.", "Weak", "Fair", "Strong", "Very strong"];
const strength = computed(() => {
  const v = form.password;
  const score = v ? (v.length >= 8) + /[A-Z]/.test(v) + /\d/.test(v) + /\W/.test(v) : 0;
  return {
    score,
    cls: score >= 3 ? "g" : score === 2 ? "y" : "",
    label: (isEn.value ? LABELS_EN : LABELS_VI)[score],
  };
});

const handleRegister = async () => {
  errorMsg.value = "";
  successMsg.value = "";
  try {
    await authStore.register(form);
    successMsg.value = isEn.value
      ? "Account created! Redirecting to the home page..."
      : "Đăng ký tài khoản thành công! Tự động chuyển về trang chủ...";
    setTimeout(() => {
      router.push("/");
    }, 1500);
  } catch (err) {
    errorMsg.value = err.message;
  }
};
</script>
