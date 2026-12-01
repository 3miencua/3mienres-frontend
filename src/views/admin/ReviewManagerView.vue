<template>
  <div class="review-manager-view">
    <!-- ═══ 1. HEADER ═══ -->
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
      <div>
        <h4 class="fw-bold brand-font text-dark mb-1">
          <i class="fa-solid fa-star-half-stroke text-danger me-2"></i>Quản Lý Đánh Giá & Hộp Thư Góp Ý
        </h4>
        <p class="text-secondary small mb-0">
          Theo dõi cảm nhận thực khách về món ăn, phản hồi trực tiếp và xử lý các ý kiến đóng góp nâng cao dịch vụ.
        </p>
      </div>

      <div class="d-flex align-items-center gap-2">
        <button @click="refreshData" class="btn btn-outline-secondary btn-sm rounded-pill px-3 fw-semibold">
          <i class="fa-solid fa-rotate me-1" :class="{ 'fa-spin': reviewStore.loading }"></i> Làm mới
        </button>
      </div>
    </div>

    <!-- ═══ 2. KPI SUMMARY CARDS ═══ -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="card border-0 rounded-4 shadow-2xs p-3 bg-white h-100 border-start border-4 border-warning">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <span class="text-muted fs-8 d-block mb-1">Điểm Đánh Giá Món</span>
              <h3 class="fw-bold text-dark mb-0">{{ stats.avgRating || "5.0" }} <span class="fs-6 text-warning">★</span></h3>
            </div>
            <div class="p-2.5 rounded-circle bg-warning bg-opacity-15 text-warning">
              <i class="fa-solid fa-star fs-5"></i>
            </div>
          </div>
          <small class="text-muted fs-9 mt-2 d-block">Trên {{ stats.totalReviews || 0 }} lượt đánh giá</small>
        </div>
      </div>

      <div class="col-6 col-lg-3">
        <div class="card border-0 rounded-4 shadow-2xs p-3 bg-white h-100 border-start border-4 border-danger">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <span class="text-muted fs-8 d-block mb-1">Tổng Lượt Đánh Giá</span>
              <h3 class="fw-bold text-danger mb-0">{{ stats.totalReviews || 0 }}</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-danger bg-opacity-15 text-danger">
              <i class="fa-solid fa-utensils fs-5"></i>
            </div>
          </div>
          <small class="text-muted fs-9 mt-2 d-block"
            >{{ stats.visibleCount || 0 }} hiển thị · {{ stats.hiddenCount || 0 }} đã ẩn</small
          >
        </div>
      </div>

      <div class="col-6 col-lg-3">
        <div class="card border-0 rounded-4 shadow-2xs p-3 bg-white h-100 border-start border-4 border-info">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <span class="text-muted fs-8 d-block mb-1">Góp Ý Mới Cần Xử Lý</span>
              <h3 class="fw-bold text-info mb-0">{{ feedbackStats.pending || 0 }}</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-info bg-opacity-15 text-info">
              <i class="fa-solid fa-envelope-open-text fs-5"></i>
            </div>
          </div>
          <small class="text-muted fs-9 mt-2 d-block">Khách gửi phản hồi dịch vụ</small>
        </div>
      </div>

      <div class="col-6 col-lg-3">
        <div class="card border-0 rounded-4 shadow-2xs p-3 bg-white h-100 border-start border-4 border-success">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <span class="text-muted fs-8 d-block mb-1">Góp Ý Đã Giải Quyết</span>
              <h3 class="fw-bold text-success mb-0">{{ feedbackStats.resolved || 0 }}</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-success bg-opacity-15 text-success">
              <i class="fa-solid fa-circle-check fs-5"></i>
            </div>
          </div>
          <small class="text-muted fs-9 mt-2 d-block">Đã tiếp nhận & hoàn tất</small>
        </div>
      </div>
    </div>

    <!-- ═══ 3. TAB SWITCHER ═══ -->
    <div class="d-flex gap-2 border-bottom pb-3 mb-4">
      <button
        @click="activeTab = 'reviews'"
        :class="['btn rounded-pill px-4 fw-bold fs-7', activeTab === 'reviews' ? 'btn-danger shadow-sm' : 'btn-light']"
      >
        <i class="fa-solid fa-utensils me-1.5"></i>Đánh Giá Món Ăn
        <span class="badge bg-white text-danger ms-1.5 rounded-pill">{{ stats.totalReviews || 0 }}</span>
      </button>

      <button
        @click="activeTab = 'feedbacks'"
        :class="['btn rounded-pill px-4 fw-bold fs-7', activeTab === 'feedbacks' ? 'btn-danger shadow-sm' : 'btn-light']"
      >
        <i class="fa-solid fa-comments me-1.5"></i>Hộp Thư Góp Ý Dịch Vụ
        <span v-if="feedbackStats.pending > 0" class="badge bg-warning text-dark ms-1.5 rounded-pill">
          {{ feedbackStats.pending }} mới
        </span>
      </button>
    </div>

    <ReviewsPanel v-show="activeTab === 'reviews'" ref="reviewsRef" @changed="loadStats" />
    <FeedbacksPanel v-show="activeTab === 'feedbacks'" ref="feedbacksRef" @changed="loadStats" />
  </div>
</template>

<script setup>
// Trang quản lý đánh giá món + hộp thư góp ý: KPI ở trên, mỗi tab là một component tự quản dữ liệu.
import { ref, onMounted } from "vue";
import { useReviewStore } from "@/stores/reviewStore";
import { toast } from "@/composables/useToast";
import ReviewsPanel from "@/components/admin/review/ReviewsPanel.vue";
import FeedbacksPanel from "@/components/admin/review/FeedbacksPanel.vue";

const reviewStore = useReviewStore();

const activeTab = ref("reviews");
const stats = ref({ avgRating: 5.0, totalReviews: 0, visibleCount: 0, hiddenCount: 0 });
const feedbackStats = ref({ total: 0, pending: 0, reviewed: 0, resolved: 0 });
const reviewsRef = ref(null);
const feedbacksRef = ref(null);

const loadStats = async () => {
  const [s1, s2] = await Promise.all([reviewStore.fetchReviewStats(), reviewStore.fetchFeedbackStats()]);
  if (s1) stats.value = s1;
  if (s2) feedbackStats.value = s2;
};

const refreshData = async () => {
  await Promise.all([loadStats(), reviewsRef.value?.load(1), feedbacksRef.value?.load(1)]);
  toast.success("Đã làm mới dữ liệu đánh giá & góp ý!");
};

onMounted(loadStats);
</script>

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
</style>
