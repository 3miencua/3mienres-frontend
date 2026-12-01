import { describe, it, expect } from "vitest";
import { timingOf, tableNumbersOf, idOf } from "./posTiming";

const T0 = new Date("2026-01-01T18:00:00Z").getTime();
const min = (n) => n * 60000;

describe("timingOf", () => {
  const s = { checkInTime: new Date(T0).toISOString(), expectedEndTime: new Date(T0 + min(90)).toISOString() };

  it("đang trong giờ: tính phút đã ngồi và phần trăm", () => {
    const t = timingOf(s, T0 + min(45));
    expect(t).toMatchObject({ elapsed: 45, over: false, overBy: 0, pct: 50 });
    expect(t.endLabel).not.toBe("");
  });

  it("quá giờ: over = true, overBy đúng, pct tối đa 100", () => {
    expect(timingOf(s, T0 + min(100))).toMatchObject({ elapsed: 100, over: true, overBy: 10, pct: 100 });
  });

  it("vừa vào: thanh vẫn hiện tối thiểu 4%", () => {
    expect(timingOf(s, T0).pct).toBe(4);
  });

  it("thiếu giờ vào/ra thì dùng số liệu server gửi", () => {
    expect(timingOf({ elapsedMinutes: 30, isOverTime: true }, T0)).toMatchObject({
      elapsed: 30,
      over: true,
      overBy: 0,
      pct: 100,
      endLabel: "",
    });
  });
});

describe("tableNumbersOf / idOf", () => {
  it("ghép số bàn", () => {
    expect(tableNumbersOf({ tables: [{ tableNumber: 3 }, { tableNumber: 4 }] })).toBe("3 + 4");
    expect(tableNumbersOf({ tables: [] })).toBe("?");
    expect(tableNumbersOf(null)).toBe("?");
  });

  it("lấy id từ object hoặc giá trị thô", () => {
    expect(idOf({ id: 7 })).toBe(7);
    expect(idOf(7)).toBe(7);
    expect(idOf(null)).toBeNull();
  });
});
