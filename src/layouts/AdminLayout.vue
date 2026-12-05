<template>
  <div class="adm">
    <div v-if="sidebarOpen" class="adm-scrim" @click="sidebarOpen = false"></div>

    <aside id="adm-side" :class="['adm-side', { open: sidebarOpen }]" :aria-label="isEn ? 'Admin navigation' : 'Điều hướng quản trị'">
      <div class="logo">
        <router-link to="/" :title="isEn ? 'Go to customer site' : 'Về trang khách hàng'">
          <img src="/logo-3mien-cua.svg" alt="" width="34" height="34" />
          <b>3 Miền Cua</b>
        </router-link>
        <small>{{
          role === "staff"
            ? isEn
              ? "POS & Kitchen"
              : "Quầy POS & Bếp"
            : role === "manager"
              ? isEn
                ? "Operations"
                : "Quản lý vận hành"
              : isEn
                ? "System Admin"
                : "Quản trị hệ thống"
        }}</small>
      </div>

      <nav class="adm-nav" :aria-label="isEn ? 'Admin' : 'Quản trị'">
        <div v-for="group in visibleGroups" :key="group.key">
          <h6>{{ isEn ? group.labelEn : group.label }}</h6>
          <ul>
            <li v-for="item in group.items" :key="item.to">
              <router-link
                :to="item.to"
                :class="{ on: isActive(item) }"
                :aria-current="isActive(item) ? 'page' : undefined"
                @click="sidebarOpen = false"
              >
                <i :class="item.icon" aria-hidden="true"></i>
                <span>{{ isEn ? item.labelEn : item.label }}</span>
              </router-link>
            </li>
          </ul>
        </div>
      </nav>

      <div class="lang" role="group" :aria-label="isEn ? 'Language' : 'Ngôn ngữ'">
        <button type="button" :class="{ on: !isEn }" :aria-pressed="!isEn" @click="langStore.setLang('VI')">Tiếng Việt</button>
        <button type="button" :class="{ on: isEn }" :aria-pressed="isEn" @click="langStore.setLang('EN')">English</button>
      </div>

      <div class="me">
        <span class="av" aria-hidden="true">
          <img :src="avatarUrl" alt="" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block;" />
        </span>
        <span class="who">
          <b>{{ authStore.user?.name || "User" }}</b>
          {{ getRoleBadge(authStore.user?.role) }}
        </span>
        <button type="button" :title="isEn ? 'Sign out' : 'Đăng xuất'" :aria-label="isEn ? 'Sign out' : 'Đăng xuất'" @click="handleLogout">
          <i class="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>
    </aside>

    <div class="adm-body">
      <header class="adm-top">
        <button
          type="button"
          class="adm-burger"
          :aria-expanded="sidebarOpen"
          aria-controls="adm-side"
          :aria-label="isEn ? 'Open admin menu' : 'Mở menu quản trị'"
          @click="sidebarOpen = !sidebarOpen"
        >
          <i class="fa-solid fa-bars"></i>
        </button>

        <form class="adm-q" role="search" @submit.prevent="runSearch">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <input
            v-model="q"
            type="search"
            :placeholder="isEn ? 'Booking code, name or phone…' : 'Mã đặt bàn, tên hoặc SĐT…'"
            :aria-label="isEn ? 'Find a booking' : 'Tìm đơn đặt bàn'"
            autocomplete="off"
          />
        </form>

        <span class="sp"></span>

        <div v-if="shift" class="shift" :title="`${shift.name} · ${shift.pct}%`">
          <span
            ><b>{{ shift.name }}</b> · {{ clock }}</span
          >
          <small>{{ isEn ? `${shift.left} left` : `còn ${shift.left}` }}</small>
          <i class="tr" :style="{ '--p': shift.pct + '%' }"></i>
        </div>

        <router-link
          to="/manage/reservations?new=1"
          class="btn pri sm adm-new"
          :aria-label="isEn ? 'Book for a guest' : 'Đặt bàn hộ khách'"
        >
          <i class="fa-solid fa-plus"></i><span>{{ isEn ? "Book for guest" : "Đặt bàn hộ" }}</span>
        </router-link>

        <router-link to="/" class="adm-shop" :title="isEn ? 'View the shop' : 'Xem cửa hàng'" :aria-label="isEn ? 'View the shop' : 'Xem cửa hàng'">
          <i class="fa-solid fa-store"></i>
        </router-link>
      </header>

      <main class="adm-main">
        <router-view></router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { useAuthStore } from "../stores/authStore";
import { useLangStore } from "../stores/langStore";
import { useRoute, useRouter } from "vue-router";
import { toast } from "../composables/useToast";
import { getAvatarUrl } from "@/utils/imageHelper";

const authStore = useAuthStore();
const langStore = useLangStore();
const router = useRouter();
const route = useRoute();

const isEn = computed(() => langStore.isEnglish);
const role = computed(() => authStore.user?.role);
const isStaffRole = computed(() => role.value === "staff");
const sidebarOpen = ref(false);
const avatarUrl = computed(() => getAvatarUrl(authStore.user?.avatar, authStore.user?.id || authStore.user?.email || authStore.user?.name));

const ALL = ["staff", "manager", "admin"];
const MGMT = ["manager", "admin"];
const ADMIN = ["admin"];

const groups = [
  {
    key: "pos",
    label: "Quầy & Bếp (POS)",
    labelEn: "POS & Kitchen",
    items: [
      { to: "/pos", exact: true, icon: "fa-solid fa-cash-register", label: "Sơ đồ bàn & gọi món", labelEn: "Tables & orders", roles: ALL },
      { to: "/pos/kitchen", icon: "fa-solid fa-fire-burner", label: "Màn hình bếp", labelEn: "Kitchen display", roles: ALL },
      { to: "/manage/reservations", icon: "fa-solid fa-calendar-check", label: "Đặt bàn & check-in", labelEn: "Bookings & check-in", roles: ALL },
      { to: "/manage/calendar", icon: "fa-regular fa-clock", label: "Lịch đặt bàn", labelEn: "Booking calendar", roles: ALL },
    ],
  },
  {
    key: "mgmt",
    label: "Quản lý vận hành",
    labelEn: "Operations",
    items: [
      { to: "/manage", exact: true, icon: "fa-solid fa-chart-simple", label: "Tổng quan", labelEn: "Overview", roles: MGMT },
      { to: "/manage/tables", icon: "fa-solid fa-table-cells-large", label: "Khu & bàn", labelEn: "Areas & tables", roles: MGMT },
      { to: "/manage/menu", icon: "fa-solid fa-book-open", label: "Món ăn", labelEn: "Dishes", roles: MGMT },
      { to: "/manage/vouchers", icon: "fa-solid fa-tag", label: "Mã ưu đãi", labelEn: "Vouchers", roles: MGMT },
      { to: "/manage/reviews", icon: "fa-regular fa-star", label: "Đánh giá & góp ý", labelEn: "Reviews", roles: MGMT },
      { to: "/manage/users", icon: "fa-regular fa-user", label: "Khách hàng & hội viên", labelEn: "Customers", roles: MGMT },
    ],
  },
  {
    key: "system",
    label: "Quản trị hệ thống",
    labelEn: "System Admin",
    items: [
      { to: "/admin/staff", icon: "fa-solid fa-users", label: "Nhân sự & vai trò", labelEn: "Staff & roles", roles: ADMIN },
      { to: "/admin/tiers", icon: "fa-solid fa-award", label: "Hạn mức hội viên", labelEn: "Membership tiers", roles: ADMIN },
      { to: "/admin/policy", icon: "fa-solid fa-scale-balanced", label: "Quy tắc đặt & hoàn", labelEn: "Booking & refund policy", roles: ADMIN },
      { to: "/admin/settings", icon: "fa-solid fa-gear", label: "Cài đặt nhà hàng", labelEn: "Restaurant settings", roles: ADMIN },
      { to: "/admin/audit-logs", icon: "fa-solid fa-list-ul", label: "Nhật ký hệ thống", labelEn: "Audit log", roles: ADMIN },
    ],
  },
];

const visibleGroups = computed(() =>
  groups.map((g) => ({ ...g, items: g.items.filter((i) => i.roles.includes(role.value)) })).filter((g) => g.items.length),
);

const isActive = (item) => {
  const path = route.path.replace(/\/$/, "");
  if (item.exact) return path === item.to;
  return path === item.to || path.startsWith(item.to + "/");
};

const getRoleBadge = (r) => {
  const map = isEn.value
    ? { admin: "Administrator", manager: "Manager", staff: "Staff", customer: "Customer" }
    : { admin: "Quản trị viên", manager: "Quản lý", staff: "Nhân viên", customer: "Khách hàng" };
  return map[r] || r || map.staff;
};

// Ô tìm nhanh: chuyển sang trang Đặt bàn và lọc theo từ khóa
const q = ref("");
const runSearch = () => {
  const v = q.value.trim();
  if (!v) return;
  router.push({ path: "/manage/reservations", query: { q: v } });
  q.value = "";
};

// Chỉ báo ca: trưa 10:00–14:30, tối 17:00–22:00 (theo giờ mở cửa)
const now = ref(new Date());
const timer = setInterval(() => (now.value = new Date()), 30_000);
onBeforeUnmount(() => clearInterval(timer));

const clock = computed(() => now.value.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }));
const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)}g${m % 60 ? String(m % 60).padStart(2, "0") + "'" : ""}` : `${m}'`);
const shift = computed(() => {
  const m = now.value.getHours() * 60 + now.value.getMinutes();
  const lunch = m < 15 * 60;
  const a = lunch ? 600 : 1020;
  const b = lunch ? 870 : 1320;
  if (m < a || m > b) return null;
  return {
    name: lunch ? (isEn.value ? "Lunch" : "Ca trưa") : isEn.value ? "Dinner" : "Ca tối",
    pct: Math.round(((m - a) / (b - a)) * 100),
    left: dur(b - m),
  };
});

const handleLogout = () => {
  authStore.logout();
  toast.success(isEn.value ? "Signed out" : "Đã đăng xuất");
  router.push("/login");
};
</script>
