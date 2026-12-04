import { describe, expect, it } from "vitest";
import { ROLES, hasPermission, canAccessRoute } from "./rbac";

describe("Module 14 - RBAC 4 Roles Permission Matrix", () => {
    it("admin có toàn quyền (*), customer bị chặn mọi quyền vận hành", () => {
        expect(hasPermission(ROLES.ADMIN, "settings:edit")).toBe(true);
        expect(hasPermission(ROLES.ADMIN, "refund:approve")).toBe(true);
        expect(hasPermission(ROLES.CUSTOMER, "pos:operate")).toBe(false);
        expect(hasPermission(ROLES.CUSTOMER, "reservation:create")).toBe(true);
    });

    it("staff vận hành được POS/Bếp nhưng không được duyệt hoàn tiền hay sửa thực đơn", () => {
        expect(hasPermission(ROLES.STAFF, "pos:operate")).toBe(true);
        expect(hasPermission(ROLES.STAFF, "kitchen:update")).toBe(true);
        expect(hasPermission(ROLES.STAFF, "refund:approve")).toBe(false);
        expect(hasPermission(ROLES.STAFF, "menu:manage")).toBe(false);
        expect(hasPermission(ROLES.MANAGER, "refund:approve")).toBe(true);
    });

    it("canAccessRoute chặn guest/customer vào trang quản trị và cho phép đúng role", () => {
        expect(canAccessRoute(null, [ROLES.STAFF, ROLES.MANAGER])).toBe(false);
        expect(canAccessRoute(ROLES.CUSTOMER, [ROLES.STAFF, ROLES.MANAGER])).toBe(false);
        expect(canAccessRoute(ROLES.STAFF, [ROLES.STAFF, ROLES.MANAGER])).toBe(true);
        expect(canAccessRoute(ROLES.ADMIN, [ROLES.MANAGER])).toBe(true);
    });
});