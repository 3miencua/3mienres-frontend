<template>
  <div class="review-manager-view">
    <header class="adm-h">
      <div>
        <h1>Đánh giá & góp ý</h1>
        <p>Khách nghĩ gì về món ăn và dịch vụ. Trả lời đánh giá, xử lý góp ý trong ngày.</p>
      </div>
      <div class="acts">
        <button type="button" class="btn ghost sm" @click="refreshData">
          <i class="fa-solid fa-rotate" :class="{ 'fa-spin': reviewStore.loading }"></i> Làm mới
        </button>
      </div>
    </header>

    <div class="kpis">
      <div class="kpi">
        <small><i class="fa-solid fa-star"></i> Điểm trung bình</small>
        <b class="num">{{ stats.avgRating || "5.0" }} ★</b>
        <span class="d">trên {{ stats.totalReviews || 0 }} lượt đánh giá</span>
      </div>
      <div class="kpi">
        <small><i class="fa-solid fa-utensils"></i> Lượt đánh giá món</small>
        <b class="num">{{ stats.totalReviews || 0 }}</b>
        <span class="d">{{ stats.visibleCount || 0 }} đang hiện · {{ stats.hiddenCount || 0 }} đã ẩn</span>
      </div>
      <div :class="['kpi', { al: feedbackStats.pending > 0 }]">
        <small><i class="fa-solid fa-envelope-open-text"></i> Góp ý chờ xử lý</small>
        <b class="num">{{ feedbackStats.pending || 0 }}</b>
        <span class="d">khách gửi về dịch vụ</span>
      </div>
      <div class="kpi">
        <small><i class="fa-solid fa-circle-check"></i> Góp ý đã xử lý</small>
        <b class="num">{{ feedbackStats.resolved || 0 }}</b>
        <span class="d u">đã phản hồi khách</span>
      </div>
    </div>

    <div class="fchips" role="tablist" aria-label="Loại phản hồi">
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'reviews'"
        :aria-pressed="activeTab === 'reviews'"
        @click="activeTab = 'reviews'"
      >
        <i class="fa-solid fa-utensils"></i> Đánh giá món <span>{{ stats.totalReviews || 0 }}</span>
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'feedbacks'"
        :aria-pressed="activeTab === 'feedbacks'"
        @click="activeTab = 'feedbacks'"
      >
        <i class="fa-solid fa-comments"></i> Góp ý dịch vụ
        <span v-if="feedbackStats.pending > 0">{{ feedbackStats.pending }} mới</span>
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
