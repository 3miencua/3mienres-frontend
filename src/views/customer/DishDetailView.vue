<template>
  <div class="qn wrap-n">
    <nav class="crumb" aria-label="breadcrumb">
      <router-link to="/thuc-don">{{ isEn ? "Menu" : "Thực đơn" }}</router-link>
      <template v-if="dish">
        <i class="fa-solid fa-chevron-right"></i>
        <router-link :to="{ path: '/thuc-don', query: { region: dish.region } }">{{
          regionLabel(dish.region, isEn)
        }}</router-link>
        <i class="fa-solid fa-chevron-right"></i>
        <b>{{ dish.name }}</b>
      </template>
    </nav>

    <div v-if="loading && !dish" class="empty">
      <div class="spinner-border text-danger" role="status"></div>
      <p class="mt-3">{{ isEn ? "Loading dish details..." : "Đang tải thông tin món ăn..." }}</p>
    </div>

    <div v-else-if="!dish" class="empty">
      <div class="ei"><i class="fa-solid fa-utensils"></i></div>
      <h3>{{ isEn ? "Dish not found" : "Không tìm thấy món ăn này" }}</h3>
      <p>{{ isEn ? "It may have been removed from the menu." : "Món có thể đã được gỡ khỏi thực đơn." }}</p>
      <router-link to="/thuc-don" class="btn pri">{{ isEn ? "Explore the menu" : "Xem thực đơn" }}</router-link>
    </div>

    <template v-else>
      <div class="pd">
        <div>
          <div :class="['pd-g', 'pic', rk]">
            <img
              :class="view === 'art' ? 'art' : 'photo'"
              :src="view === 'art' ? artUrl : getImageUrl(dish.image, 'hero')"
              :alt="dish.name"
              @error="onImgError"
            />
            <span v-if="soldOut" class="soldout">
              {{ isEn ? "Unavailable today" : "Tạm hết hôm nay — đặt trước cho ngày khác" }}
            </span>
          </div>
          <div v-if="artUrl" class="pd-thumbs">
            <button
              type="button"
              :class="['pic', rk, { on: view === 'art' }]"
              :aria-label="isEn ? 'Illustration' : 'Hình minh họa'"
              @click="view = 'art'"
            >
              <img :src="artUrl" alt="" />
            </button>
            <button
              type="button"
              :class="['pic', rk, { on: view === 'photo' }]"
              :aria-label="isEn ? 'Photo' : 'Ảnh chụp'"
              @click="view = 'photo'"
            >
              <img class="ph" :src="getImageUrl(dish.image, 'thumb')" alt="" @error="onImgError" />
            </button>
          </div>
        </div>

        <div>
          <span class="kick" :style="{ color: `var(--${rk})` }">
            {{ regionLabel(dish.region, isEn) }}<template v-if="dish.category?.name"> · {{ dish.category.name }}</template>
          </span>
          <h1>{{ dish.name }}</h1>
          <div class="meta-i">
            <span class="stars" aria-hidden="true">{{ starText }}</span>
            <b>{{ rating.toFixed(1) }}</b>
            <span>· {{ dish.ratingCount || 0 }} {{ isEn ? "reviews" : "đánh giá" }}</span>
            <span v-if="!soldOut" class="ok-dot">
              · <i class="fa-solid fa-circle-check"></i> {{ isEn ? "Available today" : "Sẵn sàng phục vụ" }}
            </span>
          </div>
          <p class="lead">{{ dish.description }}</p>
          <div class="price">{{ formatPrice(dish.price) }}</div>

          <div class="buy">
            <div class="qty lg">
              <button type="button" :disabled="qty <= 1" :aria-label="isEn ? 'Less' : 'Bớt'" @click="qty--">
                <i class="fa-solid fa-minus"></i>
              </button>
              <span>{{ qty }}</span>
              <button type="button" :aria-label="isEn ? 'More' : 'Thêm'" @click="qty++">
                <i class="fa-solid fa-plus"></i>
              </button>
            </div>
            <router-link :to="{ path: '/dat-ban', query: { preDishId: dish.id, qty } }" class="btn pri lg" style="flex: 1">
              <i class="fa-solid fa-calendar-check"></i>
              {{ isEn ? "Book a table with this dish" : "Đặt bàn kèm món" }} · {{ formatPrice(dish.price * qty) }}
            </router-link>
            <button
              type="button"
              :class="['wish', { on: isFav }]"
              :aria-label="isFav ? 'Bỏ thích món này' : 'Lưu món ăn yêu thích'"
              :aria-pressed="isFav"
              @click="handleToggleFav"
            >
              <i :class="[isFav ? 'fa-solid' : 'fa-regular', 'fa-heart']"></i>
            </button>
          </div>

          <ul class="info-l">
            <li><i class="fa-regular fa-clock"></i> {{ isEn ? "Served in ~15–20 min" : "Lên món ~15–20 phút" }}</li>
            <li><i class="fa-solid fa-fish"></i> {{ isEn ? "Fresh ingredients daily" : "Nguyên liệu nhập mỗi sáng" }}</li>
            <li>
              <i class="fa-solid fa-location-dot"></i>
              {{ isEn ? "Recipe from the " + regionLabel(dish.region, true) : "Công thức " + regionLabel(dish.region) }}
            </li>
            <li><i class="fa-solid fa-utensils"></i> {{ isEn ? "Pre-order with your table" : "Gọi trước khi đặt bàn" }}</li>
          </ul>

          <div class="origin tile-bg">
            <img :src="asset(`brand/trong-dong/trong-dong-${rk || 'son'}.svg`)" alt="" />
            <div>
              <b class="serif">{{ isEn ? "The story of the dish" : "Chuyện của món" }}</b>
              <p class="small">
                {{
                  isEn
                    ? `${dish.name} is cooked from a family recipe of the ${regionLabel(dish.region, true)} kitchen, with ingredients bought every morning.`
                    : `${dish.name} được bếp ${regionLabel(dish.region)} nấu theo công thức nhà — nguyên liệu nhập mỗi sáng.`
                }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="tabs" role="tablist">
        <button type="button" role="tab" :class="{ on: tab === 'rv' }" :aria-selected="tab === 'rv'" @click="tab = 'rv'">
          {{ isEn ? "Reviews" : "Đánh giá" }} <span class="c">{{ dish.ratingCount || 0 }}</span>
        </button>
        <button type="button" role="tab" :class="{ on: tab === 'ig' }" :aria-selected="tab === 'ig'" @click="tab = 'ig'">
          {{ isEn ? "Ingredients & allergens" : "Thành phần & dị ứng" }}
        </button>
      </div>
      <DishReviewSection
        v-show="tab === 'rv'"
        :dish-id="dish.id"
        :is-authenticated="authStore.isAuthenticated"
        :is-english="isEn"
        @review-added="fetchDish"
      />
      <div v-show="tab === 'ig'" class="box">
        <p class="mb-2">{{ dish.description }}</p>
        <p class="small muted mb-0">
          {{
            isEn
              ? "May contain: gluten, peanuts, seafood, fish sauce. Tell the staff when booking if you have allergies."
              : "Có thể chứa: gluten, đậu phộng, hải sản, nước mắm. Báo nhân viên khi đặt bàn nếu bạn bị dị ứng."
          }}
        </p>
      </div>

      <section v-if="relatedDishes.length" class="rel">
        <div class="sec-h">
          <h2>
            {{ isEn ? `More from the ${regionLabel(dish.region, true)}` : `Món ${regionLabel(dish.region).toLowerCase()} khác` }}
          </h2>
          <router-link :to="{ path: '/thuc-don', query: { region: dish.region } }">
            {{ isEn ? "View all" : "Xem tất cả" }} <i class="fa-solid fa-arrow-right"></i>
          </router-link>
        </div>
        <div class="rel-grid">
          <router-link v-for="rel in relatedDishes" :key="rel.id" :to="`/mon-an/${rel.slug}`" class="rcard">
            <span :class="['pic', rk]">
              <img :src="getImageUrl(rel.image)" :alt="rel.name" loading="lazy" @error="onImgError" />
            </span>
            <span class="bd">
              <b>{{ rel.name }}</b>
              <span class="price">{{ formatPrice(rel.price) }}</span>
            </span>
          </router-link>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { menu as menuApi } from "@/api";
import DishReviewSection from "@/components/customer/DishReviewSection.vue";
import { toast } from "@/composables/useToast";
import { useAuthStore } from "@/stores/authStore";
import { useLangStore } from "@/stores/langStore";
import { asset, getImageUrl, onImgError } from "@/utils/imageHelper";
import { formatPrice, regionLabel } from "@/utils/menu";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

const dish = ref(null);
const loading = ref(false);
const relatedDishes = ref([]);
const qty = ref(1);
const view = ref("art");
const tab = ref("rv");

const RK = { Bắc: "bac", Trung: "trung", Nam: "nam" };
const rk = computed(() => RK[dish.value?.region] || "");
const soldOut = computed(() => dish.value?.availability === false || (!!dish.value?.status && dish.value.status !== "AVAILABLE"));
const isFav = computed(() => !!dish.value && authStore.isFavorite(dish.value.id));
const rating = computed(() => Number(dish.value?.ratingAverage) || 5);
const starText = computed(() => "★★★★★".slice(0, Math.round(rating.value)) + "☆☆☆☆☆".slice(Math.round(rating.value)));

// Hình minh họa SVG chỉ có với ảnh nằm trên R2 dạng key ("dishes/bac/pho-bo")
const artUrl = computed(() => {
  const img = dish.value?.image || "";
  return /^dishes\/[^.]+$/.test(img.replace(/^\/+/, "")) ? asset(`${img.replace(/^\/+/, "")}/dish.svg`) : "";
});

const handleToggleFav = async () => {
  if (!dish.value) return;
  if (!authStore.isAuthenticated) {
    toast.info(isEn.value ? "Please sign in to save favourites!" : "Vui lòng đăng nhập để lưu món ăn yêu thích!");
    router.push({ path: "/login", query: { redirect: route.fullPath } });
    return;
  }
  try {
    const res = await authStore.toggleFavorite(dish.value.id);
    toast.success(res.message);
  } catch (err) {
    toast.error(err.message);
  }
};

const fetchRelatedDishes = async (region, currentDishId) => {
  try {
    const { items: list } = await menuApi.dishes({ region, limit: 5 });
    relatedDishes.value = list.filter((d) => d.id !== currentDishId).slice(0, 4);
  } catch (err) {
    console.error("Lỗi lấy món liên quan:", err);
  }
};

const fetchDish = async () => {
  loading.value = true;
  try {
    dish.value = await menuApi.dishBySlug(route.params.slug);
    if (dish.value?.region) fetchRelatedDishes(dish.value.region, dish.value.id);
  } catch (err) {
    console.error("Lỗi lấy chi tiết món ăn:", err);
  } finally {
    loading.value = false;
  }
};

watch(artUrl, (u) => (view.value = u ? "art" : "photo"), { immediate: true });

watch(
  () => route.params.slug,
  () => {
    qty.value = 1;
    tab.value = "rv";
    fetchDish();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },
);

onMounted(fetchDish);
</script>

<style scoped>
.pic.bac {
  background: var(--bac-l);
}
.pic.trung {
  background: var(--trung-l);
}
.pic.nam {
  background: var(--nam-l);
}
.pic {
  background: var(--nghe-l);
}
.pd {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  gap: 44px;
  padding-bottom: 40px;
}
.pd-g {
  border-radius: var(--r-lg);
  display: grid;
  place-items: center;
  aspect-ratio: 1 / 0.9;
  position: relative;
  overflow: hidden;
}
.pd-g img.art {
  width: 74%;
  filter: drop-shadow(0 20px 24px rgba(60, 35, 15, 0.25));
}
.pd-g img.photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.soldout {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(43, 29, 20, 0.85);
  color: #fff;
  text-align: center;
  padding: 10px;
  font-weight: 700;
}
.pd-thumbs {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}
.pd-thumbs button {
  width: 76px;
  height: 66px;
  border-radius: 12px;
  border: 2px solid transparent;
  display: grid;
  place-items: center;
  overflow: hidden;
  padding: 0;
}
.pd-thumbs button.on {
  border-color: var(--son);
}
.pd-thumbs img {
  width: 80%;
}
.pd-thumbs img.ph {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pd h1 {
  font-size: 40px;
  margin: 6px 0 8px;
}
.meta-i {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  font-size: 13.5px;
  color: var(--mut);
}
.meta-i b {
  color: var(--muc);
}
.stars {
  color: var(--nghe);
  letter-spacing: 1px;
}
.ok-dot {
  color: var(--la);
}
.lead {
  font-size: 15.5px;
  color: var(--muc-2);
  margin: 12px 0 16px;
}
.price {
  font-family: var(--fd);
  font-weight: 800;
  color: var(--son);
  font-size: 19px;
}
.pd .price {
  font-size: 30px;
  margin-bottom: 18px;
}
.buy {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}
.wish {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 1.5px solid var(--line);
  background: #fff;
  display: grid;
  place-items: center;
  font-size: 18px;
  color: var(--muc);
}
.wish.on {
  color: var(--son);
  border-color: var(--son);
}
.info-l {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  font-size: 13.5px;
  margin: 18px 0 0;
}
.info-l li {
  display: flex;
  gap: 8px;
  align-items: center;
}
.info-l i {
  width: 16px;
  color: var(--son);
  text-align: center;
}
.origin {
  display: flex;
  gap: 16px;
  padding: 16px;
  border-radius: var(--r-md);
  margin-top: 18px;
  align-items: center;
}
.origin img {
  width: 70px;
  flex: none;
}
.origin b {
  font-family: var(--fd);
  font-size: 17px;
}
.origin p {
  margin: 4px 0 0;
}
/* Khung đánh giá (component con) nằm ngay dưới tab */
.review-section-card {
  margin-top: 0 !important;
}
.rel {
  padding: 50px 0 70px;
}
.sec-h {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin-bottom: 22px;
}
.sec-h h2 {
  font-size: 30px;
  margin: 0;
}
.sec-h > a {
  color: var(--son);
  font-weight: 700;
  white-space: nowrap;
  text-decoration: none;
}
.rel-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}
.rcard {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  overflow: hidden;
  color: var(--muc);
  text-decoration: none;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}
.rcard:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-2);
}
.rcard .pic {
  display: block;
  aspect-ratio: 4 / 3;
}
.rcard .pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.rcard .bd {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px 16px;
}
.rcard b {
  font-family: var(--fd);
  font-size: 18px;
}
@media (max-width: 860px) {
  .pd {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .pd h1 {
    font-size: 30px;
  }
  .rel-grid {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
}
</style>
