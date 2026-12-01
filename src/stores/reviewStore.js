import { defineStore } from "pinia";
import { reviews as reviewsApi, feedbacks as feedbacksApi } from "@/api";

const EMPTY_META = { page: 1, limit: 10, total: 0, totalPages: 0 };

export const useReviewStore = defineStore("review", {
  state: () => ({
    allReviews: [],
    reviewMeta: { ...EMPTY_META },
    reviewStats: null,

    allFeedbacks: [],
    feedbackMeta: { ...EMPTY_META },
    feedbackStats: null,

    loading: false,
  }),

  actions: {
    // ═══ REVIEWS (ĐÁNH GIÁ MÓN ĂN) ═══
    async fetchDishReviews(dishId) {
      try {
        return (await reviewsApi.byDish(dishId)) || [];
      } catch (err) {
        console.error("Lỗi tải đánh giá món ăn:", err);
        return [];
      }
    },
    submitReview({ dishId, rating, comment }) {
      return reviewsApi.create({ dishId, rating, comment });
    },
    async fetchAllReviews(params = {}) {
      this.loading = true;
      try {
        const { items, meta } = await reviewsApi.list(params);
        this.allReviews = items;
        this.reviewMeta = { ...EMPTY_META, ...meta };
      } catch (err) {
        console.error("Lỗi lấy danh sách đánh giá:", err);
      } finally {
        this.loading = false;
      }
      return this.allReviews;
    },
    async fetchReviewStats() {
      try {
        this.reviewStats = await reviewsApi.stats();
      } catch (err) {
        console.error("Lỗi lấy thống kê đánh giá:", err);
      }
      return this.reviewStats;
    },
    replyReview(reviewId, replyComment) {
      return reviewsApi.reply(reviewId, replyComment);
    },
    toggleReviewStatus(reviewId, status) {
      return reviewsApi.setStatus(reviewId, { status });
    },
    deleteReview(reviewId) {
      return reviewsApi.remove(reviewId);
    },

    // ═══ FEEDBACKS (GÓP Ý & PHẢN HỒI DỊCH VỤ) ═══
    submitFeedback(payload) {
      return feedbacksApi.create(payload);
    },
    async fetchAllFeedbacks(params = {}) {
      this.loading = true;
      try {
        const { items, meta } = await feedbacksApi.list(params);
        this.allFeedbacks = items;
        this.feedbackMeta = { ...EMPTY_META, ...meta };
      } catch (err) {
        console.error("Lỗi lấy danh sách phản hồi:", err);
      } finally {
        this.loading = false;
      }
      return this.allFeedbacks;
    },
    async fetchFeedbackStats() {
      try {
        this.feedbackStats = await feedbacksApi.stats();
      } catch (err) {
        console.error("Lỗi lấy thống kê phản hồi:", err);
      }
      return this.feedbackStats;
    },
    updateFeedbackStatus(feedbackId, { status, adminNote }) {
      return feedbacksApi.update(feedbackId, { status, adminNote });
    },
    deleteFeedback(feedbackId) {
      return feedbacksApi.remove(feedbackId);
    },
  },
});
