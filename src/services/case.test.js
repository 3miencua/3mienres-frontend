import { describe, it, expect } from "vitest";
import { camelizeKeys, snakeizeKeys } from "./case";

describe("camelizeKeys", () => {
  it("đổi key snake_case sang camelCase, kể cả lồng nhau và trong mảng", () => {
    const input = { customer_name: "An", deposit_info: { paid_at: 1 }, table_list: [{ table_number: 3 }] };
    expect(camelizeKeys(input)).toEqual({
      customerName: "An",
      depositInfo: { paidAt: 1 },
      tableList: [{ tableNumber: 3 }],
    });
  });

  it("không đổi giá trị chuỗi", () => {
    expect(camelizeKeys({ status: "no_show" })).toEqual({ status: "no_show" });
  });

  it("giữ nguyên giá trị không phải object thường", () => {
    const d = new Date(0);
    expect(camelizeKeys({ created_at: d }).createdAt).toBe(d);
    expect(camelizeKeys(null)).toBeNull();
    expect(camelizeKeys("a_b")).toBe("a_b");
  });

  it("giữ nguyên key bắt đầu bằng gạch dưới", () => {
    expect(camelizeKeys({ _id: 1 })).toEqual({ _id: 1 });
  });
});

describe("snakeizeKeys", () => {
  it("đổi key camelCase sang snake_case", () => {
    expect(snakeizeKeys({ newPassword: "x", items: [{ dishId: 1 }] })).toEqual({
      new_password: "x",
      items: [{ dish_id: 1 }],
    });
  });

  it("đi hai chiều ra lại đúng dữ liệu ban đầu", () => {
    const o = { reservationCode: "R1", guestInfo: { phoneNumber: "09" } };
    expect(camelizeKeys(snakeizeKeys(o))).toEqual(o);
  });

  it("bỏ qua FormData", () => {
    const fd = new FormData();
    expect(snakeizeKeys(fd)).toBe(fd);
  });
});
