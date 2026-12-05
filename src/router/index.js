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
        meta: { requiresAuth: true },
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
  {
    path: "/admin",
    component: AdminLayout,
    meta: { requiresAuth: true, roles: ["staff", "manager", "admin"] },
    children: [
      {
        path: "",
        name: "admin-dashboard",
        component: DashboardView,
        alias: ["dashboard"],
        meta: { roles: ["admin", "manager"] },
      },
      { path: "tables", name: "admin-tables", component: TableGridManagerView, meta: { roles: ["admin", "manager"] } },
      {
        path: "reservations",
        name: "admin-reservations",
        component: ReservationManagerView,
        meta: { roles: ["staff", "manager", "admin"] },
      },
      {
        path: "calendar",
        name: "admin-calendar",
        component: ReservationCalendarView,
        meta: { roles: ["staff", "manager", "admin"] },
      },
      { path: "pos", name: "admin-pos", component: POSDiningSessionView, meta: { roles: ["staff", "manager", "admin"] } },
      { path: "kitchen", name: "admin-kitchen", component: KitchenView, meta: { roles: ["staff", "manager", "admin"] } },
      { path: "menu", name: "admin-menu", component: MenuManagerView, meta: { roles: ["admin", "manager"] } },
      { path: "reviews", name: "admin-reviews", component: ReviewManagerView, meta: { roles: ["admin", "manager"] } },
      { path: "vouchers", name: "admin-vouchers", component: VoucherManagerView, meta: { roles: ["admin", "manager"] } },
      { path: "users", name: "admin-users", component: UserManagerView, meta: { roles: ["admin", "manager"] } },
      { path: "staff", name: "admin-staff", component: StaffManagerView, meta: { roles: ["admin"] } },
      { path: "audit-logs", name: "admin-audit", component: AuditLogView, meta: { roles: ["admin"] } },
      { path: "settings", name: "admin-settings", component: SettingsView, meta: { roles: ["admin"] } },
      {
        path: "invoice/:sessionId",
        name: "admin-invoice-print",
        component: PrintInvoiceView,
        meta: { roles: ["staff", "manager", "admin"] },
      },
    ],
  },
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

    // Nếu là nhân viên (staff) truy cập vào gốc /admin hoặc trang không có quyền -> Chuyển thẳng vào POS
    if (user.role === "staff") {
      if (
        to.path === "/admin" ||
        to.path === "/admin/" ||
        to.name === "admin-dashboard" ||
        to.matched.some((record) => record.meta.roles && !record.meta.roles.includes("staff"))
      ) {
        return { name: "admin-pos" };
      }
    }

    // Kiểm tra quyền truy cập của các vai trò khác
    const isForbidden = to.matched.some((record) => record.meta.roles && !record.meta.roles.includes(user.role));

    if (isForbidden) {
      toast.error("Bạn không có quyền truy cập vào chức năng này!");
      return user.role === "staff" ? { name: "admin-pos" } : { name: "home" };
    }
  }

  return true;
});

export default router;
