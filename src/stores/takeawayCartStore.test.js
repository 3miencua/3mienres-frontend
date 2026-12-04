import { beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useTakeawayCartStore } from "./takeawayCartStore";

describe("Module 13A - takeawayCartStore (Pinia)", () => {
    beforeEach(() => {
        localStorage.clear();
        setActivePinia(createPinia());
    });

    it("cộng dồn số lượng khi thêm trùng món và tính đúng itemCount + subtotal", () => {
        const cart = useTakeawayCartStore();

        cart.addItem({ _id: "d1", name: "Cua Rang Me", price: 320000 }, 1);
        cart.addItem({ _id: "d1", name: "Cua Rang Me", price: 320000 }, 2);
        cart.addItem({ _id: "d2", name: "Lẩu Cua", price: 450000 }, 1);

        expect(cart.items).toHaveLength(2);
        expect(cart.itemCount).toBe(4);
        expect(cart.subtotal).toBe(320000 * 3 + 450000);
    });

    it("tự xóa món khỏi giỏ khi updateQty <= 0 và clearCart dọn sạch giỏ", () => {
        const cart = useTakeawayCartStore();
        cart.addItem({ _id: "d1", name: "Cua Rang Me", price: 320000 }, 2);

        cart.updateQty("d1", 0);
        expect(cart.items).toHaveLength(0);
        expect(cart.subtotal).toBe(0);

        cart.addItem({ _id: "d2", name: "Lẩu Cua", price: 450000 }, 1);
        cart.clearCart();
        expect(cart.itemCount).toBe(0);
    });
});