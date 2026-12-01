import { defineStore } from "pinia";
import { auth as authApi, users as usersApi } from "@/api";
import { errorMessage } from "@/api";
import { reconnectSocket } from "@/services/socket";

const storedUser = () => JSON.parse(localStorage.getItem("user") || "null");
const toIds = (list) => (list || []).map((f) => (f?.id || f).toString());

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: storedUser(),
    token: localStorage.getItem("token") || null,
    favoriteDishIds: toIds(storedUser()?.favorites),
    favoriteDishes: [],
    loading: false,
    error: null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === "admin" || state.user?.role === "manager",
    isStaff: (state) => ["staff", "manager", "admin"].includes(state.user?.role),
    isFavorite: (state) => (dishId) => !!dishId && state.favoriteDishIds.includes(dishId.toString()),
  },
  actions: {
    // data = { accessToken, user }. Refresh token do backend đặt trong cookie HttpOnly, frontend không lưu
    setAuth(data) {
      this.token = data.accessToken;
      this.setUser(data.user);
      localStorage.setItem("token", this.token);
      localStorage.removeItem("refreshToken"); // dọn token kiểu cũ nếu còn
      reconnectSocket(); // nhận quyền realtime theo tài khoản mới
    },
    setUser(user) {
      this.user = user;
      this.favoriteDishIds = toIds(user?.favorites);
      localStorage.setItem("user", JSON.stringify(user));
    },
    // Chạy action đăng nhập/đăng ký: ghi lỗi vào state rồi ném lại nguyên ApiError
    async runAuth(fn) {
      this.loading = true;
      this.error = null;
      try {
        const res = await fn();
        this.setAuth(res.data);
        return res;
      } catch (err) {
        this.error = errorMessage(err);
        throw err;
      } finally {
        this.loading = false;
      }
    },
    async login(email, password) {
      const res = await this.runAuth(() => authApi.login({ email, password }));
      await this.fetchFavorites();
      return res;
    },
    register(payload) {
      return this.runAuth(() => authApi.register(payload));
    },
    async fetchMe() {
      const user = await authApi.me();
      this.setUser(user);
      return user;
    },
    async logout() {
      await authApi.logout().catch(() => {}); // token có thể đã hết hạn
      this.token = null;
      this.user = null;
      this.favoriteDishIds = [];
      this.favoriteDishes = [];
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      reconnectSocket();
    },
    async fetchFavorites() {
      if (!this.token) return [];
      try {
        this.favoriteDishes = (await usersApi.myFavorites()) || [];
        this.favoriteDishIds = toIds(this.favoriteDishes);
      } catch (err) {
        console.error("Lỗi tải món yêu thích:", err);
      }
      return this.favoriteDishes;
    },
    async toggleFavorite(dishId) {
      if (!this.token) throw new Error("Vui lòng đăng nhập để lưu món yêu thích!");
      const strId = dishId.toString();
      const res = await usersApi.toggleFavorite(strId);
      if (res.data.isFavorite) {
        if (!this.favoriteDishIds.includes(strId)) this.favoriteDishIds.push(strId);
      } else {
        this.favoriteDishIds = this.favoriteDishIds.filter((id) => id !== strId);
        this.favoriteDishes = this.favoriteDishes.filter((d) => (d.id || d).toString() !== strId);
      }
      if (this.user) {
        this.user.favorites = [...this.favoriteDishIds];
        localStorage.setItem("user", JSON.stringify(this.user));
      }
      return res;
    },
  },
});
