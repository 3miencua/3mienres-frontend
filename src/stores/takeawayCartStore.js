import { defineStore } from "pinia";

const STORAGE_KEY = "takeaway_cart";

const loadCart = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
        return [];
    }
};

const saveCart = (items) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

export const useTakeawayCartStore = defineStore("takeawayCart", {
    state: () => ({
        items: loadCart(), // [{ id, name, price, image, qty }]
    }),
    getters: {
        itemCount: (state) => state.items.reduce((sum, item) => sum + item.qty, 0),
        subtotal: (state) => state.items.reduce((sum, item) => sum + item.price * item.qty, 0),
    },
    actions: {
        addItem(dish, qty = 1) {
            const id = String(dish.id || dish._id);
            const existing = this.items.find((item) => item.id === id);
            if (existing) {
                existing.qty += qty;
            } else {
                this.items.push({
                    id,
                    name: dish.name,
                    price: Number(dish.price) || 0,
                    image: dish.image || "",
                    qty,
                });
            }
            saveCart(this.items);
        },
        updateQty(id, qty) {
            const targetId = String(id);
            if (qty <= 0) {
                this.removeItem(targetId);
                return;
            }
            const existing = this.items.find((item) => item.id === targetId);
            if (existing) {
                existing.qty = qty;
                saveCart(this.items);
            }
        },
        removeItem(id) {
            const targetId = String(id);
            this.items = this.items.filter((item) => item.id !== targetId);
            saveCart(this.items);
        },
        clearCart() {
            this.items = [];
            saveCart(this.items);
        },
    },
});