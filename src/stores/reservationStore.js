import { defineStore } from "pinia";
import { reservations as rsvApi, payments as paymentsApi, errorMessage } from "@/api";

const EMPTY_META = { page: 1, limit: 10, total: 0, totalPages: 0 };

export const useReservationStore = defineStore("reservation", {
  state: () => ({
    myReservations: [],
    allReservations: [],
    reservationMeta: { ...EMPTY_META },
    lastListParams: {},
    trackedReservation: null,
    depositInfo: null,
    loading: false,
    error: null,
  }),
  actions: {
    // ═══ KHÁCH ═══
    // → { reservation, deposit, checkInQrUrl, seating, isCombinedTable, message }
    async createReservation(payload) {
      this.loading = true;
      this.error = null;
      try {
        const { data, message } = await rsvApi.create(payload);
        this.depositInfo = data.deposit;
        return { ...data, message };
      } catch (err) {
        this.error = errorMessage(err);
        throw err;
      } finally {
        this.loading = false;
      }
    },
    async trackReservation(code, phone) {
      this.loading = true;
      this.error = null;
      try {
        const data = await rsvApi.track(code, phone);
        this.trackedReservation = data.reservation;
        this.depositInfo = data.deposit;
        return data;
      } catch (err) {
        this.error = errorMessage(err);
        throw err;
      } finally {
        this.loading = false;
      }
    },
    async fetchMyReservations() {
      this.loading = true;
      try {
        this.myReservations = await rsvApi.myHistory();
      } catch (err) {
        console.error("Lỗi lấy lịch sử đặt bàn:", err);
      } finally {
        this.loading = false;
      }
    },
    async demoConfirmDeposit(reservationId) {
      const res = await rsvApi.demoConfirmDeposit(reservationId);
      await this.fetchMyReservations();
      return res;
    },
    async cancelReservation(reservationId, reason) {
      const res = await rsvApi.cancel(reservationId, { reason });
      this.trackedReservation = res.data;
      return res;
    },
    async rescheduleReservation(reservationId, startAt) {
      const res = await rsvApi.reschedule(reservationId, { startAt });
      this.trackedReservation = res.data.reservation;
      return res;
    },
    // Tạo (hoặc lấy lại) link thanh toán cọc online. `target` là { reservationId } khi đã đăng nhập,
    // hoặc { code, phone } cho khách vãng lai. Cùng idempotencyKey thì server trả lại đúng giao dịch cũ.
    // choice: { method: "VNPAY_QR" | "VNPAY_ATM" | "VNPAY_INTCARD" | "VNPAY_SAVED" | "MOMO" | ..., cardId?, saveCard? }
    // Lỗi là ApiError (err.status cho biết 409/422...)
    async createOnlinePayment(choice, target, idempotencyKey) {
      const res = await paymentsApi.create({ ...choice, ...target }, idempotencyKey);
      return res.data;
    },
    getPayment(paymentId) {
      return paymentsApi.byId(paymentId);
    },
    checkAvailability(startAt, guestsCount = 2, excludeReservationId = null) {
      return rsvApi.checkAvailability({ startAt, guestsCount, excludeReservationId: excludeReservationId || undefined });
    },

    // ═══ NHÂN VIÊN / QUẢN LÝ ═══
    // Nhớ params lần gọi gần nhất để các thao tác bên dưới tải lại đúng trang/bộ lọc đang xem
    async fetchAllReservations(params = this.lastListParams) {
      this.lastListParams = params;
      try {
        const { items, meta } = await rsvApi.list(params);
        this.allReservations = items;
        this.reservationMeta = { ...EMPTY_META, ...meta };
      } catch (err) {
        console.error("Lỗi lấy danh sách đặt bàn:", err);
      }
      return this.allReservations;
    },
    async withRefresh(promise) {
      const res = await promise;
      await this.fetchAllReservations();
      return res;
    },
    confirmDeposit(reservationId, paymentMethod = "CASH") {
      return this.withRefresh(rsvApi.confirmDeposit(reservationId, { paymentMethod }));
    },
    markNoShow(reservationId, reason = "") {
      return this.withRefresh(rsvApi.markNoShow(reservationId, { reason }));
    },
    approveReschedule(reservationId) {
      return this.withRefresh(rsvApi.approveReschedule(reservationId));
    },
    rejectReschedule(reservationId, reason = "") {
      return this.withRefresh(rsvApi.rejectReschedule(reservationId, { reason }));
    },
    adminRescheduleReservation(reservationId, { startAt, tableIds, reason }) {
      return this.withRefresh(rsvApi.adminReschedule(reservationId, { startAt, tableIds, reason }));
    },
    adminCreateReservation(payload) {
      return this.withRefresh(rsvApi.adminCreate(payload));
    },
    adminCancelReservation(reservationId, reason = "") {
      return this.withRefresh(rsvApi.adminCancel(reservationId, { reason }));
    },
    scanNoShow() {
      return this.withRefresh(rsvApi.scanNoShow());
    },
  },
});
