import { describe, it, expect } from "vitest";
import { getStartOfWeek, statusBadgeClass, statusChipClass, formatHour } from "./reservationCalendar";

describe("reservationCalendar", () => {
  it("getStartOfWeek trả về Thứ Hai", () => {
    expect(getStartOfWeek(new Date(2026, 11, 6)).getDate()).toBe(30); // CN 6/12 → T2 30/11
    expect(getStartOfWeek(new Date(2026, 11, 1)).getDate()).toBe(30); // T3 1/12
    expect(getStartOfWeek(new Date(2026, 10, 30)).getDate()).toBe(30); // T2 giữ nguyên
  });

  it("màu trạng thái", () => {
    expect(statusBadgeClass("CANCELLED")).toBe("bg-danger text-white");
    expect(statusChipClass("CANCELLED")).toBe("bg-danger bg-opacity-25 text-danger");
    expect(statusChipClass("CONFIRMED")).toBe(statusBadgeClass("CONFIRMED"));
    expect(statusBadgeClass("PENDING")).toBe("bg-warning text-dark");
  });

  it("formatHour rỗng khi thiếu giá trị", () => {
    expect(formatHour(null)).toBe("");
  });
});
