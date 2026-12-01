import { defineStore } from "pinia";
import { paymentMethods as pmApi } from "@/api";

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
        const data = await pmApi.list();
        this.cards = data?.cards || [];
        this.tokenEnabled = Boolean(data?.tokenEnabled);
        this.loaded = true;
      } catch {
        this.cards = [];
        this.tokenEnabled = false;
      } finally {
        this.loading = false;
      }
    },
    // Trả về link VNPay để khách nhập thẻ; trình duyệt sẽ quay về /ho-so?tab=payment&card=...
    async startAddCard(cardType) {
      const res = await pmApi.startAddVnpay({ cardType });
      return res.data.url;
    },
    async removeCard(id) {
      await pmApi.remove(id);
      await this.fetchCards();
    },
    async setDefault(id) {
      await pmApi.setDefault(id);
      await this.fetchCards();
    },
  },
});
