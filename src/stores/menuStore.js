import { defineStore } from "pinia";
import { menu as menuApi, errorMessage } from "@/api";

export const useMenuStore = defineStore("menu", {
  state: () => ({
    categories: [],
    dishes: [],
    dishesMeta: { page: 1, limit: 100, total: 0, totalPages: 0 },
    currentDish: null,
    loading: false,
    error: null,
  }),
  actions: {
    async fetchCategories() {
      try {
        this.categories = await menuApi.categories();
      } catch (err) {
        console.error("Lỗi lấy danh mục:", err);
      }
      return this.categories;
    },
    // Lỗi chỉ ghi vào state.error (các trang khách hiển thị khối "tải lại")
    async fetchDishes(params = {}) {
      this.loading = true;
      this.error = null;
      try {
        const { items, meta } = await menuApi.dishes(params);
        this.dishes = items;
        this.dishesMeta = { page: 1, limit: 100, total: 0, totalPages: 0, ...meta };
      } catch (err) {
        this.error = errorMessage(err) || "Lỗi tải danh sách món ăn";
      } finally {
        this.loading = false;
      }
      return this.dishes;
    },
    async fetchDishBySlug(slug) {
      this.loading = true;
      try {
        this.currentDish = await menuApi.dishBySlug(slug);
        return this.currentDish;
      } catch (err) {
        this.error = errorMessage(err);
        throw err;
      } finally {
        this.loading = false;
      }
    },
    async toggleAvailability(dishId) {
      const res = await menuApi.toggleAvailability(dishId);
      const dish = this.dishes.find((d) => d.id === dishId);
      if (dish) dish.availability = res.data.availability;
      return res;
    },
    async createDish(payload) {
      const res = await menuApi.createDish(payload);
      await this.fetchDishes();
      return res;
    },
    async updateDish(dishId, payload) {
      const res = await menuApi.updateDish(dishId, payload);
      await this.fetchDishes();
      return res;
    },
    async deleteDish(dishId) {
      const res = await menuApi.removeDish(dishId);
      this.dishes = this.dishes.filter((d) => d.id !== dishId);
      return res;
    },
  },
});
