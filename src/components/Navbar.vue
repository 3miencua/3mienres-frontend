<template>
  <div class="promo" role="note">
    {{
      langStore.isEnglish
        ? "Book a table and pre-order: your dishes are served the moment you sit down."
        : "Đặt bàn kèm món trước: vừa ngồi xuống là món lên bàn."
    }}
    <router-link to="/dat-ban" class="promo-link">{{ langStore.isEnglish ? "Book now" : "Đặt bàn ngay" }}</router-link>
  </div>
  <header class="site-header sticky-top">
    <nav class="navbar navbar-expand-xl site-nav">
      <div class="container-fluid container-xl">
        <router-link to="/" class="navbar-brand brand me-2 me-xl-4">
          <img src="/logo-3mien-cua.svg" alt="" width="44" height="44" class="flex-shrink-0" />
          <span class="brand-text">
            <span class="brand-name">3 Miền Cua</span>
            <span class="brand-sub">{{ langStore.isEnglish ? "North, Central, South" : "Bắc, Trung, Nam" }}</span>
          </span>
        </router-link>

        <!-- Mobile: tìm kiếm + ngôn ngữ -->
        <div class="d-flex align-items-center gap-2 d-xl-none ms-auto me-2">
          <button
            @click="openSearchModal"
            class="icon-btn"
            type="button"
            :aria-label="langStore.isEnglish ? 'Search dishes' : 'Tìm món'"
          >
            <i class="fa-solid fa-magnifying-glass"></i>
          </button>
          <button
            @click="langStore.toggleLang()"
            type="button"
            class="lang-btn"
            :aria-label="langStore.isEnglish ? 'Switch to Vietnamese' : 'Chuyển sang tiếng Anh'"
          >
            {{ langStore.isEnglish ? "VI" : "EN" }}
          </button>
        </div>

        <button
          class="navbar-toggler border-0 shadow-none px-1"
          type="button"
          aria-controls="navbarMain"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
          :aria-label="langStore.isEnglish ? 'Open menu' : 'Mở menu'"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" :class="{ show: menuOpen }" id="navbarMain">
          <ul class="navbar-nav me-auto mb-2 mb-xl-0 gap-xl-1">
            <li class="nav-item">
              <router-link to="/" class="nav-link" exact-active-class="active">
                {{ langStore.isEnglish ? "Home" : "Trang chủ" }}
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/thuc-don" class="nav-link" active-class="active">
                {{ langStore.isEnglish ? "Menu" : "Thực đơn" }}
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/mam-com" class="nav-link" active-class="active">
                {{ langStore.isEnglish ? "Set Menus" : "Mâm cơm" }}
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/mang-di" class="nav-link d-inline-flex align-items-center gap-1" active-class="active">
                <span>{{ langStore.isEnglish ? "Takeaway" : "Mang đi" }}</span>
                <span v-if="takeawayCartStore.itemCount > 0" class="badge rounded-pill bg-danger">
                  {{ takeawayCartStore.itemCount }}
                </span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/dat-ban" class="nav-link" active-class="active">
                {{ langStore.isEnglish ? "Reservations" : "Đặt bàn" }}
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/tra-cuu" class="nav-link" active-class="active">
                {{ langStore.isEnglish ? "Find my booking" : "Tra cứu đơn" }}
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/hang-thanh-vien" class="nav-link" active-class="active">
                {{ langStore.isEnglish ? "Membership" : "Hội viên" }}
              </router-link>
            </li>
            <li v-if="authStore.isAuthenticated && !authStore.isAdmin" class="nav-item d-xl-none">
              <router-link to="/ho-so" class="nav-link" active-class="active">
                {{ langStore.isEnglish ? "My profile" : "Hồ sơ của tôi" }}
              </router-link>
            </li>
          </ul>

          <div class="d-flex align-items-center gap-2 mt-2 mt-xl-0 flex-shrink-0">
            <button
              @click="openSearchModal"
              type="button"
              class="search-trigger d-none d-xl-flex"
              :aria-label="langStore.isEnglish ? 'Search dishes (Ctrl+K)' : 'Tìm món (Ctrl+K)'"
            >
              <i class="fa-solid fa-magnifying-glass"></i>
              <span>{{ langStore.isEnglish ? "Search dishes" : "Tìm món" }}</span>
              <kbd>Ctrl K</kbd>
            </button>

            <button
              @click="langStore.toggleLang()"
              type="button"
              class="lang-btn d-none d-xl-inline-flex"
              :aria-label="langStore.isEnglish ? 'Switch to Vietnamese' : 'Chuyển sang tiếng Anh'"
            >
              {{ langStore.isEnglish ? "VI" : "EN" }}
            </button>

            <div v-if="authStore.isAuthenticated" ref="accountRef" class="dropdown">
              <button
                class="avatar-trigger"
                type="button"
                :aria-expanded="accountOpen"
                :title="authStore.user?.name"
                :aria-label="authStore.user?.name || (langStore.isEnglish ? 'Account' : 'Tài khoản')"
                @click="accountOpen = !accountOpen"
              >
                <img :src="userAvatarUrl" :alt="authStore.user?.name || 'Avatar'" class="avatar-img" />
              </button>
              <ul
                class="dropdown-menu dropdown-menu-end p-2 mt-2"
                :class="{ show: accountOpen }"
                data-bs-popper="static"
                style="min-width: 260px"
                @click="accountOpen = false"
              >
                <li class="px-2 py-2 d-flex align-items-center gap-2">
                  <img :src="userAvatarUrl" :alt="authStore.user?.name || 'Avatar'" class="avatar-menu-img flex-shrink-0" />
                  <div class="overflow-hidden">
                    <div class="fw-bold text-dark lh-sm" style="word-break: break-word">{{ authStore.user?.name }}</div>
                    <div class="text-muted small text-truncate">{{ authStore.user?.email || roleLabel }}</div>
                  </div>
                </li>
                <li><hr class="dropdown-divider my-1" /></li>
                <template v-if="authStore.isStaff">
                  <li v-if="authStore.isAdmin">
                    <router-link to="/manage" class="dropdown-item rounded-2 py-2 fw-semibold text-danger">
                      <i class="fa-solid fa-chart-simple me-2"></i>{{ langStore.isEnglish ? "Restaurant admin" : "Trang quản trị" }}
                    </router-link>
                  </li>
                  <li>
                    <router-link to="/pos" class="dropdown-item rounded-2 py-2 fw-semibold text-danger">
                      <i class="fa-solid fa-cash-register me-2"></i>{{ langStore.isEnglish ? "Open POS" : "Mở màn hình POS" }}
                    </router-link>
                  </li>
                  <li><hr class="dropdown-divider my-1" /></li>
                </template>
                <template v-if="!authStore.isAdmin">
                  <li>
                    <router-link to="/ho-so?tab=info" class="dropdown-item rounded-2 py-2">
                      {{ langStore.isEnglish ? "Profile" : "Hồ sơ" }}
                    </router-link>
                  </li>
                  <li>
                    <router-link to="/ho-so?tab=invoices" class="dropdown-item rounded-2 py-2">
                      {{ langStore.isEnglish ? "Past bills" : "Lịch sử hóa đơn" }}
                    </router-link>
                  </li>
                  <li>
                    <router-link to="/ho-so?tab=favorites" class="dropdown-item rounded-2 py-2">
                      {{ langStore.isEnglish ? "Saved dishes" : "Món yêu thích" }}
                    </router-link>
                  </li>
                  <li>
                    <router-link to="/hang-thanh-vien" class="dropdown-item rounded-2 py-2 d-flex justify-content-between gap-3">
                      <span>{{ langStore.isEnglish ? "Total spent" : "Đã chi tiêu" }}</span>
                      <span class="fw-semibold">{{ (authStore.user?.totalSpent || 0).toLocaleString("vi-VN") }}đ</span>
                    </router-link>
                  </li>
                  <li><hr class="dropdown-divider my-1" /></li>
                </template>
                <li>
                  <button @click="handleLogout" type="button" class="dropdown-item rounded-2 py-2 text-muted">
                    {{ langStore.isEnglish ? "Sign out" : "Đăng xuất" }}
                  </button>
                </li>
              </ul>
            </div>

            <router-link v-else to="/login" class="btn btn-link text-decoration-none fw-semibold px-2 text-dark">
              {{ langStore.isEnglish ? "Sign in" : "Đăng nhập" }}
            </router-link>

            <router-link to="/dat-ban" class="btn btn-danger px-3">
              {{ langStore.isEnglish ? "Book a table" : "Đặt bàn" }}
            </router-link>
          </div>
        </div>
      </div>
    </nav>
  </header>

  <!-- MODERN SEARCH MODAL / COMMAND PALETTE -->
  <Teleport to="body">
    <Transition name="search-fade">
      <div v-if="isSearchOpen" class="search-modal-backdrop" @click.self="closeSearchModal">
        <div class="search-modal-container bg-white rounded-4 shadow-2xl overflow-hidden border">
          <!-- Header Search Input -->
          <div class="search-modal-header p-3 border-bottom d-flex align-items-center gap-2">
            <i class="fa-solid fa-magnifying-glass text-danger fs-5 ms-1"></i>
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              @keydown.enter="handleSearchSubmit"
              @keydown.esc="closeSearchModal"
              type="text"
              class="form-control form-control-lg border-0 shadow-none ps-2 pe-1 fs-6"
              :placeholder="
                langStore.isEnglish
                  ? 'Search dishes by name, ingredients, region...'
                  : 'Tìm món ăn theo tên, nguyên liệu, vùng miền...'
              "
            />
            <button
              v-if="searchQuery"
              type="button"
              class="btn btn-link text-muted p-1 text-decoration-none me-1"
              @click="searchQuery = ''"
            >
              <i class="fa-solid fa-circle-xmark fs-5"></i>
            </button>
            <button
              type="button"
              class="btn btn-light rounded-pill px-2.5 py-1 text-muted fs-8 fw-semibold border"
              @click="closeSearchModal"
            >
              <span class="d-none d-sm-inline">ESC</span>
              <i class="fa-solid fa-xmark d-inline d-sm-none"></i>
            </button>
          </div>

          <!-- Quick Tags Suggestions -->
          <div class="p-3 bg-light-subtle border-bottom d-flex align-items-center gap-2 flex-wrap fs-8">
            <span class="text-muted fw-semibold flex-shrink-0">
              <i class="fa-solid fa-fire text-danger me-1"></i>{{ langStore.isEnglish ? "Popular:" : "Gợi ý hot:" }}
            </span>
            <button
              v-for="tag in popularTags"
              :key="tag"
              type="button"
              class="btn btn-sm btn-white border rounded-pill px-2.5 py-0.5 fs-8 text-secondary shadow-2xs hover-danger"
              @click="selectTag(tag)"
            >
              {{ tag }}
            </button>
          </div>

          <!-- Results Body -->
          <div class="search-modal-body p-3" style="max-height: 380px; overflow-y: auto">
            <!-- Loading -->
            <div v-if="menuStore.loading" class="text-center py-4 text-muted">
              <div class="spinner-border spinner-border-sm text-danger me-2"></div>
              <span>{{ langStore.isEnglish ? "Searching menu..." : "Đang tìm món..." }}</span>
            </div>

            <!-- List Results -->
            <div v-else-if="filteredResults.length > 0" class="d-flex flex-column gap-2">
              <div class="d-flex justify-content-between align-items-center mb-1 px-1">
                <span class="text-muted fs-8 fw-semibold">
                  {{ langStore.isEnglish ? "Matching Dishes" : "Món ăn phù hợp" }} ({{ filteredResults.length }})
                </span>
                <button
                  type="button"
                  class="btn btn-link text-danger fs-8 fw-bold text-decoration-none p-0"
                  @click="handleSearchSubmit"
                >
                  {{ langStore.isEnglish ? "Show all in menu" : "Xem tất cả trong thực đơn" }}
                </button>
              </div>

              <div
                v-for="dish in filteredResults"
                :key="dish.id"
                class="search-dish-card p-2 rounded-3 border d-flex align-items-center justify-content-between gap-3 hover-bg-light transition-all cursor-pointer"
                @click="goToDish(dish)"
              >
                <div class="d-flex align-items-center gap-3 overflow-hidden">
                  <img
                    :src="getImageUrl(dish.image)"
                    :alt="dish.name"
                    class="rounded-3 object-fit-cover flex-shrink-0"
                    style="width: 52px; height: 52px"
                    @error="(e) => (e.target.src = '/placeholders/dish.svg')"
                  />
                  <div class="overflow-hidden">
                    <h6 class="fw-bold text-dark mb-0.5 fs-7 text-truncate">{{ dish.name }}</h6>
                    <p class="text-muted fs-8 mb-0 text-truncate" style="max-width: 320px">
                      {{ dish.description || "Đặc sản tươi ngon chuẩn vị 3 miền" }}
                    </p>
                    <div class="d-flex align-items-center gap-2 mt-1">
                      <span class="badge bg-danger-subtle text-danger fs-8 px-2 py-0.5 rounded-pill">{{
                        dish.region || "Đặc sản"
                      }}</span>
                      <span class="text-danger fw-bold fs-7">{{ (dish.price || 0).toLocaleString("vi-VN") }}đ</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  class="btn btn-outline-danger btn-sm rounded-pill px-3 py-1 fs-8 fw-semibold flex-shrink-0"
                  @click.stop="goToDish(dish)"
                >
                  {{ langStore.isEnglish ? "Details" : "Chi tiết" }}
                </button>
              </div>
            </div>

            <!-- Empty State when searching -->
            <div v-else-if="searchQuery.trim()" class="text-center py-5">
              <div class="display-6 text-muted mb-2">🦀</div>
              <h6 class="fw-bold text-dark mb-1">
                {{ langStore.isEnglish ? "No dishes found" : "Không tìm thấy món ăn phù hợp" }}
              </h6>
              <p class="text-muted fs-8 mb-3">
                {{
                  langStore.isEnglish
                    ? "Try searching with different keywords or regions."
                    : 'Thử tìm với từ khóa khác như "Cua", "Lẩu", "Hấp", "Nướng"...'
                }}
              </p>
              <button
                type="button"
                class="btn btn-outline-danger btn-sm rounded-pill px-3.5 py-1.5 fw-bold fs-8"
                @click="goToMenuAll"
              >
                {{ langStore.isEnglish ? "Explore Full Menu" : "Khám Phá Toàn Bộ Thực Đơn" }}
              </button>
            </div>

            <!-- Default hint when no search query yet -->
            <div v-else class="text-center py-4 text-muted">
              <i class="fa-solid fa-magnifying-glass fs-3 text-danger opacity-50 mb-2 d-block"></i>
              <p class="fs-8 mb-0">
                {{
                  langStore.isEnglish
                    ? "Type a dish name, or choose from popular tags above."
                    : "Gõ tên món ăn hoặc chọn nhanh từ gợi ý phía trên."
                }}
              </p>
            </div>
          </div>

          <!-- Footer Shortcut Hint -->
          <div
            class="search-modal-footer bg-light px-3 py-2 border-top d-flex justify-content-between align-items-center fs-8 text-muted"
          >
            <span>
              <i class="fa-solid fa-keyboard me-1"></i>
              {{ langStore.isEnglish ? "Press" : "Bấm" }} <kbd class="bg-white border text-dark px-1.5 py-0.5 rounded">Enter</kbd>
              {{ langStore.isEnglish ? "to search all" : "để tìm tất cả" }}
            </span>
            <button type="button" class="btn btn-link text-danger fs-8 fw-bold text-decoration-none p-0" @click="goToMenuAll">
              {{ langStore.isEnglish ? "All dishes" : "Tất cả thực đơn" }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import { useAuthStore } from "../stores/authStore";
import { useLangStore } from "../stores/langStore";
import { useMenuStore } from "../stores/menuStore";
import { useTakeawayCartStore } from "../stores/takeawayCartStore";
import { useRouter, useRoute } from "vue-router";
import { getImageUrl as resolveImage, getAvatarUrl } from "../utils/imageHelper";

const authStore = useAuthStore();
const langStore = useLangStore();
const menuStore = useMenuStore();
const takeawayCartStore = useTakeawayCartStore();
const router = useRouter();
const route = useRoute();

const userAvatarUrl = computed(() => getAvatarUrl(authStore.user?.avatar, authStore.user?.id || authStore.user?.email || authStore.user?.name));
const roleLabel = computed(() => {
  const r = authStore.user?.role;
  const map = langStore.isEnglish
    ? { admin: "Administrator", manager: "Manager", staff: "Staff", customer: "Member" }
    : { admin: "Quản trị viên", manager: "Quản lý", staff: "Nhân viên", customer: "Hội viên" };
  return map[r] || r || "";
});

// Menu thu gọn (mobile) và menu tài khoản: tự quản bằng Vue, không cần Bootstrap JS
const menuOpen = ref(false);
const accountOpen = ref(false);
const accountRef = ref(null);
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false;
    accountOpen.value = false;
  },
);
const onDocClick = (e) => {
  if (accountOpen.value && !accountRef.value?.contains(e.target)) accountOpen.value = false;
};

const isSearchOpen = ref(false);
const searchQuery = ref("");
const searchInputRef = ref(null);

const popularTags = [
  "Cua Cà Mau",
  "Cua Rang Me",
  "Lẩu Cua Đồng",
  "Lẩu Cá Kèo",
  "Hấp Nước Dừa",
  "Tôm Hùm",
  "Miền Nam",
  "Miền Bắc",
];

const removeVietnameseTones = (str) => {
  if (!str) return "";
  str = str.toLowerCase();
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
  str = str.replace(/đ/g, "d");
  str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, "");
  str = str.replace(/\u02C6|\u0306|\u031B/g, "");
  return str.trim();
};

const getImageUrl = (image) => resolveImage(image, "thumb");

const calculateRelevanceScore = (dish, query, cleanQuery) => {
  const name = (dish.name || "").toLowerCase();
  const cleanName = removeVietnameseTones(name);
  const desc = (dish.description || "").toLowerCase();
  const cleanDesc = removeVietnameseTones(desc);
  const reg = (dish.region || "").toLowerCase();
  const cleanReg = removeVietnameseTones(reg);

  let score = 0;

  // 1. EXACT MATCH TÊN MÓN: +1000 điểm
  if (name === query) score += 1000;
  else if (cleanName === cleanQuery) score += 950;

  // 2. TÊN BẮT ĐẦU BẰNG TỪ KHÓA: +600 điểm
  else if (name.startsWith(query)) score += 600;
  else if (cleanName.startsWith(cleanQuery)) score += 550;

  // 3. TÊN CHỨA CỤM TỪ KHÓA NGUYÊN VẸN: +400 điểm
  else if (name.includes(query)) score += 400;
  else if (cleanName.includes(cleanQuery)) score += 350;

  // 4. KHỚP TỪNG TỪ ĐƠN TRONG TÊN: +100 đến +200 điểm
  const tokens = cleanQuery.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    const matchedTokens = tokens.filter((t) => cleanName.includes(t));
    score += (matchedTokens.length / tokens.length) * 200;
  }

  // 5. KHỚP VÙNG MIỀN: +80 điểm
  if (reg === query || cleanReg === cleanQuery) score += 80;
  else if (reg.includes(query) || cleanReg.includes(cleanQuery)) score += 40;

  // 6. KHỚP MÔ TẢ MÓN ĂN: +20 điểm
  if (desc.includes(query) || cleanDesc.includes(cleanQuery)) score += 20;

  // 7. BONUS ĐỘ CÔ ĐỌNG (Tên ngắn gọn sát với từ khóa có rank cao hơn):
  if (score >= 100) {
    score += Math.max(0, 30 - Math.floor(cleanName.length / 2));
  }

  return score;
};

const filteredResults = computed(() => {
  const rawQ = searchQuery.value.trim();
  if (!rawQ) return [];
  const q = rawQ.toLowerCase();
  const cleanQ = removeVietnameseTones(q);

  return (menuStore.dishes || [])
    .map((dish) => ({
      dish,
      score: calculateRelevanceScore(dish, q, cleanQ),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.dish)
    .slice(0, 8);
});

const openSearchModal = async () => {
  isSearchOpen.value = true;
  if (menuStore.dishes.length === 0) {
    menuStore.fetchDishes({ limit: 100 });
  }
  await nextTick();
  if (searchInputRef.value) {
    searchInputRef.value.focus();
  }
};

const closeSearchModal = () => {
  isSearchOpen.value = false;
};

const selectTag = (tag) => {
  searchQuery.value = tag;
  if (searchInputRef.value) {
    searchInputRef.value.focus();
  }
};

const handleSearchSubmit = () => {
  const query = searchQuery.value.trim();
  closeSearchModal();
  router.push({
    path: "/thuc-don",
    query: query ? { search: query } : {},
  });
};

const goToDish = (dish) => {
  closeSearchModal();
  if (dish.slug) {
    router.push(`/mon-an/${dish.slug}`);
  } else {
    router.push({
      path: "/thuc-don",
      query: { search: dish.name },
    });
  }
};

const goToMenuAll = () => {
  closeSearchModal();
  router.push("/thuc-don");
};

const handleLogout = () => {
  authStore.logout();
  router.push("/");
};

const handleKeyDown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "k") {
    e.preventDefault();
    if (isSearchOpen.value) {
      closeSearchModal();
    } else {
      openSearchModal();
    }
  }
  if (e.key === "Escape") {
    if (isSearchOpen.value) closeSearchModal();
    accountOpen.value = false;
  }
};

onMounted(() => {
  window.addEventListener("keydown", handleKeyDown);
  document.addEventListener("click", onDocClick);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeyDown);
  document.removeEventListener("click", onDocClick);
});
</script>

<style scoped>
/* Dải khuyến mãi sơn son, mép dưới cắt răng cưa như mép giấy gói */
.promo {
  position: relative;
  z-index: 1031;
  background: var(--son);
  color: #fff;
  font-size: 0.8125rem;
  text-align: center;
  padding: 7px 12px;
}
.promo-link {
  color: var(--nghe);
  font-weight: 700;
  margin-left: 0.5rem;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.promo-link:hover {
  color: #fff;
}
.promo::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -6px;
  height: 6px;
  background: radial-gradient(circle at 6px -2px, var(--son) 6px, transparent 6.5px) 0 0 / 12px 6px repeat-x;
}

.site-header {
  z-index: 1030;
}
.site-nav {
  background: rgba(251, 246, 236, 0.96);
  backdrop-filter: blur(6px);
  border-bottom: 1px solid var(--line);
  min-height: 76px;
  padding-top: 0;
  padding-bottom: 0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  text-decoration: none;
}
.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1;
}
.brand-name {
  font-family: var(--fd);
  font-weight: 800;
  font-size: 1.45rem;
  color: var(--muc);
}
.brand-sub {
  font-size: 0.75rem;
  color: var(--gom);
  font-family: var(--fd);
  font-style: italic;
  margin-top: 3px;
}
@media (max-width: 575.98px) {
  .brand-sub {
    display: none;
  }
}

.navbar-nav .nav-link {
  white-space: nowrap;
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--muc);
  padding: 0.5rem 0.8rem;
  position: relative;
}
.navbar-nav .nav-link:hover {
  color: var(--son);
}
.navbar-nav .nav-link.active {
  color: var(--son);
}
@media (min-width: 1200px) {
  .navbar-nav .nav-link {
    height: 76px;
    display: flex;
    align-items: center;
  }
  .navbar-nav .nav-link.active::after,
  .navbar-nav .nav-link:hover::after {
    content: "";
    position: absolute;
    left: 0.8rem;
    right: 0.8rem;
    bottom: 0;
    height: 3px;
    background: var(--son);
  }
}

.search-trigger {
  align-items: center;
  gap: 0.5rem;
  height: 42px;
  padding: 0 0.4rem 0 0.85rem;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: #fff;
  color: var(--mut);
  font-size: 0.875rem;
  min-width: 170px;
  transition: border-color 0.15s ease;
}
@media (min-width: 1400px) {
  .search-trigger {
    min-width: 210px;
    padding: 0 0.4rem 0 1rem;
  }
}
.search-trigger:hover {
  border-color: var(--son);
  color: var(--muc);
}
.search-trigger kbd {
  margin-left: auto;
  background: var(--do);
  color: var(--muc-2);
  border: 0;
  border-radius: 999px;
  font-size: 0.6875rem;
  padding: 0.2rem 0.55rem;
  box-shadow: none;
}

.icon-btn,
.lang-btn {
  height: 42px;
  min-width: 42px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muc);
  font-weight: 700;
  font-size: 0.8125rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.6rem;
}
.icon-btn:hover,
.lang-btn:hover {
  background: var(--do);
}

.avatar-trigger {
  width: 42px;
  height: 42px;
  padding: 2px;
  border-radius: 50%;
  border: 2px solid var(--line);
  background: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.avatar-trigger:hover,
.avatar-trigger[aria-expanded="true"] {
  border-color: var(--son);
  box-shadow: 0 0 0 3px rgba(179, 38, 30, 0.12);
}
.avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}
.avatar-menu-img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 1.5px solid var(--line);
  background: var(--gao);
}
/* Menu thu gọn: nút tài khoản nằm sát trái nên menu xổ mở về bên phải (thay cho Popper của Bootstrap JS) */
@media (max-width: 1199.98px) {
  .dropdown-menu[data-bs-popper] {
    left: 0;
    right: auto;
  }
}
.site-nav :deep(.btn-danger) {
  height: 44px;
  display: inline-flex;
  align-items: center;
  padding: 0 1.25rem;
  box-shadow: 0 4px 12px rgba(179, 38, 30, 0.25);
}

/* Modal Search Styles */
.search-modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(43, 29, 20, 0.55);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 80px 16px 24px;
}

.search-modal-container {
  width: 100%;
  max-width: 640px;
  background: #ffffff;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  animation: modalSlideDown 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.hover-danger:hover {
  background-color: var(--cua-soft) !important;
  color: var(--cua) !important;
  border-color: var(--cua) !important;
}

.search-dish-card:hover {
  background-color: var(--gao);
  border-color: var(--son) !important;
}

.cursor-pointer {
  cursor: pointer;
}

.font-xs {
  font-size: 0.8rem;
}

.font-2xs {
  font-size: 0.68rem;
}

@keyframes modalSlideDown {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.search-fade-enter-active,
.search-fade-leave-active {
  transition: opacity 0.2s ease;
}

.search-fade-enter-from,
.search-fade-leave-to {
  opacity: 0;
}
</style>
