import { describe, it, expect } from "vitest";
import { removeVietnameseTones, filterDishes, regionClass, regionLabel, categoryIdOf } from "./menu";

const dishes = [
  { id: 1, name: "Phở bò", region: "Bắc", category: "c2", price: 60000, description: "nước dùng xương" },
  { id: 2, name: "Bún bò Huế", region: "Trung", category: { id: "c2" }, price: 55000 },
  { id: 3, name: "Bánh xèo", region: "Nam", category: "c1", price: 45000 },
  { id: 4, name: "Bò kho", region: "Nam", category: "c3", price: 50000 },
];

describe("utils/menu", () => {
  it("bỏ dấu tiếng Việt", () => {
    expect(removeVietnameseTones("Đặc sản Phở")).toBe("dac san pho");
  });

  it("categoryIdOf đọc được cả id lẫn object", () => {
    expect(categoryIdOf(dishes[0])).toBe("c2");
    expect(categoryIdOf(dishes[1])).toBe("c2");
  });

  it("mặc định gom theo thứ tự danh mục, giữ thứ tự gốc trong danh mục", () => {
    const order = new Map([
      ["c1", 0],
      ["c2", 1],
    ]);
    expect(filterDishes(dishes, { categoryOrder: order }).map((d) => d.id)).toEqual([3, 1, 2, 4]);
  });

  it("tìm không dấu, món khớp tên đứng trước", () => {
    expect(filterDishes(dishes, { query: "bo" }).map((d) => d.id)).toEqual([4, 1, 2]); // "Bò kho" bắt đầu bằng từ khóa; tên ngắn hơn xếp trước
    expect(filterDishes(dishes, { query: "xuong" }).map((d) => d.id)).toEqual([1]);
  });

  it("lọc miền + danh mục và sắp xếp giá", () => {
    expect(filterDishes(dishes, { region: "Nam", sort: "PRICE_DESC" }).map((d) => d.id)).toEqual([4, 3]);
    expect(filterDishes(dishes, { category: "c2", sort: "PRICE_ASC" }).map((d) => d.id)).toEqual([2, 1]);
  });

  it("không đổi mảng gốc", () => {
    const copy = [...dishes];
    filterDishes(dishes, { sort: "NAME_ASC" });
    expect(dishes).toEqual(copy);
  });

  it("nhãn và class miền", () => {
    expect(regionClass("Trung")).toBe("region-trung");
    expect(regionClass("")).toBe("");
    expect(regionLabel("Bắc", true)).toBe("North");
    expect(regionLabel("Lạ", false)).toBe("Lạ");
  });
});
