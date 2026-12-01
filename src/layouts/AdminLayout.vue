<template>
  <div class="admin-shell">
    <!-- Thanh trên cho màn hình nhỏ -->
    <header class="admin-topbar">
      <button
        type="button"
        class="topbar-toggle"
        :aria-expanded="sidebarOpen"
        aria-controls="admin-sidebar"
        :aria-label="isEn ? 'Open navigation' : 'Mở điều hướng'"
        @click="sidebarOpen = !sidebarOpen"
      >
        <i :class="sidebarOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'"></i>
      </button>
      <span class="topbar-title">{{ currentLabel }}</span>
    </header>

    <div v-if="sidebarOpen" class="sidebar-scrim" @click="sidebarOpen = false"></div>

    <aside id="admin-sidebar" :class="['admin-sidebar', { open: sidebarOpen }]">
      <router-link to="/" class="sidebar-brand" :title="isEn ? 'Go to customer site' : 'Về trang khách hàng'">
        <img src="/logo-3mien-cua.svg" alt="" width="36" height="36" />
        <span>
          <strong>3 Miền Cua</strong>
          <small>{{
            isStaffRole ? (isEn ? "Floor & cashier" : "Phục vụ & thu ngân") : isEn ? "Restaurant admin" : "Quản trị nhà hàng"
          }}</small>
        </span>
      </router-link>
      <div class="tri-band" aria-hidden="true"></div>

      <nav class="sidebar-nav" :aria-label="isEn ? 'Admin' : 'Quản trị'">
        <div v-for="group in visibleGroups" :key="group.key" class="nav-group">
          <p class="nav-group-label">{{ isEn ? group.labelEn : group.label }}</p>
          <ul>
            <li v-for="item in group.items" :key="item.to">
              <router-link
                :to="item.to"
                class="sidebar-link"
                :class="{ 'is-active': isActive(item) }"
                @click="sidebarOpen = false"
              >
                <i :class="item.icon" aria-hidden="true"></i>
                <span>{{ isEn ? item.labelEn : item.label }}</span>
              </router-link>
            </li>
          </ul>
        </div>
      </nav>

      <div class="sidebar-foot">
        <div class="lang-switch" role="group" :aria-label="isEn ? 'Language' : 'Ngôn ngữ'">
          <button type="button" :class="{ on: !isEn }" :aria-pressed="!isEn" @click="langStore.setLang('VI')">Tiếng Việt</button>
          <button type="button" :class="{ on: isEn }" :aria-pressed="isEn" @click="langStore.setLang('EN')">English</button>
        </div>

        <div class="user-row">
          <span class="user-avatar">{{ (authStore.user?.name || "A").charAt(0).toUpperCase() }}</span>
          <span class="user-meta">
            <strong class="text-truncate">{{ authStore.user?.name || "User" }}</strong>
            <small>{{ getRoleBadge(authStore.user?.role) }}</small>
          </span>
          <button
            @click="handleLogout"
            type="button"
            class="logout-btn"
            :title="isEn ? 'Sign out' : 'Đăng xuất'"
            :aria-label="isEn ? 'Sign out' : 'Đăng xuất'"
          >
            <i class="fa-solid fa-right-from-bracket"></i>
          </button>
        </div>
      </div>
    </aside>

    <main class="admin-main">
      <router-view></router-view>
    </main>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useAuthStore } from "../stores/authStore";
import { useLangStore } from "../stores/langStore";
import { useRoute, useRouter } from "vue-router";
import { toast } from "../composables/useToast";

const authStore = useAuthStore();
const langStore = useLangStore();
const router = useRouter();
const route = useRoute();

const isEn = computed(() => langStore.isEnglish);
const role = computed(() => authStore.user?.role);
const isStaffRole = computed(() => role.value === "staff");
const sidebarOpen = ref(false);

const ALL = ["staff", "manager", "admin"];
const MGMT = ["manager", "admin"];
const ADMIN = ["admin"];

const groups = [
  {
    key: "ops",
    label: "Trong ca",
    labelEn: "On shift",
    items: [
      { to: "/admin", exact: true, icon: "fa-solid fa-chart-pie", label: "Tổng quan", labelEn: "Overview", roles: MGMT },
      {
        to: "/admin/pos",
        icon: "fa-solid fa-cash-register",
        label: "Sơ đồ bàn & gọi món",
        labelEn: "Tables & orders",
        roles: ALL,
      },
      {
        to: "/admin/reservations",
        icon: "fa-solid fa-calendar-check",
        label: "Đặt bàn & check-in",
        labelEn: "Bookings & check-in",
        roles: ALL,
      },
      {
        to: "/admin/calendar",
        icon: "fa-solid fa-calendar-days",
        label: "Lịch đặt bàn",
        labelEn: "Booking calendar",
        roles: ALL,
      },
      {
        to: "/admin/kitchen",
        icon: "fa-solid fa-fire-burner",
        label: "Màn hình bếp / bar",
        labelEn: "Kitchen display",
        roles: ALL,
      },
    ],
  },
  {
    key: "mgmt",
    label: "Quản lý",
    labelEn: "Manage",
    items: [
      { to: "/admin/tables", icon: "fa-solid fa-chair", label: "Cấu hình sơ đồ bàn", labelEn: "Floor plan", roles: MGMT },
      { to: "/admin/menu", icon: "fa-solid fa-book-open", label: "Thực đơn", labelEn: "Menu", roles: MGMT },
      { to: "/admin/vouchers", icon: "fa-solid fa-tags", label: "Mã giảm giá", labelEn: "Vouchers", roles: MGMT },
      { to: "/admin/users", icon: "fa-solid fa-users", label: "Khách hàng & hội viên", labelEn: "Customers", roles: MGMT },
      { to: "/admin/reviews", icon: "fa-solid fa-star-half-stroke", label: "Đánh giá & góp ý", labelEn: "Reviews", roles: MGMT },
    ],
  },
  {
    key: "system",
    label: "Hệ thống",
    labelEn: "System",
    items: [
      {
        to: "/admin/staff",
        icon: "fa-solid fa-users-gear",
        label: "Nhân viên & phân quyền",
        labelEn: "Staff & roles",
        roles: ADMIN,
      },
      {
        to: "/admin/audit-logs",
        icon: "fa-solid fa-clock-rotate-left",
        label: "Nhật ký thao tác",
        labelEn: "Audit log",
        roles: ADMIN,
      },
      { to: "/admin/settings", icon: "fa-solid fa-gear", label: "Cài đặt nhà hàng", labelEn: "Settings", roles: ADMIN },
    ],
  },
];

const visibleGroups = computed(() =>
  groups.map((g) => ({ ...g, items: g.items.filter((i) => i.roles.includes(role.value)) })).filter((g) => g.items.length),
);

const isActive = (item) => {
  const path = route.path.replace(/\/$/, "");
  if (item.exact) return path === "/admin" || path === "/admin/dashboard";
  return path === item.to || path.startsWith(item.to + "/");
};

const currentLabel = computed(() => {
  for (const g of groups) {
    const hit = g.items.find((i) => isActive(i));
    if (hit) return isEn.value ? hit.labelEn : hit.label;
  }
  return "3 Miền Cua";
});

const getRoleBadge = (r) => {
  const map = isEn.value
    ? { admin: "Administrator", manager: "Manager", staff: "Staff", customer: "Customer" }
    : { admin: "Quản trị viên", manager: "Quản lý", staff: "Nhân viên", customer: "Khách hàng" };
  return map[r] || r || map.staff;
};

const handleLogout = () => {
  authStore.logout();
  toast.success(isEn.value ? "Signed out" : "Đã đăng xuất");
  router.push("/login");
};
</script>

<style scoped>
.admin-shell {
  display: flex;
  min-height: 100vh;
  background: var(--suong);
}

/* ---------- Sidebar ---------- */
.admin-sidebar {
  width: 248px;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--cham);
  color: rgba(255, 255, 255, 0.78);
  z-index: 1040;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 1.1rem 1.1rem 1rem;
  text-decoration: none;
}
.sidebar-brand img {
  border-radius: var(--r-sm);
  background: #fff;
}
.sidebar-brand span {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
  min-width: 0;
}
.sidebar-brand strong {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.3rem;
  color: #fff;
}
.sidebar-brand small {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.6);
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem 0.65rem 1rem;
}
.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.18);
}

.nav-group + .nav-group {
  margin-top: 1.1rem;
}
.nav-group-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.5);
  margin: 0 0 0.35rem;
  padding: 0 0.6rem;
}
.nav-group ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 1px;
}

.sidebar-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.5rem 0.6rem;
  border-radius: var(--r-sm);
  color: rgba(255, 255, 255, 0.78);
  font-size: 0.875rem;
  text-decoration: none;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}
.sidebar-link i {
  width: 16px;
  text-align: center;
  font-size: 0.875rem;
  opacity: 0.8;
}
.sidebar-link:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
}
.sidebar-link.is-active {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-weight: 600;
}
.sidebar-link.is-active::before {
  content: "";
  position: absolute;
  left: -0.65rem;
  top: 6px;
  bottom: 6px;
  width: 4px;
  border-radius: 0 3px 3px 0;
  background: var(--cua);
}
.sidebar-link.is-active i {
  opacity: 1;
  color: #ff8b78;
}

.sidebar-foot {
  padding: 0.9rem 0.9rem 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: grid;
  gap: 0.85rem;
}

.lang-switch {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: rgba(255, 255, 255, 0.07);
  border-radius: var(--r-sm);
  padding: 3px;
}
.lang-switch button {
  border: 0;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.3rem 0;
  border-radius: 4px;
}
.lang-switch button.on {
  background: #fff;
  color: var(--cham);
}

.user-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.user-avatar {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: var(--r-sm);
  background: var(--cua);
  color: #fff;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.user-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  line-height: 1.25;
}
.user-meta strong {
  color: #fff;
  font-size: 0.8125rem;
}
.user-meta small {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.6);
}
.logout-btn {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--r-sm);
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
}
.logout-btn:hover {
  border-color: #fff;
  color: #fff;
}

/* ---------- Main ---------- */
.admin-main {
  flex: 1;
  min-width: 0;
  height: 100vh;
  overflow: auto;
  padding: 1.75rem clamp(1rem, 2.5vw, 2rem);
}

/* ---------- Topbar (mobile) ---------- */
.admin-topbar {
  display: none;
}
.sidebar-scrim {
  display: none;
}

@media (max-width: 991.98px) {
  .admin-shell {
    flex-direction: column;
  }
  .admin-topbar {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    position: sticky;
    top: 0;
    z-index: 1030;
    height: 56px;
    padding: 0 1rem;
    background: var(--cham);
    color: #fff;
  }
  .topbar-toggle {
    width: 38px;
    height: 38px;
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: var(--r-sm);
    background: transparent;
    color: #fff;
  }
  .topbar-title {
    font-weight: 600;
    font-size: 0.9375rem;
  }

  .admin-sidebar {
    position: fixed;
    left: 0;
    top: 0;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
  }
  .admin-sidebar.open {
    transform: translateX(0);
  }
  .sidebar-scrim {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(19, 29, 53, 0.55);
    z-index: 1035;
  }
  .admin-main {
    height: auto;
    overflow: visible;
    padding: 1.25rem 1rem;
  }
}
</style>
