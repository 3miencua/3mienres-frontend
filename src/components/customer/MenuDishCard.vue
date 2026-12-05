<template>
  <article :class="['mdc', { so: soldOut }]">
    <router-link :to="link" :class="['pic', regionKey]" :aria-label="dish.name">
      <img :src="getImageUrl(dish.image, 'card')" :alt="dish.name" loading="lazy" decoding="async" @error="onImgError" />
      <span v-if="soldOut" class="soldout">{{ isEn ? "Sold out today" : "Tạm hết hôm nay" }}</span>
    </router-link>
    <span v-if="dish.isFeatured" class="bdg">{{ isEn ? "Chef picks" : "Bếp trưởng gợi ý" }}</span>
    <button type="button" :class="['wish', { on: isFav }]" :aria-label="favLabel" :aria-pressed="isFav" @click="toggleFav">
      <i :class="[isFav ? 'fa-solid' : 'fa-regular', 'fa-heart']"></i>
    </button>
    <div class="bd">
      <span class="reg" :style="{ color: `var(--${regionKey || 'gom'})` }">
        <i class="dot" aria-hidden="true"></i>{{ regionLabel
        }}<template v-if="showCategory && categoryName"> · {{ categoryName }}</template>
      </span>
      <h3>
        <router-link :to="link">{{ dish.name }}</router-link>
      </h3>
      <p v-if="dish.description" class="desc">{{ dish.description }}</p>
      <div class="ft">
        <span class="price">
          {{ fmt(finalPrice) }}
          <s v-if="dish.discountPrice && dish.discountPrice < dish.price">{{ fmt(dish.price) }}</s>
        </span>
        <button
          type="button"
          class="add"
          :class="{ disabled: soldOut, picked: pickedQty > 0 }"
          :disabled="soldOut"
          :aria-label="isEn ? `Pre-order ${dish.name} with a booking` : `Chọn trước ${dish.name} cho đơn đặt bàn`"
          @click="addPreOrder"
        >
          <span v-if="pickedQty > 0" class="add-cnt">×{{ pickedQty }}</span>
          <i v-else class="fa-solid fa-plus"></i>
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../../stores/authStore";
import { useLangStore } from "../../stores/langStore";
import { usePreOrderDraftStore } from "../../stores/preOrderDraftStore";
import { toast } from "../../composables/useToast";
import { getImageUrl, onImgError } from "../../utils/imageHelper";

const props = defineProps({
  dish: { type: Object, required: true },
  showCategory: { type: Boolean, default: false },
});
const authStore = useAuthStore();
const langStore = useLangStore();
const preOrderDraftStore = usePreOrderDraftStore();
const route = useRoute();
const router = useRouter();
const isEn = computed(() => langStore.isEnglish);
const pickedQty = computed(() => preOrderDraftStore.qtyOf(props.dish.id));

const addPreOrder = () => {
  if (soldOut.value) return;
  preOrderDraftStore.addDish(props.dish.id, 1);
  toast.success(
    isEn.value
      ? `Saved "${props.dish.name}" for your booking`
      : `Đã lưu "${props.dish.name}" vào danh sách đặt trước`,
  );
};

const KEY = { Bắc: "bac", Trung: "trung", Nam: "nam" };
const EN = { Bắc: "Northern", Trung: "Central", Nam: "Southern" };
const regionKey = computed(() => KEY[props.dish.region] || "");
const regionLabel = computed(() =>
  props.dish.region
    ? isEn.value
      ? EN[props.dish.region] || props.dish.region
      : `Miền ${props.dish.region}`
    : isEn.value
      ? "House special"
      : "Món nhà làm",
);
const soldOut = computed(() => props.dish.availability === false || (!!props.dish.status && props.dish.status !== "AVAILABLE"));
const categoryName = computed(() => (typeof props.dish.category === "object" ? props.dish.category?.name : ""));

// Yêu thích — chưa đăng nhập thì chuyển sang trang đăng nhập
const isFav = computed(() => authStore.isFavorite(props.dish.id));
const favLabel = computed(
  () =>
    (isFav.value
      ? isEn.value
        ? "Remove from favourites: "
        : "Bỏ yêu thích: "
      : isEn.value
        ? "Add to favourites: "
        : "Yêu thích: ") + props.dish.name,
);
const toggleFav = async () => {
  if (!authStore.isAuthenticated) {
    toast.info(isEn.value ? "Sign in to save favourite dishes." : "Đăng nhập để lưu món yêu thích.");
    router.push({ path: "/login", query: { redirect: route.fullPath } });
    return;
  }
  try {
    const res = await authStore.toggleFavorite(props.dish.id);
    toast.success(res.message);
  } catch (err) {
    toast.error(err.message);
  }
};
const finalPrice = computed(() => props.dish.discountPrice || props.dish.price || 0);
const link = computed(() => (props.dish.slug ? `/mon-an/${props.dish.slug}` : "/thuc-don"));
const fmt = (n) => `${Number(n).toLocaleString("vi-VN")}đ`;
</script>

<style scoped>
.mdc {
  position: relative;
  height: 100%;
  background: #fff;
  border-radius: var(--r-lg);
  border: 1px solid var(--line);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition:
    box-shadow 0.2s,
    transform 0.2s;
}
.mdc:hover {
  box-shadow: var(--shadow-2);
  transform: translateY(-3px);
}
.pic {
  position: relative;
  aspect-ratio: 1 / 0.86;
  display: block;
  overflow: hidden;
  background: var(--nghe-l);
}
.pic.bac {
  background: var(--bac-l);
}
.pic.trung {
  background: var(--trung-l);
}
.pic.nam {
  background: var(--nam-l);
}
.pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s;
}
.mdc:hover .pic img {
  transform: scale(1.04);
}
.bdg {
  position: absolute;
  left: 12px;
  top: 12px;
  font-size: 11px;
  font-weight: 800;
  padding: 4px 9px;
  border-radius: 20px;
  background: var(--nghe);
  color: var(--muc);
}
.wish {
  position: absolute;
  right: 12px;
  top: 12px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 0;
  background: #fff;
  color: var(--muc);
  display: grid;
  place-items: center;
  box-shadow: var(--shadow-1);
  transition: transform 0.15s;
}
.wish:hover {
  transform: scale(1.08);
}
.wish.on {
  color: var(--son);
}
.bd {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}
.reg {
  font-size: 12.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}
h3 {
  font-size: 18px;
  line-height: 1.25;
  margin: 0;
}
h3 a {
  color: var(--muc);
  text-decoration: none;
}
h3 a:hover {
  color: var(--son);
}
.desc {
  font-size: 13px;
  color: var(--mut);
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.ft {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 6px;
}
.price {
  font-family: var(--fd);
  font-weight: 800;
  font-size: 19px;
  color: var(--son);
}
.price s {
  font-family: var(--f);
  font-size: 12.5px;
  color: var(--mut);
  font-weight: 500;
  margin-left: 6px;
}
.add {
  border: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--muc);
  color: #fff;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition:
    background-color 0.15s,
    transform 0.15s;
}
.add.picked {
  background: var(--son);
}
.add-cnt {
  font-size: 12px;
  font-weight: 800;
}
.add:hover {
  background: var(--son);
  color: #fff;
  transform: scale(1.08);
}
.add.disabled {
  pointer-events: none;
  opacity: 0.35;
}
.so .pic img {
  filter: grayscale(0.9);
  opacity: 0.55;
}
.soldout {
  position: absolute;
  inset: auto 0 0 0;
  background: rgba(43, 29, 20, 0.85);
  color: #fff;
  text-align: center;
  font-weight: 700;
  font-size: 13px;
  padding: 7px;
}
@media (max-width: 520px) {
  .bd {
    padding: 12px;
  }
  h3 {
    font-size: 16px;
  }
  .desc {
    display: none;
  }
  .add {
    width: 34px;
    height: 34px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .mdc,
  .pic img,
  .add {
    transition: none;
  }
  .mdc:hover {
    transform: none;
  }
}
</style>
