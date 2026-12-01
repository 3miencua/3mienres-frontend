<template>
  <li class="dish-row" :class="regionClass(dish.region)">
    <router-link :to="`/mon-an/${dish.slug}`" class="dish-link">
      <img :src="getImageUrl(dish.image)" alt="" class="dish-thumb" loading="lazy" width="96" height="96" />
      <span class="dish-body">
        <span class="dish-top">
          <span class="dish-name">{{ dish.name }}</span>
          <span class="dish-leader" aria-hidden="true"></span>
          <span class="dish-price">{{ formatPrice(dish.price) }}</span>
        </span>
        <span class="dish-desc">{{ dish.description }}</span>
        <span class="dish-meta">
          <span class="region-dot"></span>
          {{ regionLabel(dish.region, isEn) }}
          <span v-if="dish.availability === false" class="sold-out">{{ isEn ? "Sold out today" : "Hôm nay hết" }}</span>
        </span>
      </span>
    </router-link>
    <button type="button" class="fav-btn" :class="{ on: isFav }" :aria-pressed="isFav" :aria-label="favLabel" @click="toggleFav">
      <i :class="isFav ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
    </button>
  </li>
</template>

<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import { useLangStore } from "@/stores/langStore";
import { toast } from "@/composables/useToast";
import { getImageUrl } from "@/utils/imageHelper";
import { formatPrice, regionClass, regionLabel } from "@/utils/menu";

const props = defineProps({ dish: { type: Object, required: true } });

const authStore = useAuthStore();
const langStore = useLangStore();
const route = useRoute();
const router = useRouter();

const isEn = computed(() => langStore.isEnglish);
const isFav = computed(() => authStore.isFavorite(props.dish.id));
const favLabel = computed(() => {
  const prefix = isFav.value
    ? isEn.value
      ? "Remove from favourites: "
      : "Bỏ yêu thích: "
    : isEn.value
      ? "Add to favourites: "
      : "Yêu thích: ";
  return prefix + props.dish.name;
});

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
</script>

<style scoped>
.dish-row {
  --region: var(--muted);
  position: relative;
  display: flex;
  gap: 1rem;
  padding: 0.9rem 0;
  border-bottom: 1px dashed var(--line);
}
.dish-link {
  display: flex;
  gap: 1rem;
  flex: 1;
  min-width: 0;
  color: inherit;
  text-decoration: none;
  padding-right: 2.5rem;
}
.dish-thumb {
  width: 96px;
  height: 96px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: var(--r-md);
  background: var(--suong);
  border-bottom: 4px solid var(--region);
}
.dish-body {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
  flex: 1;
}
.dish-top {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}
.dish-name {
  font-weight: 700;
  font-size: 1.0625rem;
  color: var(--cham);
  line-height: 1.3;
}
.dish-link:hover .dish-name {
  color: var(--cua);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.dish-leader {
  flex: 1;
  min-width: 1rem;
  border-bottom: 2px dotted #b9c1bd;
  transform: translateY(-0.3em);
}
.dish-price {
  font-weight: 700;
  color: var(--cua);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.dish-desc {
  color: var(--muted);
  font-size: 0.875rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.dish-meta {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8125rem;
  color: var(--muted);
}
.sold-out {
  margin-left: 0.4rem;
  color: var(--cua-dark);
  font-weight: 600;
}

.fav-btn {
  position: absolute;
  right: 0;
  bottom: 0.9rem;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: var(--vo-so);
  color: var(--muted);
  display: grid;
  place-items: center;
}
.fav-btn:hover {
  color: var(--cua);
  border-color: var(--cua);
}
.fav-btn.on {
  color: var(--cua);
  border-color: var(--cua-soft);
  background: var(--cua-soft);
}

@media (max-width: 575.98px) {
  .dish-thumb {
    width: 76px;
    height: 76px;
  }
  .dish-top {
    flex-wrap: wrap;
  }
  .dish-leader {
    display: none;
  }
  .dish-price {
    width: 100%;
  }
}
</style>
