<template>
  <div class="qn wrap-n">
    <nav class="crumb">
      <router-link to="/">{{ isEn ? "Home" : "Trang chủ" }}</router-link>
      <span>/</span>
      <b>{{ isEn ? "Account" : "Tài khoản" }}</b>
    </nav>

    <div class="acc">
      <!-- ═══ MENU TRÁI ═══ -->
      <aside class="acc-side">
        <div class="acc-u">
          <span class="av">{{ initial }}</span>
          <span>
            <b>{{ profile.name || authStore.user?.name }}</b>
            <span class="small rank-l"><i class="fa-solid fa-award"></i> {{ rankName }}</span>
          </span>
        </div>
        <template v-for="g in navGroups" :key="g.title">
          <h6>{{ g.title }}</h6>
          <nav>
            <button
              v-for="tab in g.items"
              :key="tab.key"
              type="button"
              :class="{ on: activeTab === tab.key }"
              @click="activeTab = tab.key"
            >
              <i :class="tab.icon"></i> {{ tab.title }}
              <span v-if="tab.badge" class="pill-n">{{ tab.badge }}</span>
            </button>
          </nav>
        </template>
        <nav class="acc-out">
          <router-link to="/hang-thanh-vien">
            <i class="fa-solid fa-crown"></i> {{ isEn ? "Membership tiers" : "Hạng thành viên" }}
          </router-link>
          <button type="button" @click="handleLogout">
            <i class="fa-solid fa-right-from-bracket"></i> {{ isEn ? "Sign out" : "Đăng xuất" }}
          </button>
        </nav>
      </aside>

      <!-- ═══ NỘI DUNG ═══ -->
      <div>
        <!-- Tổng quan + thông tin cá nhân -->
        <template v-if="activeTab === 'info'">
          <div class="page-h top0">
            <div>
              <span class="kick">{{ isEn ? "Hello" : "Xin chào" }}</span>
              <h1>{{ profile.name || authStore.user?.name }}</h1>
            </div>
            <router-link class="btn pri" to="/dat-ban">
              <i class="fa-regular fa-calendar"></i> {{ isEn ? "New booking" : "Đặt bàn mới" }}
            </router-link>
          </div>

          <div class="g-eq">
            <div class="mcard">
              <img class="drum" :src="asset('brand/trong-dong/trong-dong-trang.svg')" alt="" />
              <span class="small op">{{ isEn ? "Current tier" : "Hạng hiện tại" }}</span>
              <h3>{{ rankName }}</h3>
              <p class="small">
                {{ isEn ? "Spent" : "Đã chi" }} {{ money(profile.totalSpent) }} · {{ isEn ? "discount" : "ưu đãi" }}
                {{ rankInfo?.currentRank?.discountPercent || 0 }}%
              </p>
              <template v-if="rankInfo?.nextRank">
                <div class="bar"><i :style="{ width: rankPct + '%' }"></i></div>
                <p class="small">
                  {{ isEn ? "Spend" : "Còn" }} {{ money(rankInfo.amountToNextRank) }} {{ isEn ? "more to reach" : "để lên" }}
                  <b>{{ rankInfo.nextRank.name }}</b>
                </p>
              </template>
              <p v-else-if="rankInfo" class="small top-r">
                <i class="fa-solid fa-trophy"></i> {{ isEn ? "You are at the highest tier" : "Bạn đang ở hạng cao nhất" }}
              </p>
            </div>
            <div class="box m0">
              <h4>{{ isEn ? "Activity" : "Hoạt động" }}</h4>
              <div class="stats3">
                <div>
                  <b>{{ upcomingCount }}</b><span>{{ isEn ? "upcoming" : "bàn sắp tới" }}</span>
                </div>
                <div>
                  <b>{{ invoices.length }}</b><span>{{ isEn ? "invoices" : "hóa đơn" }}</span>
                </div>
                <div>
                  <b>{{ favoriteDishes.length }}</b><span>{{ isEn ? "favourites" : "món yêu thích" }}</span>
                </div>
              </div>
              <button type="button" class="lnk small" @click="activeTab = 'history'">
                {{ isEn ? "View my bookings →" : "Xem bàn đã đặt →" }}
              </button>
            </div>
          </div>

          <div class="box mt">
            <h4>{{ isEn ? "Personal information" : "Thông tin cá nhân" }}</h4>
            <div class="row2">
              <div class="fld">
                <label for="pf-name">{{ isEn ? "Full name" : "Họ và tên" }}</label>
                <input id="pf-name" v-model="profile.name" type="text" autocomplete="name" />
              </div>
              <div class="fld">
                <label for="pf-phone">{{ isEn ? "Phone" : "Số điện thoại" }}</label>
                <input id="pf-phone" v-model="profile.phone" type="tel" autocomplete="tel" />
              </div>
            </div>
            <div class="fld">
              <label for="pf-email">Email</label>
              <input id="pf-email" :value="profile.email" type="email" disabled />
              <span class="hint">
                {{
                  isEn
                    ? "Your email is tied to your sign-in and cannot be changed."
                    : "Email gắn với tài khoản đăng nhập và không thể thay đổi."
                }}
              </span>
            </div>
            <div class="actions">
              <button type="button" class="btn pri" :disabled="saving" @click="saveInfo">
                <span v-if="saving" class="spinner-border spinner-border-sm"></span>
                <i v-else class="fa-solid fa-floppy-disk"></i>
                {{ isEn ? "Save changes" : "Lưu thay đổi" }}
              </button>
            </div>
          </div>
        </template>

        <template v-else>
          <div class="page-h top0">
            <div>
              <h1>{{ currentTab?.title }}</h1>
              <p v-if="activeTab === 'address'" class="muted">
                {{
                  isEn
                    ? "Manage your delivery and member gift addresses."
                    : "Quản lý địa chỉ giao món hoặc nhận quà tri ân thành viên."
                }}
              </p>
            </div>
            <button v-if="activeTab === 'address'" type="button" class="btn pri" @click="addAddress">
              <i class="fa-solid fa-plus"></i> {{ isEn ? "Add address" : "Thêm địa chỉ" }}
            </button>
          </div>

          <ProfileInvoicesTab
            v-if="activeTab === 'invoices'"
            :invoices="invoices"
            :loading="invoicesLoading"
            @view="viewInvoice"
          />

          <ProfileFavoritesTab
            v-else-if="activeTab === 'favorites'"
            :dishes="favoriteDishes"
            :loading="favoritesLoading"
            @remove="removeFavorite"
          />

          <ProfileReservationsTab v-else-if="activeTab === 'history'" :reservations="reservations" />

          <!-- Sổ địa chỉ -->
          <template v-else-if="activeTab === 'address'">
            <div v-if="profile.addresses.length === 0" class="empty">
              <i class="fa-solid fa-location-dot"></i>
              <h3>{{ isEn ? "No saved addresses yet" : "Chưa có địa chỉ nào" }}</h3>
              <button type="button" class="btn pri" @click="addAddress">
                <i class="fa-solid fa-plus"></i> {{ isEn ? "Add first address" : "Thêm địa chỉ đầu tiên" }}
              </button>
            </div>

            <template v-else>
              <div v-for="(addr, idx) in profile.addresses" :key="idx" class="box addr">
                <div class="addr-h">
                  <i class="fa-solid fa-location-dot"></i>
                  <input
                    v-model="addr.title"
                    class="addr-t"
                    type="text"
                    :aria-label="isEn ? 'Label' : 'Tên gợi nhớ'"
                    :placeholder="isEn ? 'Label (Home, Office…)' : 'Tên gợi nhớ (Nhà, Cơ quan…)'"
                  />
                  <label class="check m0">
                    <input v-model="addr.isDefault" type="checkbox" />
                    {{ isEn ? "Default" : "Mặc định" }}
                  </label>
                  <button type="button" class="btn ghost sm" :aria-label="isEn ? 'Remove' : 'Xóa'" @click="removeAddress(idx)">
                    <i class="fa-solid fa-trash-can"></i>
                  </button>
                </div>
                <div class="fld">
                  <label :for="`ad-${idx}`">{{ isEn ? "Street address" : "Số nhà, đường" }}</label>
                  <input :id="`ad-${idx}`" v-model="addr.addressDetail" type="text" />
                </div>
                <div class="row3">
                  <div class="fld">
                    <label :for="`aw-${idx}`">{{ isEn ? "Ward" : "Phường / Xã" }}</label>
                    <input :id="`aw-${idx}`" v-model="addr.ward" type="text" />
                  </div>
                  <div class="fld">
                    <label :for="`adi-${idx}`">{{ isEn ? "District" : "Quận / Huyện" }}</label>
                    <input :id="`adi-${idx}`" v-model="addr.district" type="text" />
                  </div>
                  <div class="fld">
                    <label :for="`ac-${idx}`">{{ isEn ? "City / Province" : "Tỉnh / Thành phố" }}</label>
                    <input :id="`ac-${idx}`" v-model="addr.city" type="text" />
                  </div>
                </div>
              </div>

              <div class="actions">
                <button type="button" class="btn pri" :disabled="saving" @click="saveInfo">
                  <span v-if="saving" class="spinner-border spinner-border-sm"></span>
                  <i v-else class="fa-solid fa-floppy-disk"></i>
                  {{ isEn ? "Save addresses" : "Lưu địa chỉ" }}
                </button>
              </div>
            </template>
          </template>

          <div v-else-if="activeTab === 'payment'" class="box">
            <SavedCardsPanel />
          </div>

          <ProfilePasswordTab v-else-if="activeTab === 'password'" />
        </template>
      </div>
    </div>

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
import { asset } from "@/utils/imageHelper";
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

const isEn = computed(() => langStore.isEnglish);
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
    title: langStore.isEnglish ? "Personal info" : "Thông tin cá nhân",
    icon: "fa-solid fa-id-card",
    badge: null,
  },
  {
    key: "invoices",
    title: langStore.isEnglish ? "Invoices" : "Hóa đơn",
    icon: "fa-solid fa-file-invoice-dollar",
    badge: invoices.value.length ? `${invoices.value.length}` : null,
  },
  {
    key: "favorites",
    title: langStore.isEnglish ? "Favourites" : "Món yêu thích",
    icon: "fa-solid fa-heart",
    badge: favoriteDishes.value.length ? `${favoriteDishes.value.length}` : null,
  },
  {
    key: "history",
    title: langStore.isEnglish ? "My bookings" : "Bàn đã đặt",
    icon: "fa-solid fa-clock-rotate-left",
    badge: reservations.value.length ? `${reservations.value.length}` : null,
  },
  {
    key: "address",
    title: langStore.isEnglish ? "Addresses" : "Sổ địa chỉ",
    icon: "fa-solid fa-location-dot",
    badge: profile.addresses.length ? `${profile.addresses.length}` : null,
  },
  {
    key: "payment",
    title: langStore.isEnglish ? "Payment" : "Thanh toán",
    icon: "fa-regular fa-credit-card",
    badge: null,
  },
  {
    key: "password",
    title: langStore.isEnglish ? "Password" : "Mật khẩu",
    icon: "fa-solid fa-shield-halved",
    badge: null,
  },
]);

const currentTab = computed(() => tabs.value.find((t) => t.key === activeTab.value));
const navGroups = computed(() => {
  const pick = (keys) => keys.map((k) => tabs.value.find((t) => t.key === k)).filter(Boolean);
  return [
    { title: isEn.value ? "Activity" : "Hoạt động", items: pick(["info", "history", "invoices", "favorites"]) },
    { title: isEn.value ? "Settings" : "Cài đặt", items: pick(["address", "payment", "password"]) },
  ];
});
const initial = computed(() => {
  const n = (profile.name || authStore.user?.name || "?").trim().split(" ").pop();
  return (n[0] || "?").toUpperCase();
});
const rankName = computed(() => rankInfo.value?.currentRank?.name || (isEn.value ? "Member" : "Thành viên"));
const rankPct = computed(() => {
  const next = rankInfo.value?.nextRank?.minSpent;
  return next ? Math.min(100, Math.round(((profile.totalSpent || 0) / next) * 100)) : 100;
});
const upcomingCount = computed(
  () => reservations.value.filter((r) => ["PENDING", "CONFIRMED"].includes(r.status) && new Date(r.startAt) > new Date()).length,
);
const money = (v) => (Number(v) || 0).toLocaleString("vi-VN") + "đ";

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
.rank-l {
  display: block;
  color: var(--la);
  font-weight: 700;
}
.acc-out {
  border-top: 1px solid var(--line);
  margin-top: 8px;
}
.top0 {
  margin-top: 0;
}
.m0 {
  margin: 0;
}
.mt {
  margin-top: 20px;
}
.op {
  opacity: 0.85;
}
.top-r {
  margin-top: 12px;
}
.box h4 {
  font-family: var(--fd);
  font-size: 20px;
  margin-bottom: 10px;
}
button.lnk {
  border: 0;
  background: none;
  padding: 0;
}
.hint {
  display: block;
  font-size: 12px;
  color: var(--mut);
  margin-top: 4px;
}
.actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
}
.addr-h {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.addr-h > i {
  color: var(--son);
}
.addr-t {
  flex: 1;
  min-width: 0;
  border: 0;
  border-bottom: 1px dashed var(--line);
  background: none;
  font-weight: 700;
  font-size: 16px;
  padding: 4px 0;
}
.addr-t:focus {
  outline: none;
  border-color: var(--son);
}
.row3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
@media (max-width: 860px) {
  .row3 {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
