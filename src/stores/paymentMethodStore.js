import { defineStore } from "pinia";
import api from "../services/api";

// Thẻ đã lưu qua VNPay Token. Server chỉ trả hãng thẻ, 4 số cuối, ngân hàng: không bao giờ có số thẻ hay token.
export const usePaymentMethodStore = defineStore("paymentMethod", {
  state: () => ({
    cards: [],
    tokenEnabled: false,
    loaded: false,
    loading: false,
  }),
  getters: {
    defaultCard: (s) => s.cards.find((c) => c.isDefault) || s.cards[0] || null,
  },
  actions: {
    async fetchCards() {
      this.loading = true;
      try {
        const res = await api.get("/payment-methods");
        this.cards = res.data.cards || [];
        this.tokenEnabled = Boolean(res.data.tokenEnabled);
        this.loaded = true;
      } catch (err) {
        this.cards = [];
        this.tokenEnabled = false;
      } finally {
        this.loading = false;
      }
    },
    // Trả về link VNPay để khách nhập thẻ; trình duyệt sẽ quay về /ho-so?tab=payment&card=...
    async startAddCard(cardType) {
      try {
        const res = await api.post("/payment-methods/vnpay", { cardType });
        return res.data.url;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Chưa mở được trang lưu thẻ, bạn thử lại nhé");
      }
    },
    async removeCard(id) {
      try {
        await api.delete(`/payment-methods/${id}`);
        await this.fetchCards();
      } catch (err) {
        throw new Error(err.response?.data?.message || "Chưa xóa được thẻ, bạn thử lại nhé");
      }
    },
    async setDefault(id) {
      try {
        await api.patch(`/payment-methods/${id}/default`);
        await this.fetchCards();
      } catch (err) {
        throw new Error(err.response?.data?.message || "Chưa đổi được thẻ mặc định, bạn thử lại nhé");
      }
    },
  },
});
