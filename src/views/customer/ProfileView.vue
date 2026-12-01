<template>
  <div class="py-5 bg-light min-vh-100">
    <div class="container max-w-6xl">
      <!-- ═══ HEADER ═══ -->
      <div class="text-center max-w-2xl mx-auto mb-4">
        <span class="badge bg-danger bg-opacity-10 text-danger px-3 py-1.5 rounded-pill fw-bold mb-2 fs-8 text-uppercase">
          <i class="fa-solid fa-user-gear me-1"></i> {{ langStore.t("profile.badge") }}
        </span>
        <h1 class="display-6 fw-bold brand-font text-dark mb-1">{{ langStore.t("profile.title") }}</h1>
        <p class="text-muted small mb-0">{{ langStore.t("profile.subtitle") }}</p>
      </div>

      <div class="row g-4">
        <!-- ═══ CỘT TRÁI (COL-LG-4): THẺ THÀNH VIÊN VIP & MENU ĐIỀU HƯỚNG ═══ -->
        <div class="col-lg-4 col-md-5">
          <!-- 1. Thẻ thành viên VIP Card -->
          <div class="vip-member-card p-4 rounded-4 text-white position-relative overflow-hidden mb-3 shadow">
            <div class="vip-bg-decor"></div>
            <div class="d-flex justify-content-between align-items-center position-relative z-1 mb-3">
              <span
                class="badge bg-dark bg-opacity-40 text-white border border-warning border-opacity-30 rounded-pill px-3 py-1.5 fs-8 fw-bold"
              >
                <i class="fa-solid fa-crown text-warning me-1.5"></i>
                {{ rankInfo?.currentRank?.name || (langStore.isEnglish ? "Bronze Tier" : "Hạng Đồng") }}
              </span>
              <span class="badge bg-warning text-dark rounded-pill px-2.5 py-1 fs-8 fw-bold shadow-2xs">
                {{ langStore.isEnglish ? "Discount" : "Ưu đãi" }} {{ rankInfo?.currentRank?.discountPercent || 0 }}%
              </span>
            </div>

            <!-- Avatar + Name -->
            <div class="d-flex align-items-center gap-3 position-relative z-1 mb-3">
              <div class="vip-avatar-box rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow">
                <i class="fa-solid fa-user fs-4 text-white"></i>
              </div>
              <div class="min-w-0">
                <div class="d-flex align-items-center gap-1.5">
                  <h5 class="fw-bold mb-0 text-white text-truncate brand-font">{{ profile.name || "---" }}</h5>
                  <span
                    v-if="authStore.user?.role && authStore.user.role !== 'customer'"
                    class="badge bg-danger text-white rounded-pill px-1.5 py-0.5 fs-9 text-uppercase"
                  >
                    {{ authStore.user.role }}
                  </span>
                </div>
                <small class="text-white-50 fs-8 d-block text-truncate">{{ profile.email || "---" }}</small>
                <small class="text-warning fs-8 fw-semibold" v-if="profile.phone">
                  <i class="fa-solid fa-phone me-1"></i>{{ profile.phone }}
                </small>
              </div>
            </div>

            <!-- Total Spent & Progress -->
            <div class="pt-3 border-top border-white border-opacity-15 position-relative z-1">
              <div class="d-flex justify-content-between align-items-center small mb-1.5">
                <span class="text-white-50 fs-8">{{ langStore.t("profile.totalSpent") }}:</span>
                <strong class="text-warning fs-7">{{ (profile.totalSpent || 0).toLocaleString("vi-VN") }}đ</strong>
              </div>

              <!-- Progress bar to next rank -->
              <div v-if="rankInfo?.nextRank">
                <div class="progress rounded-pill bg-dark bg-opacity-40" style="height: 6px">
                  <div
                    class="progress-bar bg-warning"
                    role="progressbar"
                    :style="{ width: Math.min(100, (profile.totalSpent / (rankInfo.nextRank.minSpent || 1)) * 100) + '%' }"
                  ></div>
                </div>
                <div class="d-flex justify-content-between fs-9 text-white-50 mt-1">
                  <span
                    >{{ langStore.isEnglish ? "Next rank:" : "Lên hạng:" }} <strong>{{ rankInfo.nextRank.name }}</strong></span
                  >
                  <span class="text-warning fw-semibold">{{ (rankInfo.amountToNextRank || 0).toLocaleString("vi-VN") }}đ</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 2. Menu Điều Hướng Dọc (Vertical Tab Menu) -->
          <div class="glass-card p-2.5 rounded-4 bg-white border shadow-2xs mb-3">
            <div class="d-flex flex-column gap-1">
              <button
                v-for="tab in tabs"
                :key="tab.key"
                @click="activeTab = tab.key"
                :class="[
                  'profile-nav-btn btn text-start d-flex align-items-center justify-content-between px-3 py-2.5 rounded-3 border-0 transition-all',
                  activeTab === tab.key ? 'active-tab' : 'text-secondary hover-bg',
                ]"
              >
                <div class="d-flex align-items-center gap-2.5">
                  <div
                    :class="[
                      'tab-icon-box rounded-3 d-flex align-items-center justify-content-center',
                      activeTab === tab.key ? 'bg-white text-danger' : 'bg-light text-muted',
                    ]"
                  >
                    <i :class="tab.icon"></i>
                  </div>
                  <span class="fw-semibold fs-7">{{ tab.title }}</span>
                </div>
                <span
                  v-if="tab.badge"
                  :class="[
                    'badge rounded-pill fs-9 px-2 py-0.5',
                    activeTab === tab.key ? 'bg-white text-danger' : 'bg-light text-muted border',
                  ]"
                >
                  {{ tab.badge }}
                </span>
                <i v-else class="fa-solid fa-chevron-right fs-9 opacity-50"></i>
              </button>
            </div>
          </div>

          <!-- Quick Action Buttons -->
          <div class="d-flex gap-2">
            <router-link to="/dat-ban" class="btn btn-outline-danger btn-sm rounded-pill flex-grow-1 fw-semibold py-2">
              <i class="fa-solid fa-calendar-plus me-1"></i> {{ langStore.isEnglish ? "Book Table" : "Đặt Bàn Ngay" }}
            </router-link>
            <button
              @click="handleLogout"
              class="btn btn-light btn-sm rounded-pill px-3 py-2 text-muted fw-medium border"
              title="Đăng xuất"
            >
              <i class="fa-solid fa-arrow-right-from-bracket"></i>
            </button>
          </div>
        </div>

        <!-- ═══ CỘT PHẢI (COL-LG-8): CHI TIẾT TỪNG TAB NỘI DUNG ═══ -->
        <div class="col-lg-8 col-md-7">
          <!-- ── TAB 1: THÔNG TIN CÁ NHÂN ── -->
          <div v-if="activeTab === 'info'" class="glass-card p-4 rounded-4 bg-white border shadow-2xs">
            <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
              <div>
                <h5 class="fw-bold brand-font text-dark mb-0">
                  <i class="fa-solid fa-user-pen text-danger me-2"></i
                  >{{ langStore.isEnglish ? "Personal Information" : "Thông Tin Cá Nhân & Liên Hệ" }}
                </h5>
                <small class="text-muted fs-8">{{
                  langStore.isEnglish
                    ? "Update your display name and contact phone number."
                    : "Cập nhật họ tên và số điện thoại liên lạc khi đặt bàn."
                }}</small>
              </div>
            </div>

            <div class="row g-3 mb-4">
              <div class="col-md-6">
                <label class="form-label fw-semibold fs-7 text-dark">
                  {{ langStore.isEnglish ? "Full Name" : "Họ và tên" }} <span class="text-danger">*</span>
                </label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-muted border-end-0"><i class="fa-solid fa-user"></i></span>
                  <input
                    v-model="profile.name"
                    type="text"
                    class="form-control border-start-0 fs-7 py-2.5"
                    placeholder="Nhập họ và tên..."
                  />
                </div>
              </div>

              <div class="col-md-6">
                <label class="form-label fw-semibold fs-7 text-dark">
                  {{ langStore.isEnglish ? "Phone Number" : "Số điện thoại" }} <span class="text-danger">*</span>
                </label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-muted border-end-0"><i class="fa-solid fa-phone"></i></span>
                  <input
                    v-model="profile.phone"
                    type="tel"
                    class="form-control border-start-0 fs-7 py-2.5"
                    placeholder="Ví dụ: 0988776655"
                  />
                </div>
              </div>

              <div class="col-12">
                <label class="form-label fw-semibold fs-7 text-dark">
                  {{ langStore.isEnglish ? "Email Address" : "Địa chỉ Email" }}
                </label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-muted border-end-0"><i class="fa-solid fa-envelope"></i></span>
                  <input
                    :value="profile.email"
                    type="email"
                    class="form-control border-start-0 fs-7 py-2.5 bg-light text-muted"
                    disabled
                  />
                  <span class="input-group-text bg-light text-success border-start-0 fs-8 fw-semibold">
                    <i class="fa-solid fa-circle-check me-1"></i> {{ langStore.isEnglish ? "Verified" : "Đã kích hoạt" }}
                  </span>
                </div>
                <small class="text-muted fs-9 d-block mt-1">
                  {{
                    langStore.isEnglish
                      ? "Email is tied to your account authentication."
                      : "Email gắn liền với tài khoản đăng nhập và không thể thay đổi."
                  }}
                </small>
              </div>
            </div>

            <div class="d-flex justify-content-end pt-2 border-top">
              <button @click="saveInfo" :disabled="saving" class="btn btn-danger rounded-pill px-4 py-2.5 fw-bold shadow-sm">
                <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="fa-solid fa-floppy-disk me-1.5"></i>
                {{ langStore.isEnglish ? "Save Changes" : "Lưu Thay Đổi Thông Tin" }}
              </button>
            </div>
          </div>

          <!-- ── TAB 2: LỊCH SỬ HÓA ĐƠN DÙNG BỮA (E-RECEIPT HISTORY) ── -->
          <ProfileInvoicesTab
            v-else-if="activeTab === 'invoices'"
            :invoices="invoices"
            :loading="invoicesLoading"
            @view="viewInvoice"
          />

          <!-- ── TAB 3: MÓN ĂN YÊU THÍCH (FAVORITE DISHES) ── -->
          <ProfileFavoritesTab
            v-else-if="activeTab === 'favorites'"
            :dishes="favoriteDishes"
            :loading="favoritesLoading"
            @remove="removeFavorite"
          />

          <!-- ── TAB 4: LỊCH SỬ ĐẶT BÀN ── -->
          <ProfileReservationsTab v-else-if="activeTab === 'history'" :reservations="reservations" />

          <!-- ── TAB 5: SỔ ĐỊA CHỈ ── -->
          <div v-else-if="activeTab === 'address'" class="glass-card p-4 rounded-4 bg-white border shadow-2xs">
            <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
              <div>
                <h5 class="fw-bold brand-font text-dark mb-0">
                  <i class="fa-solid fa-map-location-dot text-danger me-2"></i
                  >{{ langStore.isEnglish ? "Address Book" : "Sổ Địa Chỉ Giao Hàng & Nhận Quà" }}
                </h5>
                <small class="text-muted fs-8">{{
                  langStore.isEnglish
                    ? "Manage your delivery and member gift addresses."
                    : "Quản lý địa chỉ giao món tận nơi hoặc quà tri ân thành viên."
                }}</small>
              </div>
              <button @click="addAddress" class="btn btn-outline-danger btn-sm rounded-pill px-3 fw-semibold">
                <i class="fa-solid fa-plus me-1"></i> {{ langStore.isEnglish ? "Add Address" : "Thêm Địa Chỉ" }}
              </button>
            </div>

            <div v-if="profile.addresses.length === 0" class="text-center py-5 text-muted">
              <i class="fa-solid fa-location-dot display-6 text-secondary opacity-40 mb-2 d-block"></i>
              <p class="small mb-2">{{ langStore.isEnglish ? "No saved addresses yet." : "Bạn chưa lưu địa chỉ nào." }}</p>
              <button @click="addAddress" class="btn btn-danger btn-sm rounded-pill px-3 fw-bold">
                <i class="fa-solid fa-plus me-1"></i> {{ langStore.isEnglish ? "Add First Address" : "Thêm Địa Chỉ Đầu Tiên" }}
              </button>
            </div>

            <div v-else class="d-flex flex-column gap-3 mb-3">
              <div v-for="(addr, idx) in profile.addresses" :key="idx" class="p-3 rounded-4 border bg-light bg-opacity-40">
                <div class="d-flex justify-content-between align-items-center mb-2 pb-1.5 border-bottom">
                  <div class="d-flex align-items-center gap-2">
                    <span class="badge bg-danger rounded-pill px-2.5 py-1 fs-9 fw-bold">#{{ idx + 1 }}</span>
                    <input
                      v-model="addr.title"
                      type="text"
                      class="form-control form-control-sm fw-bold border-0 bg-transparent p-0"
                      placeholder="Tên gợi nhớ (Nhà riêng, Cơ quan...)"
                      style="max-width: 220px"
                    />
                  </div>
                  <div class="d-flex align-items-center gap-2">
                    <div class="form-check m-0">
                      <input v-model="addr.isDefault" type="checkbox" class="form-check-input" :id="`def-${idx}`" />
                      <label class="form-check-label fs-9 fw-semibold text-muted cursor-pointer" :for="`def-${idx}`">
                        {{ langStore.isEnglish ? "Default" : "Mặc định" }}
                      </label>
                    </div>
                    <button
                      @click="removeAddress(idx)"
                      class="btn btn-outline-danger btn-sm rounded-circle p-0 d-flex align-items-center justify-content-center"
                      style="width: 26px; height: 26px"
                      title="Xóa"
                    >
                      <i class="fa-solid fa-trash-can fs-9"></i>
                    </button>
                  </div>
                </div>

                <div class="row g-2">
                  <div class="col-12">
                    <input
                      v-model="addr.addressDetail"
                      type="text"
                      class="form-control form-control-sm fs-8"
                      placeholder="Số nhà, tên đường chi tiết..."
                    />
                  </div>
                  <div class="col-md-4">
                    <input v-model="addr.ward" type="text" class="form-control form-control-sm fs-8" placeholder="Phường / Xã" />
                  </div>
                  <div class="col-md-4">
                    <input
                      v-model="addr.district"
                      type="text"
                      class="form-control form-control-sm fs-8"
                      placeholder="Quận / Huyện"
                    />
                  </div>
                  <div class="col-md-4">
                    <input
                      v-model="addr.city"
                      type="text"
                      class="form-control form-control-sm fs-8"
                      placeholder="Tỉnh / Thành phố"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div v-if="profile.addresses.length > 0" class="d-flex justify-content-end pt-2 border-top">
              <button @click="saveInfo" :disabled="saving" class="btn btn-danger rounded-pill px-4 py-2.5 fw-bold shadow-sm">
                <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="fa-solid fa-floppy-disk me-1.5"></i>
                {{ langStore.isEnglish ? "Save Addresses" : "Lưu Danh Sách Địa Chỉ" }}
              </button>
            </div>
          </div>

          <!-- ── PHƯƠNG THỨC THANH TOÁN (thẻ đã lưu qua VNPay) ── -->
          <div v-else-if="activeTab === 'payment'" class="glass-card p-4 rounded-4 bg-white border shadow-2xs">
            <SavedCardsPanel />
          </div>

          <!-- ── TAB 6: ĐỔI MẬT KHẨU ── -->
          <ProfilePasswordTab v-else-if="activeTab === 'password'" />
        </div>
      </div>
    </div>

    <!-- ═══ E-INVOICE MODAL ═══ -->
    <EInvoiceModal v-if="selectedInvoice" :invoice="selectedInvoice" @close="selectedInvoice = null" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ranks, invoices as invoicesApi, users as usersApi, errorMessage } from "@/api";
import { useAuthStore } from "../../stores/authStore";
import { useReservationStore } from "../../stores/reservationStore";
import { useLangStore } from "../../stores/langStore";
import { toast } from "../../composables/useToast";
import EInvoiceModal from "../../components/customer/EInvoiceModal.vue";
import SavedCardsPanel from "../../components/customer/payment/SavedCardsPanel.vue";
import ProfileInvoicesTab from "@/components/customer/profile/ProfileInvoicesTab.vue";
import ProfileFavoritesTab from "@/components/customer/profile/ProfileFavoritesTab.vue";
import ProfileReservationsTab from "@/components/customer/profile/ProfileReservationsTab.vue";
import ProfilePasswordTab from "@/components/customer/profile/ProfilePasswordTab.vue";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const langStore = useLangStore();
const reservationStore = useReservationStore();

const activeTab = ref(route.query.tab || "info");
const saving = ref(false);

watch(
  () => route.query.tab,
  (newTab) => {
    if (newTab) {
      activeTab.value = newTab;
    }
  },
);

const reservations = ref([]);
const invoices = ref([]);
const invoicesLoading = ref(false);
const favoriteDishes = ref([]);
const favoritesLoading = ref(false);
const selectedInvoice = ref(null);
const rankInfo = ref(null);

const profile = reactive({
  name: "",
  email: "",
  phone: "",
  totalSpent: 0,
  addresses: [],
});

const tabs = computed(() => [
  {
    key: "info",
    title: langStore.isEnglish ? "Personal Information" : "Thông Tin Cá Nhân",
    icon: "fa-solid fa-id-card",
    badge: null,
  },
  {
    key: "invoices",
    title: langStore.isEnglish ? "Dining Invoices" : "Lịch Sử Hóa Đơn",
    icon: "fa-solid fa-file-invoice-dollar",
    badge: invoices.value.length ? `${invoices.value.length}` : null,
  },
  {
    key: "favorites",
    title: langStore.isEnglish ? "Favorite Dishes" : "Món Ăn Yêu Thích",
    icon: "fa-solid fa-heart",
    badge: favoriteDishes.value.length ? `${favoriteDishes.value.length}` : null,
  },
  {
    key: "history",
    title: langStore.isEnglish ? "Reservation History" : "Lịch Sử Đặt Bàn",
    icon: "fa-solid fa-clock-rotate-left",
    badge: reservations.value.length ? `${reservations.value.length}` : null,
  },
  {
    key: "address",
    title: langStore.isEnglish ? "Address Book" : "Sổ Địa Chỉ",
    icon: "fa-solid fa-location-dot",
    badge: profile.addresses.length ? `${profile.addresses.length}` : null,
  },
  {
    key: "payment",
    title: langStore.isEnglish ? "Payment Methods" : "Phương Thức Thanh Toán",
    icon: "fa-regular fa-credit-card",
    badge: null,
  },
  {
    key: "password",
    title: langStore.isEnglish ? "Security & Password" : "Đổi Mật Khẩu",
    icon: "fa-solid fa-shield-halved",
    badge: null,
  },
]);

const loadProfile = async () => {
  try {
    const [u, myRank] = await Promise.all([authStore.fetchMe(), ranks.mine().catch(() => null)]);
    profile.name = u.name || "";
    profile.email = u.email || "";
    profile.phone = u.phone || "";
    profile.totalSpent = u.totalSpent || 0;
    profile.addresses = u.addresses || [];
    rankInfo.value = myRank;
  } catch (err) {
    toast.error("Không tải được hồ sơ: " + err.message);
  }
};

const loadInvoices = async () => {
  invoicesLoading.value = true;
  try {
    invoices.value = (await invoicesApi.mine({ limit: 50 })).items;
  } catch (err) {
    console.error("Lỗi tải hóa đơn:", err);
  } finally {
    invoicesLoading.value = false;
  }
};

const loadFavorites = async () => {
  favoritesLoading.value = true;
  try {
    const favs = await authStore.fetchFavorites();
    favoriteDishes.value = favs.filter(Boolean);
  } catch (err) {
    console.error("Lỗi tải món yêu thích:", err);
  } finally {
    favoritesLoading.value = false;
  }
};

const removeFavorite = async (dishId) => {
  try {
    await authStore.toggleFavorite(dishId);
    favoriteDishes.value = favoriteDishes.value.filter((d) => (d.id || d) !== dishId);
    toast.success("Đã bỏ món khỏi danh sách yêu thích");
  } catch (err) {
    toast.error(err.message);
  }
};

const viewInvoice = (inv) => {
  selectedInvoice.value = inv;
};

const saveInfo = async () => {
  saving.value = true;
  try {
    const res = await usersApi.updateMe({
      name: profile.name.trim(),
      phone: profile.phone ? profile.phone.trim() : undefined,
      addresses: profile.addresses,
    });
    toast.success(langStore.isEnglish ? "Profile updated successfully!" : "Cập nhật thông tin thành công!");
    if (res.data) authStore.setUser(res.data);
    await loadProfile();
  } catch (err) {
    toast.error(errorMessage(err) || (langStore.isEnglish ? "Update failed!" : "Cập nhật thất bại!"));
  } finally {
    saving.value = false;
  }
};

const addAddress = () => {
  profile.addresses.push({ title: "", addressDetail: "", ward: "", district: "", city: "", isDefault: false });
  activeTab.value = "address";
};

const removeAddress = (idx) => {
  profile.addresses.splice(idx, 1);
};

const handleLogout = () => {
  authStore.logout();
  toast.success(langStore.isEnglish ? "Logged out." : "Đã đăng xuất.");
  router.push("/");
};

onMounted(async () => {
  await loadProfile();
  loadInvoices();
  loadFavorites();
  reservationStore.fetchMyReservations().then(() => {
    reservations.value = reservationStore.myReservations;
  });
});
</script>

<style scoped>
/* VIP Member Card Luxury Theme */
.vip-member-card {
  background: linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #b91c1c 100%);
  border: 1px solid rgba(255, 255, 255, 0.15);
}
.vip-bg-decor {
  position: absolute;
  top: -50px;
  right: -50px;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  pointer-events: none;
}
.vip-avatar-box {
  width: 52px;
  height: 52px;
  background: linear-gradient(135deg, #ef4444, #b91c1c);
  border: 2px solid rgba(255, 255, 255, 0.8);
}
.backdrop-blur {
  backdrop-filter: blur(8px);
}

/* Nav button styles */
.profile-nav-btn {
  font-size: 0.82rem;
}
.tab-icon-box {
  width: 32px;
  height: 32px;
  transition: all 0.2s ease;
}
.active-tab {
  background: #dc2626 !important;
  color: #ffffff !important;
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.2);
}
.active-tab .tab-icon-box {
  background: rgba(255, 255, 255, 0.2) !important;
  color: #ffffff !important;
}
.hover-bg:hover {
  background: #f8fafc;
  color: #dc2626 !important;
}
.hover-border-danger:hover {
  border-color: #dc2626 !important;
  transform: translateY(-1px);
}
.hover-lift:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08) !important;
}
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
</style>
