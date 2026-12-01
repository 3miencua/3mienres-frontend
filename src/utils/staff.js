// Nhãn + class badge cho trang Quản lý nhân sự.

export const DEPARTMENTS = {
  MANAGEMENT: "Ban Quản Lý",
  SERVICE: "Tiếp Tân & Phục Vụ",
  KITCHEN: "Nhà Bếp (Kitchen)",
  CASHIER: "Thu Ngân",
  WAREHOUSE: "Thủ Kho",
  GENERAL: "Chung",
};

export const SHIFTS = {
  MORNING: "Ca Sáng (06h - 14h)",
  AFTERNOON: "Ca Chiều (14h - 22h)",
  EVENING: "Ca Tối (18h - 23h)",
  FULLTIME: "Full-time",
};

export const ROLES = {
  staff: "Nhân Viên (Staff)",
  manager: "Quản Lý (Manager)",
  admin: "Quản Trị Viên (Admin)",
};

const DEPARTMENT_CLASS = {
  MANAGEMENT: "bg-primary bg-opacity-15 text-primary",
  KITCHEN: "bg-warning bg-opacity-20 text-dark",
  SERVICE: "bg-success bg-opacity-15 text-success",
  CASHIER: "bg-info bg-opacity-15 text-info",
  WAREHOUSE: "bg-secondary bg-opacity-15 text-secondary",
};

const ROLE_CLASS = {
  admin: "bg-danger text-white",
  manager: "bg-primary text-white",
  staff: "bg-secondary text-white",
};

export const departmentLabel = (dept) => DEPARTMENTS[dept] || dept || "Chung";
export const departmentBadgeClass = (dept) => DEPARTMENT_CLASS[dept] || "bg-light text-dark border";
export const shiftLabel = (s) => SHIFTS[s] || s || "Full-time";
export const roleLabel = (r) => ROLES[r] || "Khách Hàng";
export const roleBadgeClass = (r) => ROLE_CLASS[r] || "bg-light text-dark";

/** "2026-12-01" từ Date/chuỗi ngày; không có thì lấy hôm nay. */
export const toDateInput = (value) => (value ? new Date(value) : new Date()).toISOString().split("T")[0];
