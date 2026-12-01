// Hàm thuần cho màn Lịch đặt bàn (định dạng giờ/ngày, màu trạng thái, đầu tuần).

export const formatHour = (iso) => (iso ? new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "");

export const formatDateVn = (d) =>
  d ? new Date(d).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";

export const formatFullDateTime = (iso) => (iso ? `${formatHour(iso)} - ${new Date(iso).toLocaleDateString("vi-VN")}` : "");

const STATUS_CLASS = {
  CONFIRMED: "bg-success text-white",
  ARRIVED: "bg-primary text-white",
  NO_SHOW: "bg-dark text-white",
  CANCELLED: "bg-danger text-white",
  COMPLETED: "bg-secondary text-white",
};
const DEFAULT_CLASS = "bg-warning text-dark";

/** Badge trạng thái (bảng, modal). */
export const statusBadgeClass = (status) => STATUS_CLASS[status] || DEFAULT_CLASS;

/** Chip sự kiện trong lịch tháng: đơn hủy dùng nền nhạt để không lấn các đơn khác. */
export const statusChipClass = (status) =>
  status === "CANCELLED" ? "bg-danger bg-opacity-25 text-danger" : statusBadgeClass(status);

/** Thứ Hai của tuần chứa ngày `d` (tuần VN bắt đầu từ Thứ Hai). */
export function getStartOfWeek(d) {
  const date = new Date(d);
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return date;
}
