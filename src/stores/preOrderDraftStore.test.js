import { beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { usePreOrderDraftStore } from "./preOrderDraftStore";

describe("preOrderDraftStore", () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it("lưu tạm món đã chọn ở Thực đơn và cộng dồn số lượng vào localStorage", () => {
    const draft = usePreOrderDraftStore();
    draft.addDish("dish-1", 1);
    draft.addDish("dish-1", 2);
    draft.addDish("dish-2", 1);

    expect(draft.qtyOf("dish-1")).toBe(3);
    expect(draft.totalCount).toBe(4);
    expect(JSON.parse(localStorage.getItem("booking_preorder_draft"))).toEqual({
      "dish-1": 3,
      "dish-2": 1,
    });
  });

  it("cập nhật số lượng, xóa món khi <= 0 và dọn sạch khi clear()", () => {
    const draft = usePreOrderDraftStore();
    draft.setQuantity("dish-1", 2);
    draft.setQuantity("dish-1", 0);

    expect(draft.qtyOf("dish-1")).toBe(0);
    expect(draft.totalCount).toBe(0);

    draft.addDish("dish-3", 2);
    draft.clear();
    expect(draft.items).toEqual({});
    expect(JSON.parse(localStorage.getItem("booking_preorder_draft"))).toEqual({});
  });
});
