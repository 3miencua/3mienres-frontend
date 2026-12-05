import { describe, expect, it } from "vitest";
import {
  countByGroup,
  filterReservations,
  findNextUpcoming,
  formatCountdown,
} from "./reservationFilter";

describe("reservationFilter", () => {
  const now = new Date("2026-12-04T10:00:00.000Z");
  const sample = [
    {
      id: "1",
      reservationCode: "RES-101",
      status: "COMPLETED",
      startAt: "2026-12-01T12:00:00.000Z",
      customerName: "An",
      note: "Bàn yên tĩnh",
      tables: [{ name: "Bàn 01" }],
    },
    {
      id: "2",
      reservationCode: "RES-202",
      status: "CONFIRMED",
      startAt: "2026-12-05T10:00:00.000Z",
      customerName: "Bình",
      note: "Sinh nhật",
      tables: [{ name: "VIP 02" }],
    },
    {
      id: "3",
      reservationCode: "RES-203",
      status: "PENDING",
      startAt: "2026-12-04T12:30:00.000Z",
      customerName: "Chi",
      note: "",
      tables: [{ name: "Bàn 05" }],
    },
    {
      id: "4",
      reservationCode: "RES-404",
      status: "CANCELLED",
      startAt: "2026-12-03T18:00:00.000Z",
      customerName: "Dũng",
      note: "Bận việc",
    },
  ];

  it("findNextUpcoming trả về đơn PENDING/CONFIRMED gần nhất trong tương lai", () => {
    const next = findNextUpcoming(sample, now);
    expect(next?.id).toBe("3");
    expect(findNextUpcoming([sample[0], sample[3]], now)).toBeNull();
  });

  it("countByGroup và filterReservations đếm & lọc đúng theo nhóm + từ khóa", () => {
    expect(countByGroup(sample)).toEqual({
      ALL: 4,
      UPCOMING: 2,
      ACTIVE: 0,
      COMPLETED: 1,
      CANCELLED: 1,
    });

    expect(filterReservations(sample, { group: "UPCOMING" }).map((r) => r.id)).toEqual(["2", "3"]);
    expect(filterReservations(sample, { group: "ALL", query: "vip 02" }).map((r) => r.id)).toEqual(["2"]);
    expect(filterReservations(sample, { group: "ALL", query: "res-101" }).map((r) => r.id)).toEqual(["1"]);
  });

  it("formatCountdown hiển thị đúng phút, giờ và ngày (VI/EN)", () => {
    expect(formatCountdown("2026-12-04T10:45:00.000Z", now)).toBe("Còn 45 phút");
    expect(formatCountdown("2026-12-04T12:15:00.000Z", now)).toBe("Còn 2 giờ 15 phút");
    expect(formatCountdown("2026-12-07T10:00:00.000Z", now, true)).toBe("In 3 days");
  });
});
