import { describe, expect, it } from "vitest";
import { departmentBadgeClass, departmentLabel, roleLabel, shiftLabel, toDateInput } from "./staff";

describe("utils/staff", () => {
  it("nhãn có giá trị mặc định khi thiếu/không biết", () => {
    expect(departmentLabel("KITCHEN")).toBe("Nhà Bếp (Kitchen)");
    expect(departmentLabel("LAB")).toBe("LAB");
    expect(departmentLabel()).toBe("Chung");
    expect(shiftLabel()).toBe("Full-time");
    expect(roleLabel("manager")).toBe("Quản Lý (Manager)");
    expect(roleLabel("customer")).toBe("Khách Hàng");
    expect(departmentBadgeClass("X")).toBe("bg-light text-dark border");
  });

  it("toDateInput trả về YYYY-MM-DD", () => {
    expect(toDateInput("2026-03-05T10:00:00Z")).toBe("2026-03-05");
    expect(toDateInput()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
