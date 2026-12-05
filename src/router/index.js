import { createRouter, createWebHistory } from "vue-router";
import { toast } from "@/composables/useToast";
import { useAuthStore } from "@/stores/authStore";

// Layout khách + trang chủ nạp sẵn (trang vào đầu tiên); mọi trang khác chỉ tải khi mở tới.
// Layouts
import CustomerLayout from "@/layouts/CustomerLayout.vue";
const AdminLayout = () => import("@/layouts/AdminLayout.vue");

// Customer Views
import HomeView from "@/views/customer/HomeView.vue";
const MenuView = () => import("@/views/customer/MenuView.vue");
const DishDetailView = () => import("@/views/customer/DishDetailView.vue");
const ReservationView = () => import("@/views/customer/ReservationView.vue");
const TrackReservationView = () => import("@/views/customer/TrackReservationView.vue");
const RankLoyaltyView = () => import("@/views/customer/RankLoyaltyView.vue");
const LoginView = () => import("@/views/customer/LoginView.vue");
const RegisterView = () => import("@/views/customer/RegisterView.vue");
const GuestOrderView = () => import("@/views/customer/GuestOrderView.vue");
const ProfileView = () => import("@/views/customer/ProfileView.vue");
const PaymentView = () => import("@/views/customer/PaymentView.vue");
const PaymentResultView = () => import("@/views/customer/PaymentResultView.vue");
const SetMenuView = () => import("@/views/customer/SetMenuView.vue");
const TakeawayCheckoutView = () => import("@/views/customer/TakeawayCheckoutView.vue");
const PolicyView = () => import("@/views/customer/PolicyView.vue");
const AboutView = () => import("@/views/customer/AboutView.vue");
const NotFoundView = () => import("@/views/NotFoundView.vue");

// Admin / POS Views
const DashboardView = () => import("@/views/admin/DashboardView.vue");
const TableGridManagerView = () => import("@/views/admin/TableGridManagerView.vue");
const ReservationManagerView = () => import("@/views/admin/ReservationManagerView.vue");
const ReservationCalendarView = () => import("@/views/admin/ReservationCalendarView.vue");
const POSDiningSessionView = () => import("@/views/admin/POSDiningSessionView.vue");
const MenuManagerView = () => import("@/views/admin/MenuManagerView.vue");
const KitchenView = () => import("@/views/admin/KitchenView.vue");
const PrintInvoiceView = () => import("@/views/admin/PrintInvoiceView.vue");
const VoucherManagerView = () => import("@/views/admin/VoucherManagerView.vue");
const StaffManagerView = () => import("@/views/admin/StaffManagerView.vue");
const AuditLogView = () => import("@/views/admin/AuditLogView.vue");
const SettingsView = () => import("@/views/admin/SettingsView.vue");
const PolicySettingsView = () => import("@/views/admin/PolicySettingsView.vue");
const TierManagerView = () => import("@/views/admin/TierManagerView.vue");
const ReviewManagerView = () => import("@/views/admin/ReviewManagerView.vue");
const UserManagerView = () => import("@/views/admin/UserManagerView.vue");

const routes = [
  {
    path: "/",
    component: CustomerLayout,
    children: [
      { path: "", name: "home", component: HomeView },
      { path: "thuc-don", name: "menu", component: MenuView },
      { path: "mon-an/:slug", name: "dish-detail", component: DishDetailView, alias: ["mon an/:slug", "mon-an/:slug(.*)"] },
      { path: "dat-ban", name: "reservation", component: ReservationView },
      { path: "tra-cuu", name: "track-order", component: TrackReservationView },
      { path: "thanh-toan/coc/:code", name: "deposit-payment", component: PaymentView },
      { path: "thanh-toan/ket-qua", name: "payment-result", component: PaymentResultView },
      { path: "hang-thanh-vien", name: "loyalty", component: RankLoyaltyView },
      { path: "thuc-don-tai-ban", name: "guest-order", component: GuestOrderView, alias: ["goi-mon"] },
      {
        path: "ho-so",
        name: "profile",
        component: ProfileView,
        meta: { requiresAuth: true, roles: ["customer", "staff"] },
        alias: ["ho so", "tai-khoan", "tai khoan", "profile", "user/profile"],
      },
      { path: "login", name: "login", component: LoginView },
      { path: "register", name: "register", component: RegisterView },
      { path: "mam-com", name: "set-menus", component: SetMenuView, alias: ["sets"] },
      { path: "mang-di", name: "takeaway", component: TakeawayCheckoutView, alias: ["cart", "checkout"] },
      { path: "chinh-sach", name: "policy", component: PolicyView, alias: ["policy"] },
      { path: "cau-chuyen", name: "about", component: AboutView, alias: ["about"] },
    ],
  },
  // 1. Phân hệ Quầy & Bếp (/pos) — dành cho Staff, Manager, Admin
  {
    path: "/pos",
    component: AdminLayout,
    meta: { requiresAuth: true, roles: ["staff", "manager", "admin"] },
    children: [
      { path: "", name: "pos-main", component: POSDiningSessionView },
      { path: "kitchen", name: "pos-kitchen", component: KitchenView },
      { path: "invoice/:sessionId", name: "pos-invoice-print", component: PrintInvoiceView },
    ],
  },
  // 2. Phân hệ Điều hành nhà hàng (/manage) — dành cho Manager & Admin (Staff vào được Đặt bàn/Lịch)
  {
    path: "/manage",
    component: AdminLayout,
    meta: { requiresAuth: true, roles: ["staff", "manager", "admin"] },
    children: [
      { path: "", name: "manage-dashboard", component: DashboardView, meta: { roles: ["manager", "admin"] } },
      { path: "reservations", name: "manage-reservations", component: ReservationManagerView },
      { path: "calendar", name: "manage-calendar", component: ReservationCalendarView },
      { path: "tables", name: "manage-tables", component: TableGridManagerView, meta: { roles: ["manager", "admin"] } },
      { path: "menu", name: "manage-menu", component: MenuManagerView, meta: { roles: ["manager", "admin"] } },
      { path: "vouchers", name: "manage-vouchers", component: VoucherManagerView, meta: { roles: ["manager", "admin"] } },
      { path: "reviews", name: "manage-reviews", component: ReviewManagerView, meta: { roles: ["manager", "admin"] } },
      { path: "users", name: "manage-users", component: UserManagerView, meta: { roles: ["manager", "admin"] } },
    ],
  },
  // 3. Phân hệ Quản trị hệ thống (/admin) — chỉ dành riêng cho Admin
  {
    path: "/admin",
    component: AdminLayout,
    meta: { requiresAuth: true, roles: ["admin"] },
    children: [
      { path: "", redirect: "/admin/settings" },
      { path: "staff", name: "admin-staff", component: StaffManagerView },
      { path: "tiers", name: "admin-tiers", component: TierManagerView },
      { path: "policy", name: "admin-policy", component: PolicySettingsView },
      { path: "settings", name: "admin-settings", component: SettingsView },
      { path: "audit-logs", name: "admin-audit", component: AuditLogView },
    ],
  },
  // Redirect tương thích ngược các link cũ /admin/*
  { path: "/admin/dashboard", redirect: "/manage" },
  { path: "/admin/pos", redirect: "/pos" },
  { path: "/admin/kitchen", redirect: "/pos/kitchen" },
  { path: "/admin/reservations", redirect: "/manage/reservations" },
  { path: "/admin/calendar", redirect: "/manage/calendar" },
  { path: "/admin/tables", redirect: "/manage/tables" },
  { path: "/admin/menu", redirect: "/manage/menu" },
  { path: "/admin/vouchers", redirect: "/manage/vouchers" },
  { path: "/admin/reviews", redirect: "/manage/reviews" },
  { path: "/admin/users", redirect: "/manage/users" },
  { path: "/admin/invoice/:sessionId", redirect: (to) => `/pos/invoice/${to.params.sessionId}` },
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: NotFoundView,
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

// Guard kiểm tra đăng nhập & quyền truy cập theo từng vai trò (Role-based Access Control)
router.beforeEach((to) => {
  const auth = useAuthStore();
  const { token, user } = auth;

  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);

  if (requiresAuth) {
    if (!token || !user) {
      return { name: "login", query: { redirect: to.fullPath } };
    }

    // Nếu là nhân viên (staff) truy cập trang không có quyền -> Chuyển thẳng vào POS
    if (user.role === "staff") {
      const staffForbidden = to.matched.some((record) => record.meta.roles && !record.meta.roles.includes("staff"));
      if (staffForbidden) {
        return { name: "pos-main" };
      }
    }

    // Kiểm tra quyền truy cập của các vai trò khác
    const isForbidden = to.matched.some((record) => record.meta.roles && !record.meta.roles.includes(user.role));

    if (isForbidden) {
      toast.error("Bạn không có quyền truy cập vào chức năng này!");
      if (user.role === "manager" || user.role === "admin") return { name: "manage-dashboard" };
      return user.role === "staff" ? { name: "pos-main" } : { name: "home" };
    }
  }

  return true;
});

export default router;
