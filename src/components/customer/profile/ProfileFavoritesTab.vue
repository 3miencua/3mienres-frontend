<template>
  <div class="glass-card p-4 rounded-4 bg-white border shadow-2xs">
    <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
      <div>
        <h5 class="fw-bold brand-font text-dark mb-0">
          <i class="fa-solid fa-heart text-danger me-2"></i
          >{{ langStore.isEnglish ? "My Favorite Dishes" : "Danh Sách Món Ăn Yêu Thích" }}
        </h5>
        <small class="text-muted fs-8">{{
          langStore.isEnglish
            ? "Your saved seafood specialties for quick re-ordering."
            : "Các món đặc sản bạn đã bấm yêu thích để đặt bàn thưởng thức nhanh."
        }}</small>
      </div>
      <span class="badge bg-danger bg-opacity-10 text-danger rounded-pill px-3 py-1 fs-8 fw-bold">
        {{ favoriteDishes.length }} {{ langStore.isEnglish ? "dishes" : "món" }}
      </span>
    </div>

    <div v-if="favoritesLoading" class="text-center py-5">
      <div class="spinner-border text-danger spinner-border-sm me-2" role="status"></div>
      <span class="text-muted small">Đang tải danh sách món yêu thích...</span>
    </div>

    <div v-else-if="favoriteDishes.length === 0" class="text-center py-5 text-muted">
      <i class="fa-solid fa-heart-crack display-6 text-secondary opacity-40 mb-2 d-block"></i>
      <p class="small mb-3">
        {{ langStore.isEnglish ? "You have no favorite dishes yet." : "Bạn chưa lưu món ăn yêu thích nào." }}
      </p>
      <router-link to="/thuc-don" class="btn btn-danger btn-sm rounded-pill px-4 fw-bold">
        <i class="fa-solid fa-utensils me-1"></i> {{ langStore.isEnglish ? "Explore Menu" : "Khám Phá Thực Đơn Ngay" }}
      </router-link>
    </div>

    <div v-else class="row g-3">
      <div v-for="dish in favoriteDishes" :key="dish.id" class="col-md-6">
        <div class="card border rounded-4 overflow-hidden h-100 shadow-2xs hover-lift transition-all bg-white">
          <div class="position-relative" style="height: 140px">
            <img
              :src="getImageUrl(dish.image)"
              :alt="dish.name"
              class="w-100 h-100 object-fit-cover"
              onerror="this.src = '/placeholders/dish.svg'"
            />
            <span
              :class="[
                'badge position-absolute top-0 end-0 m-2.5 px-2 py-1 rounded-pill fs-9 shadow-sm fw-bold',
                dish.region === 'Bắc' ? 'bg-primary' : dish.region === 'Trung' ? 'bg-warning text-dark' : 'bg-success',
              ]"
            >
              Miền {{ dish.region }}
            </span>
            <button
              type="button"
              @click="removeFavorite(dish.id)"
              class="btn btn-danger btn-sm rounded-circle position-absolute top-0 start-0 m-2.5 shadow-sm p-0 d-flex align-items-center justify-content-center"
              style="width: 28px; height: 28px"
              title="Bỏ thích món này"
            >
              <i class="fa-solid fa-heart text-white fs-9"></i>
            </button>
          </div>

          <div class="p-3 d-flex flex-column justify-content-between flex-grow-1">
            <div>
              <h6 class="fw-bold text-dark mb-1 brand-font fs-7 text-truncate">{{ dish.name }}</h6>
              <span class="text-danger fw-bold fs-7">{{ (dish.price || 0).toLocaleString("vi-VN") }}đ</span>
            </div>

            <div class="d-flex justify-content-between align-items-center gap-2 pt-2.5 mt-2 border-top">
              <router-link
                :to="`/mon-an/${dish.slug || dish.id}`"
                class="btn btn-light btn-sm rounded-pill px-3 fs-9 fw-bold text-secondary border flex-grow-1"
              >
                <i class="fa-solid fa-eye me-1"></i> Chi Tiết
              </router-link>
              <router-link to="/dat-ban" class="btn btn-danger btn-sm rounded-pill px-3 fs-9 fw-bold flex-grow-1 shadow-2xs">
                <i class="fa-solid fa-calendar-plus me-1"></i> Đặt Bàn
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useLangStore } from "@/stores/langStore";
import { getImageUrl } from "@/utils/imageHelper";

const props = defineProps({
  dishes: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
});
const emit = defineEmits(["remove"]);
const removeFavorite = (id) => emit("remove", id);
const langStore = useLangStore();
const favoriteDishes = computed(() => props.dishes);
const favoritesLoading = computed(() => props.loading);
</script>

<style scoped>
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
