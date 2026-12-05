<template>
  <div>
    <!-- Filter Bar -->
    <div class="card border-0 rounded-4 shadow-2xs p-3 bg-white mb-3">
      <div class="row g-2 align-items-center">
        <div class="col-md-3">
          <BaseSelect
            v-model="reviewFilter.rating"
            size="sm"
            class="w-100"
            aria-label="Lọc theo số sao"
            :options="[
              { value: '', label: '-- Tất cả số sao --' },
              { value: '5', label: '5 Sao (Xuất sắc)' },
              { value: '4', label: '4 Sao (Tốt)' },
              { value: '3', label: '3 Sao (Bình thường)' },
              { value: '2', label: '2 Sao (Chưa hài lòng)' },
              { value: '1', label: '1 Sao (Kém)' },
            ]"
            @change="loadReviews(1)"
          />
        </div>

        <div class="col-md-3">
          <BaseSelect
            v-model="reviewFilter.status"
            size="sm"
            class="w-100"
            aria-label="Lọc theo trạng thái"
            :options="[
              { value: '', label: '-- Tất cả trạng thái --' },
              { value: 'VISIBLE', label: 'Đang hiển thị' },
              { value: 'HIDDEN', label: 'Đã ẩn (Spam)' },
            ]"
            @change="loadReviews(1)"
          />
        </div>

        <div class="col-md-6 text-md-end">
          <span class="text-muted small">
            Hiển thị <strong>{{ reviewStore.allReviews.length }}</strong> /
            <strong>{{ reviewStore.reviewMeta.total }}</strong> đánh giá
          </span>
        </div>
      </div>
    </div>

    <!-- Reviews Table -->
    <div class="card border-0 rounded-4 shadow-2xs bg-white overflow-hidden mb-3">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0" style="font-size: 0.82rem">
          <thead class="bg-light text-secondary">
            <tr>
              <th style="width: 180px">Khách Hàng</th>
              <th style="width: 200px">Món Ăn</th>
              <th style="width: 110px" class="text-center">Số Sao</th>
              <th>Nội Dung Đánh Giá & Phản Hồi</th>
              <th style="width: 110px" class="text-center">Trạng Thái</th>
              <th style="width: 140px" class="text-center">Hành Động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in reviewStore.allReviews" :key="r.id">
              <td>
                <strong class="text-dark d-block">{{ r.user?.name || "Khách Vãng Lai" }}</strong>
                <small class="text-muted fs-9">{{ r.user?.phone || r.user?.email || "N/A" }}</small>
                <small class="text-muted fs-9 d-block mt-0.5">
                  {{ new Date(r.createdAt).toLocaleDateString("vi-VN") }}
                </small>
              </td>

              <td>
                <div class="d-flex align-items-center gap-2.5">
                  <router-link
                    :to="`/mon-an/${r.dish?.slug || r.dish?.id}`"
                    target="_blank"
                    class="flex-shrink-0 text-decoration-none"
                    title="Mở xem món ăn này trên website"
                  >
                    <img
                      :src="getImageUrl(r.dish?.image)"
                      :alt="r.dish?.name"
                      class="rounded-3 object-fit-cover shadow-2xs hover-scale"
                      style="width: 42px; height: 42px"
                      onerror="this.src = '/placeholders/dish.svg'"
                    />
                  </router-link>
                  <div class="min-w-0">
                    <router-link
                      :to="`/mon-an/${r.dish?.slug || r.dish?.id}`"
                      target="_blank"
                      class="text-decoration-none text-dark fw-bold text-truncate d-block dish-link"
                      title="Bấm để nhảy đến trang chi tiết món ăn"
                    >
                      {{ r.dish?.name || "Món ăn" }}
                      <i class="fa-solid fa-arrow-up-right-from-square text-danger fs-10 ms-1 opacity-75"></i>
                    </router-link>
                    <div class="d-flex align-items-center gap-1.5 mt-0.5">
                      <span class="text-danger fs-9 fw-semibold">{{ r.dish?.price?.toLocaleString("vi-VN") }}đ</span>
                      <router-link
                        :to="`/mon-an/${r.dish?.slug || r.dish?.id}`"
                        target="_blank"
                        class="badge bg-danger bg-opacity-10 text-danger text-decoration-none rounded-pill px-2 py-0.5 fs-10 fw-bold hover-bg-danger"
                        title="Nhảy đến trang chi tiết món ăn này trên Web"
                      >
                        <i class="fa-solid fa-arrow-up-right-from-square me-1"></i>Xem món
                      </router-link>
                    </div>
                  </div>
                </div>
              </td>

              <td class="text-center">
                <span class="badge bg-warning bg-opacity-20 text-dark rounded-pill px-2.5 py-1 fw-bold">
                  {{ r.rating }} <i class="fa-solid fa-star text-warning fs-9"></i>
                </span>
              </td>

              <td>
                <p class="text-dark mb-1 leading-relaxed">"{{ r.comment }}"</p>
                <!-- Admin Reply Box (if any) -->
                <div v-if="r.reply?.comment" class="p-2 rounded-3 bg-light border-start border-3 border-danger small">
                  <div class="d-flex align-items-center gap-1.5 mb-0.5 text-danger fw-bold fs-9">
                    <i class="fa-solid fa-reply"></i>
                    <span>Phản hồi từ Nhà Hàng:</span>
                    <span class="text-muted fw-normal" v-if="r.reply.repliedAt">
                      ({{ new Date(r.reply.repliedAt).toLocaleDateString("vi-VN") }})
                    </span>
                  </div>
                  <span class="text-secondary fst-italic">{{ r.reply.comment }}</span>
                </div>
              </td>

              <td class="text-center">
                <span
                  :class="[
                    'badge rounded-pill px-2.5 py-1 fs-9 fw-bold',
                    r.status === 'VISIBLE'
                      ? 'bg-success bg-opacity-15 text-success'
                      : 'bg-secondary bg-opacity-15 text-secondary',
                  ]"
                >
                  {{ r.status === "VISIBLE" ? "Hiển thị" : "Đã ẩn" }}
                </span>
              </td>

              <td class="text-center">
                <div class="btn-group btn-group-sm align-items-center">
                  <router-link
                    :to="`/mon-an/${r.dish?.slug || r.dish?.id}`"
                    target="_blank"
                    class="btn btn-outline-primary btn-sm rounded-circle me-1 d-inline-flex align-items-center justify-content-center"
                    style="width: 28px; height: 28px"
                    title="Nhảy đến trang chi tiết món ăn này trên website"
                  >
                    <i class="fa-solid fa-arrow-up-right-from-square fs-9"></i>
                  </router-link>
                  <button
                    @click="openReplyModal(r)"
                    class="btn btn-outline-danger btn-sm rounded-pill px-2 py-1 me-1"
                    title="Phản hồi đánh giá"
                  >
                    <i class="fa-solid fa-reply me-1"></i>{{ r.reply?.comment ? "Sửa PH" : "Phản Hồi" }}
                  </button>
                  <button
                    @click="handleToggleStatus(r)"
                    class="btn btn-light btn-sm rounded-circle me-1"
                    :title="r.status === 'VISIBLE' ? 'Ẩn đánh giá' : 'Hiện đánh giá'"
                  >
                    <i
                      :class="r.status === 'VISIBLE' ? 'fa-solid fa-eye-slash text-secondary' : 'fa-solid fa-eye text-success'"
                    ></i>
                  </button>
                  <button
                    @click="confirmDeleteReview(r)"
                    class="btn btn-light btn-sm rounded-circle text-danger"
                    title="Xóa đánh giá"
                  >
                    <i class="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="reviewStore.allReviews.length === 0">
              <td colspan="6" class="text-center py-5 text-muted">
                <i class="fa-regular fa-comment-dots fs-1 opacity-40 mb-2 d-block"></i>
                Chưa có đánh giá món ăn nào phù hợp với bộ lọc.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="reviewStore.reviewMeta.totalPages > 1" class="d-flex justify-content-between align-items-center p-3 border-top">
        <small class="text-muted">Trang {{ reviewStore.reviewMeta.page }} / {{ reviewStore.reviewMeta.totalPages }}</small>
        <div class="d-flex gap-1">
          <button
            @click="loadReviews(reviewStore.reviewMeta.page - 1)"
            :disabled="reviewStore.reviewMeta.page <= 1"
            class="btn btn-sm btn-light rounded-pill px-3"
          >
            Trước
          </button>
          <button
            @click="loadReviews(reviewStore.reviewMeta.page + 1)"
            :disabled="reviewStore.reviewMeta.page >= reviewStore.reviewMeta.totalPages"
            class="btn btn-sm btn-light rounded-pill px-3"
          >
            Sau
          </button>
        </div>
      </div>
    </div>

    <div v-if="selectedReview" class="modal d-block bg-dark bg-opacity-50" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered" style="max-width: 480px">
        <div class="modal-content rounded-5 p-3 p-md-4 shadow-lg border-0">
          <div class="modal-header border-0 pb-1">
            <div>
              <h5 class="modal-title fw-bold brand-font text-danger mb-0">
                <i class="fa-solid fa-reply text-warning me-2"></i>Phản Hồi Đánh Giá Của Khách
              </h5>
              <small class="text-muted fs-8"
                >Món: <strong>{{ selectedReview.dish?.name }}</strong> · Khách: {{ selectedReview.user?.name || "Khách" }}</small
              >
            </div>
            <button @click="selectedReview = null" type="button" class="btn-close" :disabled="modalLoading"></button>
          </div>

          <div class="modal-body py-3">
            <!-- Review Content Box -->
            <div class="p-3 bg-light rounded-4 border mb-3">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="badge bg-warning text-dark rounded-pill fs-9 fw-bold">{{ selectedReview.rating }} ★</span>
                <small class="text-muted fs-9">{{ new Date(selectedReview.createdAt).toLocaleDateString("vi-VN") }}</small>
              </div>
              <p class="small text-secondary mb-0 leading-relaxed">"{{ selectedReview.comment }}"</p>
            </div>

            <!-- Reply Input -->
            <div class="mb-3">
              <label class="form-label fw-bold fs-7 text-dark mb-1">Nội dung phản hồi chính thức từ Nhà Hàng *</label>
              <textarea
                v-model="replyText"
                rows="4"
                class="form-control rounded-3 fs-7"
                placeholder="Ví dụ: Cảm ơn quý khách đã yêu thích món ăn! Nhà hàng 3 Miền Cua rất hân hạnh được phục vụ quý khách lần tới ạ..."
                required
              ></textarea>
            </div>
          </div>

          <div class="modal-footer border-0 pt-1">
            <button @click="selectedReview = null" class="btn btn-light rounded-pill px-4" :disabled="modalLoading">Hủy</button>
            <button
              @click="submitReply"
              class="btn btn-danger rounded-pill px-4 fw-bold shadow-sm"
              :disabled="modalLoading || !replyText.trim()"
            >
              <span v-if="modalLoading" class="spinner-border spinner-border-sm me-1.5" role="status"></span>
              <i v-else class="fa-solid fa-paper-plane me-1.5"></i>
              Gửi Phản Hồi
            </button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="!!deleting"
      title="Xác nhận xóa đánh giá"
      :message="`Bạn có chắc chắn muốn xóa đánh giá của '${deleting?.user?.name || 'Khách'}' cho món '${deleting?.dish?.name}'?`"
      confirm-text="Xóa vĩnh viễn"
      cancel-text="Hủy"
      confirm-variant="danger"
      :loading="modalLoading"
      @cancel="deleting = null"
      @confirm="executeDelete"
    />
  </div>
</template>

<script setup>
import BaseSelect from "@/components/common/BaseSelect.vue";
// Tab "Đánh giá món ăn": lọc, phân trang, phản hồi, ẩn/hiện, xóa.
// Phát `changed` khi số liệu thống kê có thể đổi để trang cha tải lại KPI.
import { reactive, ref, onMounted } from "vue";
import { useReviewStore } from "@/stores/reviewStore";
import { toast } from "@/composables/useToast";
import { getImageUrl } from "@/utils/imageHelper";
import ConfirmModal from "@/components/common/ConfirmModal.vue";

const emit = defineEmits(["changed"]);
const reviewStore = useReviewStore();

const reviewFilter = reactive({ rating: "", status: "" });
const selectedReview = ref(null);
const replyText = ref("");
const modalLoading = ref(false);
const deleting = ref(null); // đánh giá đang chờ xác nhận xóa

const loadReviews = async (page = 1) => {
  const params = { page, limit: 10 };
  if (reviewFilter.rating) params.rating = reviewFilter.rating;
  if (reviewFilter.status) params.status = reviewFilter.status;
  await reviewStore.fetchAllReviews(params);
};

const openReplyModal = (r) => {
  selectedReview.value = r;
  replyText.value = r.reply?.comment || "";
};

const submitReply = async () => {
  if (!selectedReview.value || !replyText.value.trim()) return;
  modalLoading.value = true;
  try {
    await reviewStore.replyReview(selectedReview.value.id, replyText.value.trim());
    toast.success("Gửi phản hồi thành công!");
    selectedReview.value = null;
    await loadReviews(reviewStore.reviewMeta.page);
  } catch (err) {
    toast.error(err.message);
  } finally {
    modalLoading.value = false;
  }
};

const handleToggleStatus = async (r) => {
  try {
    const newStatus = r.status === "VISIBLE" ? "HIDDEN" : "VISIBLE";
    await reviewStore.toggleReviewStatus(r.id, newStatus);
    toast.success(`Đã chuyển trạng thái sang ${newStatus === "VISIBLE" ? "HIỂN THỊ" : "ẨN"}`);
    emit("changed");
    await loadReviews(reviewStore.reviewMeta.page);
  } catch (err) {
    toast.error(err.message);
  }
};

const confirmDeleteReview = (r) => {
  deleting.value = r;
};

const executeDelete = async () => {
  if (!deleting.value) return;
  modalLoading.value = true;
  try {
    await reviewStore.deleteReview(deleting.value.id);
    toast.success("Đã xóa đánh giá món ăn");
    emit("changed");
    await loadReviews(reviewStore.reviewMeta.page);
  } catch (err) {
    toast.error(err.message);
  } finally {
    modalLoading.value = false;
    deleting.value = null;
  }
};

defineExpose({ load: loadReviews });
onMounted(() => loadReviews(1));
</script>

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
.leading-relaxed {
  line-height: 1.5;
}
.fs-10 {
  font-size: 0.65rem;
}
.dish-link {
  transition: color 0.15s ease;
}
.dish-link:hover {
  color: #dc3545 !important;
}
.hover-scale {
  transition: transform 0.18s ease;
}
.hover-scale:hover {
  transform: scale(1.08);
}
.hover-bg-danger:hover {
  background-color: #dc3545 !important;
  color: #ffffff !important;
}
</style>
