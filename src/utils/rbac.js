export const ROLES = {
    CUSTOMER: "customer",
    STAFF: "staff",
    MANAGER: "manager",
    ADMIN: "admin",
};

const ROLE_PERMISSIONS = {
    customer: ["reservation:create", "takeaway:create", "review:create"],
    staff: ["pos:operate", "kitchen:update", "reservation:checkin", "takeaway:update"],
    manager: [
        "pos:operate",
        "kitchen:update",
        "reservation:checkin",
        "takeaway:update",
        "refund:approve",
        "menu:manage",
        "voucher:manage",
        "staff:view",
    ],
    admin: ["*"], // Toàn quyền hệ thống
};

/** Kiểm tra 1 role có quyền thực hiện hành động cụ thể hay không. */
export const hasPermission = (role, permission) => {
    if (!role || !permission) return false;
    const perms = ROLE_PERMISSIONS[role];
    if (!perms) return false;
    return perms.includes("*") || perms.includes(permission);
};

/** Kiểm tra role hiện tại có được phép vào route yêu cầu danh sách allowedRoles không. */
export const canAccessRoute = (role, allowedRoles = []) => {
    if (!allowedRoles || allowedRoles.length === 0) return true;
    if (!role) return false;
    if (role === ROLES.ADMIN) return true;
    return allowedRoles.includes(role);
};