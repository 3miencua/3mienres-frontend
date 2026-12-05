import { defineStore } from "pinia";

const STORAGE_KEY = "booking_preorder_draft";

const loadDraft = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
};

const saveDraft = (items) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

export const usePreOrderDraftStore = defineStore("preOrderDraft", {
  state: () => ({
    items: loadDraft(), // { [dishId]: qty }
  }),
  getters: {
    totalCount: (state) => Object.values(state.items).reduce((sum, q) => sum + (Number(q) || 0), 0),
    qtyOf: (state) => (id) => Number(state.items[String(id)] || 0),
  },
  actions: {
    addDish(dishId, qty = 1) {
      if (!dishId) return;
      const id = String(dishId);
      const next = (Number(this.items[id]) || 0) + qty;
      if (next <= 0) {
        delete this.items[id];
      } else {
        this.items[id] = next;
      }
      saveDraft(this.items);
    },
    setQuantity(dishId, qty) {
      if (!dishId) return;
      const id = String(dishId);
      const q = Number(qty) || 0;
      if (q <= 0) {
        delete this.items[id];
      } else {
        this.items[id] = q;
      }
      saveDraft(this.items);
    },
    removeDish(dishId) {
      if (!dishId) return;
      delete this.items[String(dishId)];
      saveDraft(this.items);
    },
    clear() {
      this.items = {};
      saveDraft(this.items);
    },
  },
});
