// Tính giờ ngồi của một lượt ăn tại quầy (POS). Hàm thuần: nhận `now` từ ngoài để dễ test.

export const timeOf = (value) =>
  value ? new Date(value).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "Chưa rõ";

// → { elapsed (phút), over (quá giờ?), overBy (phút), pct (độ dài thanh 4–100), endLabel ("19:30") }
export function timingOf(s, now = Date.now()) {
  const start = s.checkInTime ? new Date(s.checkInTime).getTime() : null;
  const end = s.expectedEndTime ? new Date(s.expectedEndTime).getTime() : null;
  const elapsed = start ? Math.max(0, Math.floor((now - start) / 60000)) : s.elapsedMinutes || 0;
  const over = end ? now > end : !!s.isOverTime;
  const overBy = end && over ? Math.floor((now - end) / 60000) : 0;
  let pct = 0;
  if (start && end && end > start) pct = Math.min(100, ((now - start) / (end - start)) * 100);
  else if (over) pct = 100;
  return { elapsed, over, overBy, pct: Math.max(4, Math.round(pct)), endLabel: end ? timeOf(end) : "" };
}

// "3 + 4" cho lượt ăn ghép bàn
export const tableNumbersOf = (s) =>
  (s?.tables || [])
    .filter(Boolean)
    .map((t) => t.tableNumber || t)
    .join(" + ") || "?";

export const idOf = (x) => (x && typeof x === "object" ? x.id : x);
