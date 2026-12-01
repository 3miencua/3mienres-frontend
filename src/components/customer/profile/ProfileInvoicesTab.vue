<template>
  <div class="glass-card p-4 rounded-4 bg-white border shadow-2xs">
    <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
      <div>
        <h5 class="fw-bold brand-font text-dark mb-0">
          <i class="fa-solid fa-file-invoice-dollar text-danger me-2"></i
          >{{ langStore.isEnglish ? "Dining & Invoice History" : "Lịch Sử Hóa Đơn Dùng Bữa" }}
        </h5>
        <small class="text-muted fs-8">{{
          langStore.isEnglish
            ? "Track all completed dining bills and view/print e-receipts."
            : "Theo dõi toàn bộ các bữa ăn đã hoàn tất thanh toán và tải/in hóa đơn điện tử."
        }}</small>
      </div>
      <span class="badge bg-danger bg-opacity-10 text-danger rounded-pill px-3 py-1 fs-8 fw-bold">
        {{ invoices.length }} {{ langStore.isEnglish ? "invoices" : "hóa đơn" }}
      </span>
    </div>

    <div v-if="invoicesLoading" class="text-center py-5">
      <div class="spinner-border text-danger spinner-border-sm me-2" role="status"></div>
      <span class="text-muted small">Đang tải lịch sử hóa đơn...</span>
    </div>

    <div v-else-if="invoices.length === 0" class="text-center py-5 text-muted">
      <i class="fa-solid fa-receipt display-6 text-secondary opacity-40 mb-2 d-block"></i>
      <p class="small mb-3">{{ langStore.isEnglish ? "No paid invoices found yet." : "Bạn chưa có hóa đơn dùng bữa nào." }}</p>
      <router-link to="/dat-ban" class="btn btn-danger btn-sm rounded-pill px-4 fw-bold">
        <i class="fa-solid fa-utensils me-1"></i> {{ langStore.isEnglish ? "Book Table Now" : "Đặt Bàn Trải Nghiệm Ngay" }}
      </router-link>
    </div>

    <div v-else class="d-flex flex-column gap-3">
      <div
        v-for="inv in invoices"
        :key="inv.id"
        class="p-3.5 rounded-4 border bg-white shadow-2xs hover-border-danger transition-all"
      >
        <div class="d-flex justify-content-between align-items-start gap-2 flex-wrap mb-2 pb-2 border-bottom">
          <div>
            <div class="d-flex align-items-center gap-2 mb-1">
              <strong class="brand-font text-danger fs-6">{{ inv.invoiceCode }}</strong>
              <span class="badge bg-success bg-opacity-15 text-success rounded-pill px-2.5 py-0.5 fs-9 fw-bold">
                <i class="fa-solid fa-circle-check me-1"></i>Đã thanh toán
              </span>
            </div>
            <small class="text-muted fs-8 d-block">
              <i class="fa-solid fa-calendar-check me-1 text-secondary"></i>
              {{ inv.paidAt ? new Date(inv.paidAt).toLocaleString("vi-VN") : new Date(inv.createdAt).toLocaleString("vi-VN") }}
              <span v-if="inv.diningSession?.tables?.length">
                · {{ inv.diningSession.tables.map((t) => "Bàn " + (t.tableNumber || t)).join(", ") }}
              </span>
            </small>
          </div>

          <div class="text-end">
            <span class="text-muted fs-9 d-block">Thực trả</span>
            <strong class="text-dark brand-font fs-6">{{ (inv.finalAmount || 0).toLocaleString("vi-VN") }}đ</strong>
          </div>
        </div>

        <!-- Invoice Summary Row -->
        <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap">
          <div class="d-flex align-items-center gap-2 small text-muted">
            <span class="badge bg-light text-secondary border rounded-pill px-2.5 py-1 fs-9">
              {{ paymentMethodLabel(inv.paymentMethod) }}
            </span>
            <span v-if="inv.discountAmount > 0" class="text-success fs-9 fw-semibold">
              <i class="fa-solid fa-tag me-0.5"></i>-{{ inv.discountAmount.toLocaleString("vi-VN") }}đ
            </span>
            <span v-if="inv.depositDeducted > 0" class="text-primary fs-9 fw-semibold">
              <i class="fa-solid fa-money-bill-transfer me-0.5"></i>Đã trừ cọc {{ inv.depositDeducted.toLocaleString("vi-VN") }}đ
            </span>
          </div>

          <div class="d-flex align-items-center gap-2">
            <button @click="viewInvoice(inv)" class="btn btn-outline-danger btn-sm rounded-pill px-3 fs-8 fw-bold">
              <i class="fa-solid fa-receipt me-1"></i> Xem & In Hóa Đơn
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useLangStore } from "@/stores/langStore";

const props = defineProps({
  invoices: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
});
const emit = defineEmits(["view"]);
const viewInvoice = (inv) => emit("view", inv);
const langStore = useLangStore();
const invoicesLoading = computed(() => props.loading);

const paymentMethodLabel = (method) =>
  ({
    CASH: "Tiền mặt",
    BANK_TRANSFER: "Chuyển khoản VietQR",
    CARD: "Quẹt thẻ POS",
    MOMO: "Ví MoMo",
    VNPAY: "VNPay QR",
  })[method] ||
  method ||
  "Tiền mặt";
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
