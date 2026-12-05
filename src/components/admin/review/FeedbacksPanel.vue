<template>
  <div>
    <!-- Filter Bar -->
    <div class="card border-0 rounded-4 shadow-2xs p-3 bg-white mb-3">
      <div class="row g-2 align-items-center">
        <div class="col-md-3">
          <BaseSelect
            v-model="feedbackFilter.status"
            size="sm"
            class="w-100"
            aria-label="Lọc theo trạng thái góp ý"
            :options="[
              { value: '', label: '-- Tất cả trạng thái --' },
              { value: 'PENDING', label: 'Mới nhận (Chờ xem)' },
              { value: 'REVIEWED', label: 'Đã tiếp nhận' },
              { value: 'RESOLVED', label: 'Đã xử lý xong' },
            ]"
            @change="loadFeedbacks(1)"
          />
        </div>

        <div class="col-md-3">
          <BaseSelect
            v-model="feedbackFilter.category"
            size="sm"
            class="w-100"
            aria-label="Lọc theo chủ đề góp ý"
            :options="[
              { value: '', label: '-- Tất cả chủ đề --' },
              { value: 'SERVICE', label: 'Phục vụ & Nhân viên' },
              { value: 'FOOD', label: 'Chất lượng món ăn' },
              { value: 'ATMOSPHERE', label: 'Không gian & Vệ sinh' },
              { value: 'PRICING', label: 'Giá cả & Khuyến mãi' },
              { value: 'OTHER', label: 'Góp ý khác' },
            ]"
            @change="loadFeedbacks(1)"
          />
        </div>

        <div class="col-md-6 text-md-end">
          <span class="text-muted small">
            Hiển thị <strong>{{ reviewStore.allFeedbacks.length }}</strong> /
            <strong>{{ reviewStore.feedbackMeta.total }}</strong> góp ý
          </span>
        </div>
      </div>
    </div>

    <!-- Feedbacks Table -->
    <div class="card border-0 rounded-4 shadow-2xs bg-white overflow-hidden mb-3">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0" style="font-size: 0.82rem">
          <thead class="bg-light text-secondary">
            <tr>
              <th style="width: 190px">Khách Hàng & Liên Hệ</th>
              <th style="width: 140px">Chủ Đề</th>
              <th style="width: 100px" class="text-center">Đánh Giá</th>
              <th>Nội Dung Góp Ý & Ghi Chú Xử Lý</th>
              <th style="width: 130px" class="text-center">Trạng Thái</th>
              <th style="width: 130px" class="text-center">Hành Động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="fb in reviewStore.allFeedbacks" :key="fb.id">
              <td>
                <strong class="text-dark d-block">{{ fb.name }}</strong>
                <a :href="'tel:' + fb.phone" class="text-danger text-decoration-none fw-semibold fs-9 d-block">
                  <i class="fa-solid fa-phone me-1"></i>{{ fb.phone }}
                </a>
                <small class="text-muted fs-9 d-block">{{ fb.email || "Không có email" }}</small>
                <small class="text-muted fs-9 d-block mt-0.5">{{ new Date(fb.createdAt).toLocaleDateString("vi-VN") }}</small>
              </td>

              <td>
                <span :class="['badge rounded-pill px-2.5 py-1 fs-9 fw-bold', categoryBadgeClass(fb.category)]">
                  {{ categoryLabel(fb.category) }}
                </span>
              </td>

              <td class="text-center">
                <span class="badge bg-warning bg-opacity-20 text-dark rounded-pill px-2 py-1 fw-bold">
                  {{ fb.rating }} <i class="fa-solid fa-star text-warning fs-9"></i>
                </span>
              </td>

              <td>
                <p class="text-dark mb-1 leading-relaxed">{{ fb.content }}</p>
                <!-- Admin Note (if any) -->
                <div v-if="fb.adminNote" class="p-2 rounded-3 bg-light border-start border-3 border-info small">
                  <div class="text-info fw-bold fs-9 mb-0.5"><i class="fa-solid fa-clipboard-check me-1"></i>Ghi chú nội bộ:</div>
                  <span class="text-secondary">{{ fb.adminNote }}</span>
                </div>
              </td>

              <td class="text-center">
                <span :class="['badge rounded-pill px-2.5 py-1 fs-9 fw-bold', feedbackStatusClass(fb.status)]">
                  {{ feedbackStatusLabel(fb.status) }}
                </span>
              </td>

              <td class="text-center">
                <div class="btn-group btn-group-sm">
                  <button
                    @click="openProcessModal(fb)"
                    class="btn btn-outline-danger btn-sm rounded-pill px-2.5 py-1 me-1"
                    title="Xử lý góp ý"
                  >
                    <i class="fa-solid fa-pen-to-square me-1"></i>Xử Lý
                  </button>
                  <button
                    @click="confirmDeleteFeedback(fb)"
                    class="btn btn-light btn-sm rounded-circle text-danger"
                    title="Xóa góp ý"
                  >
                    <i class="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="reviewStore.allFeedbacks.length === 0">
              <td colspan="6" class="text-center py-5 text-muted">
                <i class="fa-regular fa-envelope-open fs-1 opacity-40 mb-2 d-block"></i>
                Hộp thư góp ý hiện đang trống.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="reviewStore.feedbackMeta.totalPages > 1"
        class="d-flex justify-content-between align-items-center p-3 border-top"
      >
        <small class="text-muted">Trang {{ reviewStore.feedbackMeta.page }} / {{ reviewStore.feedbackMeta.totalPages }}</small>
        <div class="d-flex gap-1">
          <button
            @click="loadFeedbacks(reviewStore.feedbackMeta.page - 1)"
            :disabled="reviewStore.feedbackMeta.page <= 1"
            class="btn btn-sm btn-light rounded-pill px-3"
          >
            Trước
          </button>
          <button
            @click="loadFeedbacks(reviewStore.feedbackMeta.page + 1)"
            :disabled="reviewStore.feedbackMeta.page >= reviewStore.feedbackMeta.totalPages"
            class="btn btn-sm btn-light rounded-pill px-3"
          >
            Sau
          </button>
        </div>
      </div>
    </div>

    <div v-if="selectedFeedback" class="modal d-block bg-dark bg-opacity-50" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered" style="max-width: 500px">
        <div class="modal-content rounded-5 p-3 p-md-4 shadow-lg border-0">
          <div class="modal-header border-0 pb-1">
            <div>
              <h5 class="modal-title fw-bold brand-font text-danger mb-0">
                <i class="fa-solid fa-clipboard-check text-warning me-2"></i>Tiếp Nhận & Xử Lý Góp Ý
              </h5>
              <small class="text-muted fs-8"
                >Khách: <strong>{{ selectedFeedback.name }}</strong> ({{ selectedFeedback.phone }})</small
              >
            </div>
            <button @click="selectedFeedback = null" type="button" class="btn-close" :disabled="modalLoading"></button>
          </div>

          <div class="modal-body py-3">
            <!-- Feedback Content Box -->
            <div class="p-3 bg-light rounded-4 border mb-3">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span :class="['badge rounded-pill px-2 py-0.5 fs-9 fw-bold', categoryBadgeClass(selectedFeedback.category)]">
                  {{ categoryLabel(selectedFeedback.category) }}
                </span>
                <span class="badge bg-warning text-dark rounded-pill fs-9 fw-bold">{{ selectedFeedback.rating }} ★</span>
              </div>
              <p class="small text-secondary mb-0 leading-relaxed">"{{ selectedFeedback.content }}"</p>
            </div>

            <!-- Select Status -->
            <div class="mb-3">
              <label class="form-label fw-bold fs-7 text-dark mb-1">Trạng thái xử lý *</label>
              <select v-model="processStatus" class="form-select rounded-3 fs-7">
                <option value="PENDING">Mới nhận (PENDING)</option>
                <option value="REVIEWED">Đã tiếp nhận (REVIEWED)</option>
                <option value="RESOLVED">Đã xử lý & gọi lại khách (RESOLVED)</option>
              </select>
            </div>

            <!-- Admin Note Input -->
            <div class="mb-3">
              <label class="form-label fw-bold fs-7 text-dark mb-1">Ghi chú nội bộ</label>
              <textarea
                v-model="processNote"
                rows="3"
                class="form-control rounded-3 fs-7"
                placeholder="Ví dụ: Đã gọi điện cảm ơn khách và tặng voucher 10% cho lần ghé thăm tiếp theo..."
              ></textarea>
            </div>
          </div>

          <div class="modal-footer border-0 pt-1">
            <button @click="selectedFeedback = null" class="btn btn-light rounded-pill px-4" :disabled="modalLoading">
              Đóng
            </button>
            <button
              @click="submitProcessFeedback"
              class="btn btn-danger rounded-pill px-4 fw-bold shadow-sm"
              :disabled="modalLoading"
            >
              <span v-if="modalLoading" class="spinner-border spinner-border-sm me-1.5" role="status"></span>
              <i v-else class="fa-solid fa-check me-1.5"></i>
              Lưu Cập Nhật
            </button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="!!deleting"
      title="Xác nhận xóa góp ý"
      :message="`Bạn có chắc chắn muốn xóa thư góp ý từ khách hàng '${deleting?.name}' (${deleting?.phone})?`"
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
// Tab "Hộp thư góp ý dịch vụ": lọc, phân trang, xử lý (trạng thái + ghi chú nội bộ), xóa.
// Phát `changed` khi số liệu thống kê có thể đổi để trang cha tải lại KPI.
import { reactive, ref, onMounted } from "vue";
import { useReviewStore } from "@/stores/reviewStore";
import { toast } from "@/composables/useToast";
import ConfirmModal from "@/components/common/ConfirmModal.vue";

const emit = defineEmits(["changed"]);
const reviewStore = useReviewStore();

const feedbackFilter = reactive({ status: "", category: "" });
const selectedFeedback = ref(null);
const processStatus = ref("REVIEWED");
const processNote = ref("");
const modalLoading = ref(false);
const deleting = ref(null); // góp ý đang chờ xác nhận xóa

const loadFeedbacks = async (page = 1) => {
  const params = { page, limit: 10 };
  if (feedbackFilter.status) params.status = feedbackFilter.status;
  if (feedbackFilter.category) params.category = feedbackFilter.category;
  await reviewStore.fetchAllFeedbacks(params);
};

const openProcessModal = (fb) => {
  selectedFeedback.value = fb;
  processStatus.value = fb.status || "REVIEWED";
  processNote.value = fb.adminNote || "";
};

const submitProcessFeedback = async () => {
  if (!selectedFeedback.value) return;
  modalLoading.value = true;
  try {
    await reviewStore.updateFeedbackStatus(selectedFeedback.value.id, {
      status: processStatus.value,
      adminNote: processNote.value.trim(),
    });
    toast.success("Cập nhật trạng thái góp ý thành công!");
    selectedFeedback.value = null;
    emit("changed");
    await loadFeedbacks(reviewStore.feedbackMeta.page);
  } catch (err) {
    toast.error(err.message);
  } finally {
    modalLoading.value = false;
  }
};

const confirmDeleteFeedback = (fb) => {
  deleting.value = fb;
};

const executeDelete = async () => {
  if (!deleting.value) return;
  modalLoading.value = true;
  try {
    await reviewStore.deleteFeedback(deleting.value.id);
    toast.success("Đã xóa thư góp ý");
    emit("changed");
    await loadFeedbacks(reviewStore.feedbackMeta.page);
  } catch (err) {
    toast.error(err.message);
  } finally {
    modalLoading.value = false;
    deleting.value = null;
  }
};

const CATEGORY = {
  SERVICE: ["Thái độ phục vụ", "bg-primary bg-opacity-15 text-primary"],
  FOOD: ["Chất lượng món ăn", "bg-danger bg-opacity-15 text-danger"],
  ATMOSPHERE: ["Không gian / Vệ sinh", "bg-success bg-opacity-15 text-success"],
  PRICING: ["Giá cả / Ưu đãi", "bg-warning bg-opacity-20 text-dark"],
  OTHER: ["Góp ý khác", "bg-secondary bg-opacity-15 text-secondary"],
};
const STATUS = {
  PENDING: ["Mới nhận", "bg-warning bg-opacity-20 text-dark"],
  REVIEWED: ["Đã tiếp nhận", "bg-info bg-opacity-15 text-info"],
  RESOLVED: ["Đã xử lý", "bg-success bg-opacity-15 text-success"],
};
const OTHER_CLASS = "bg-secondary bg-opacity-15 text-secondary";
const categoryLabel = (cat) => CATEGORY[cat]?.[0] || cat || "Góp ý";
const categoryBadgeClass = (cat) => CATEGORY[cat]?.[1] || OTHER_CLASS;
const feedbackStatusLabel = (s) => STATUS[s]?.[0] || s;
const feedbackStatusClass = (s) => STATUS[s]?.[1] || OTHER_CLASS;

defineExpose({ load: loadFeedbacks });
onMounted(() => loadFeedbacks(1));
</script>

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
.leading-relaxed {
  line-height: 1.5;
}
</style>
