import { defineStore } from "pinia";
import api from "../services/api";

export const useReservationStore = defineStore("reservation", {
  state: () => ({
    myReservations: [],
    allReservations: [],
    reservationMeta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    trackedReservation: null,
    depositInfo: null,
    loading: false,
    error: null,
  }),
  actions: {
    async createReservation(payload) {
      this.loading = true;
      this.error = null;
      try {
        const res = await api.post("/reservations", payload);
        this.depositInfo = res.data.deposit;
        return res.data;
      } catch (err) {
        this.error = err.response?.data?.message || "Đặt bàn thất bại!";
        throw new Error(this.error);
      } finally {
        this.loading = false;
      }
    },
    async trackReservation(code, phone) {
      this.loading = true;
      this.error = null;
      try {
        const res = await api.get(`/reservations/track/${code}`, {
          params: { phone },
        });
        this.trackedReservation = res.data.data.reservation;
        this.depositInfo = res.data.deposit;
        return res.data;
      } catch (err) {
        this.error = err.response?.data?.message || "Không tìm thấy đơn đặt bàn!";
        throw new Error(this.error);
      } finally {
        this.loading = false;
      }
    },
    async fetchMyReservations() {
      this.loading = true;
      try {
        const res = await api.get("/reservations/my-history");
        this.myReservations = res.data.data.reservations;
      } catch (err) {
        console.error("Lỗi lấy lịch sử đặt bàn:", err);
      } finally {
        this.loading = false;
      }
    },
    async fetchAllReservations(params = {}) {
      try {
        const res = await api.get("/reservations", { params });
        this.allReservations = res.data.data.reservations;
        this.reservationMeta = {
          page: res.data.page || 1,
          limit: res.data.limit || 10,
          total: res.data.total || 0,
          totalPages: res.data.totalPages || 0,
        };
        return res.data;
      } catch (err) {
        console.error("Lỗi lấy danh sách đặt bàn:", err);
        return { data: { reservations: [] } };
      }
    },
    async confirmDeposit(reservationId, paymentMethod = "CASH") {
      try {
        const res = await api.patch(`/reservations/${reservationId}/confirm-deposit`, { paymentMethod });
        await this.fetchAllReservations();
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Xác nhận cọc thất bại!");
      }
    },
    async demoConfirmDeposit(reservationId) {
      try {
        const res = await api.post(`/reservations/${reservationId}/demo-confirm-deposit`);
        await this.fetchMyReservations();
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Giả lập nộp cọc thất bại!");
      }
    },
    async cancelReservation(reservationId, reason) {
      try {
        const res = await api.patch(`/reservations/${reservationId}/cancel`, { reason });
        this.trackedReservation = res.data.data.reservation;
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Hủy đơn thất bại!");
      }
    },
    async rescheduleReservation(reservationId, startAt) {
      try {
        const res = await api.patch(`/reservations/${reservationId}/reschedule`, { startAt });
        this.trackedReservation = res.data.data.reservation;
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Dời lịch thất bại!");
      }
    },
    // Tạo (hoặc lấy lại) link thanh toán cọc online. `target` là { reservationId } khi đã đăng nhập,
    // hoặc { code, phone } cho khách vãng lai. Cùng idempotencyKey thì server trả lại đúng giao dịch cũ.
    // choice: { method: "VNPAY_QR" | "VNPAY_ATM" | "VNPAY_INTCARD" | "VNPAY_SAVED" | "MOMO" | ..., cardId?, saveCard? }
    async createOnlinePayment(choice, target, idempotencyKey) {
      try {
        const res = await api.post(
          "/payments",
          { ...choice, ...target },
          { headers: { "Idempotency-Key": idempotencyKey } },
        );
        return res.data.payment;
      } catch (err) {
        const e = new Error(err.response?.data?.message || "Chưa tạo được link thanh toán, bạn thử lại nhé");
        e.status = err.response?.status;
        throw e;
      }
    },
    async getPayment(paymentId) {
      const res = await api.get(`/payments/${paymentId}`);
      return res.data.payment;
    },
    async markNoShow(reservationId, reason = "") {
      try {
        const res = await api.patch(`/reservations/${reservationId}/no-show`, { reason });
        await this.fetchAllReservations();
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Đánh dấu No-Show thất bại!");
      }
    },
    async approveReschedule(reservationId) {
      try {
        const res = await api.patch(`/reservations/${reservationId}/approve-reschedule`);
        await this.fetchAllReservations();
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Duyệt dời lịch thất bại!");
      }
    },
    async rejectReschedule(reservationId, reason = "") {
      try {
        const res = await api.patch(`/reservations/${reservationId}/reject-reschedule`, { reason });
        await this.fetchAllReservations();
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Từ chối dời lịch thất bại!");
      }
    },
    async checkAvailability(startAt, guestsCount = 2, excludeReservationId = null) {
      try {
        const res = await api.get("/reservations/check-availability", {
          params: { startAt, guestsCount, excludeReservationId },
        });
        return res.data.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Lỗi kiểm tra bàn trống!");
      }
    },
    async adminRescheduleReservation(reservationId, { startAt, tableIds, reason }) {
      try {
        const res = await api.patch(`/reservations/${reservationId}/admin-reschedule`, {
          startAt,
          tableIds,
          reason,
        });
        await this.fetchAllReservations();
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Dời lịch đặt bàn thất bại!");
      }
    },
    async adminCreateReservation(payload) {
      try {
        const res = await api.post("/reservations/admin-create", payload);
        await this.fetchAllReservations();
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Tạo đơn đặt bàn thất bại!");
      }
    },
    async adminCancelReservation(reservationId, reason = "") {
      try {
        const res = await api.patch(`/reservations/${reservationId}/admin-cancel`, { reason });
        await this.fetchAllReservations();
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Hủy đơn đặt bàn thất bại!");
      }
    },
    async scanNoShow() {
      try {
        const res = await api.post("/reservations/scan-no-show");
        await this.fetchAllReservations();
        return res.data;
      } catch (err) {
        throw new Error(err.response?.data?.message || "Quét No-Show thất bại!");
      }
    },
  },
});
