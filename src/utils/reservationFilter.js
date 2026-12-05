export const STATUS_GROUPS = {
  ALL: null,
  UPCOMING: ["PENDING", "CONFIRMED"],
  ACTIVE: ["CHECKED_IN", "SEATED"],
  COMPLETED: ["COMPLETED"],
  CANCELLED: ["CANCELLED", "NO_SHOW"],
};

/** Tìm đơn đặt bàn sắp tới gần nhất (PENDING / CONFIRMED và startAt >= now). */
export const findNextUpcoming = (list = [], now = new Date()) => {
  const nowMs = new Date(now).getTime();
  const candidates = (list || [])
    .filter((r) => STATUS_GROUPS.UPCOMING.includes(r.status) && new Date(r.startAt).getTime() >= nowMs)
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
  return candidates[0] || null;
};

/** Đếm số đơn theo từng nhóm trạng thái để hiển thị trên tab. */
export const countByGroup = (list = []) => {
  const counts = { ALL: 0, UPCOMING: 0, ACTIVE: 0, COMPLETED: 0, CANCELLED: 0 };
  for (const r of list || []) {
    counts.ALL += 1;
    if (STATUS_GROUPS.UPCOMING.includes(r.status)) counts.UPCOMING += 1;
    else if (STATUS_GROUPS.ACTIVE.includes(r.status)) counts.ACTIVE += 1;
    else if (STATUS_GROUPS.COMPLETED.includes(r.status)) counts.COMPLETED += 1;
    else if (STATUS_GROUPS.CANCELLED.includes(r.status)) counts.CANCELLED += 1;
  }
  return counts;
};

/** Lọc danh sách đặt bàn theo nhóm trạng thái và từ khóa tìm kiếm (mã, tên, SĐT, ghi chú, tên bàn). */
export const filterReservations = (list = [], { group = "ALL", query = "" } = {}) => {
  const allowedStatuses = STATUS_GROUPS[group] || null;
  const q = String(query || "").trim().toLowerCase();

  return (list || []).filter((r) => {
    if (allowedStatuses && !allowedStatuses.includes(r.status)) return false;
    if (!q) return true;

    const tableNames = (r.tables || [])
      .map((t) => (typeof t === "string" ? t : t?.name || t?.code || ""))
      .join(" ");
    const haystack = [r.reservationCode, r.customerName, r.customerPhone, r.note, tableNames]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
};

/** Định dạng chuỗi đếm ngược ngắn gọn cho đơn sắp tới. */
export const formatCountdown = (startAt, now = new Date(), isEn = false) => {
  const diffMs = new Date(startAt).getTime() - new Date(now).getTime();
  if (!Number.isFinite(diffMs) || diffMs <= 0) {
    return isEn ? "Starting soon" : "Sắp đến giờ";
  }

  const totalMins = Math.floor(diffMs / 60000);
  if (totalMins < 60) {
    return isEn ? `In ${Math.max(1, totalMins)}m` : `Còn ${Math.max(1, totalMins)} phút`;
  }

  const totalHours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (totalHours < 24) {
    return isEn
      ? `In ${totalHours}h ${mins}m`
      : `Còn ${totalHours} giờ${mins > 0 ? ` ${mins} phút` : ""}`;
  }

  const days = Math.floor(totalHours / 24);
  return isEn ? `In ${days} day${days > 1 ? "s" : ""}` : `Còn ${days} ngày`;
};
