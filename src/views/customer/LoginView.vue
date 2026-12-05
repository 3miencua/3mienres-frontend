<template>
  <AuthShell
    :kick="isEn ? 'Welcome back' : 'Chào bạn quay lại'"
    :title="isEn ? 'A home-cooked meal is waiting' : 'Mâm cơm quê nhà đang chờ'"
    :desc="
      isEn
        ? 'Sign in to see your bookings, earn points every season and cancel quickly with automatic refunds.'
        : 'Đăng nhập để xem bàn đã đặt, tích điểm theo mùa lúa và hủy bàn nhanh với hoàn tiền tự động.'
    "
  >
    <h1>{{ isEn ? "Sign in" : "Đăng nhập" }}</h1>
    <p class="sub">
      {{ isEn ? "No account yet?" : "Chưa có tài khoản?" }}
      <router-link class="lnk" to="/register">{{ isEn ? "Register" : "Đăng ký" }}</router-link>
    </p>

    <div v-if="route.query.redirect" class="alert info">
      <i class="fa-solid fa-lock"></i>
      <span>
        {{ isEn ? "Sign in to continue to" : "Đăng nhập để tiếp tục tới" }} <b>{{ route.query.redirect }}</b>
      </span>
    </div>
    <div v-if="errorMsg" class="alert err">
      <i class="fa-solid fa-circle-exclamation"></i>
      <span>{{ errorMsg }}</span>
    </div>

    <form @submit.prevent="handleLogin">
      <div class="fld">
        <label for="em">Email</label>
        <input id="em" v-model="email" type="email" autocomplete="email" required />
      </div>
      <div class="fld">
        <label for="pw">{{ langStore.t("auth.password") }}</label>
        <div class="pw-wrap">
          <input id="pw" v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" required />
          <button
            type="button"
            :aria-label="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
            @click="showPassword = !showPassword"
          >
            <i :class="['fa-solid', showPassword ? 'fa-eye-slash' : 'fa-eye']"></i>
          </button>
        </div>
      </div>
      <label class="check">
        <input type="checkbox" checked />
        {{ isEn ? "Keep me signed in" : "Ghi nhớ đăng nhập" }}
      </label>
      <button class="btn pri lg block" type="submit" :disabled="authStore.loading">
        <span v-if="authStore.loading" class="spinner-border spinner-border-sm"></span>
        {{ isEn ? "Sign in" : "Đăng nhập" }}
      </button>
    </form>
  </AuthShell>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import AuthShell from "@/components/customer/AuthShell.vue";
import { useAuthStore } from "@/stores/authStore";
import { useLangStore } from "@/stores/langStore";

const authStore = useAuthStore();
const langStore = useLangStore();
const router = useRouter();
const route = useRoute();
const isEn = computed(() => langStore.isEnglish);

const email = ref("");
const password = ref("");
const showPassword = ref(false);
const errorMsg = ref("");

const handleLogin = async () => {
  errorMsg.value = "";
  try {
    await authStore.login(email.value, password.value);
    let defaultRedirect = "/";
    if (authStore.user?.role === "staff") {
      defaultRedirect = "/pos";
    } else if (authStore.user?.role === "manager") {
      defaultRedirect = "/manage";
    } else if (authStore.user?.role === "admin") {
      defaultRedirect = "/admin/settings";
    }
    router.push(route.query.redirect || defaultRedirect);
  } catch (err) {
    errorMsg.value = err.message;
  }
};
</script>
