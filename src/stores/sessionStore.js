import { defineStore } from "pinia";
import { diningSessions as sessionsApi, orders as ordersApi, invoices as invoicesApi } from "@/api";

export const useSessionStore = defineStore("session", {
  state: () => ({
    activeSessions: [],
    currentSession: null,
    orders: [],
    loading: false,
    error: null,
    overrunAlerts: [],
  }),
  actions: {
    async fetchOverrunAlerts() {
      if (!localStorage.getItem("token")) return;
      try {
        this.overrunAlerts = await sessionsApi.overrunAlerts();
      } catch (err) {
        if (err.status !== 401) console.error("Loi lay canh bao ngoi lo: ", err);
      }
    },
    async extendSession(sessionId, minutes = 30) {
      const res = await this.withRefresh(sessionsApi.extend(sessionId, { minutes }));
      await this.fetchOverrunAlerts();
      return res;
    },
    async fetchActiveSessions() {
      if (!localStorage.getItem("token")) return;
      this.loading = true;
      try {
        this.activeSessions = await sessionsApi.active();
      } catch (err) {
        if (err.status !== 401) console.error("Lỗi lấy danh sách bàn đang dùng bữa:", err);
      } finally {
        this.loading = false;
      }
    },
    // Các thao tác làm thay đổi danh sách bàn đang dùng bữa → tải lại sau khi xong
    async withRefresh(promise) {
      const res = await promise;
      await this.fetchActiveSessions();
      return res;
    },
    checkInReservation(reservationId, actualGuestsCount, tableIds) {
      return this.withRefresh(sessionsApi.checkIn({ reservationId, actualGuestsCount, tableIds }));
    },
    checkInAndMergeReservation(payload) {
      return this.withRefresh(sessionsApi.checkInMerge(payload));
    },
    // Nhận cả object payload hoặc (tên, sđt, số khách, bàn, ghi chú)
    createWalkInSession(dataOrName, customerPhone, guestsCount, tableIds, notes) {
      const payload =
        typeof dataOrName === "object" && dataOrName !== null
          ? dataOrName
          : { customerName: dataOrName, customerPhone, guestsCount, tableIds, notes };
      return this.withRefresh(sessionsApi.walkIn(payload));
    },
    createOrder(diningSessionId, items, notes) {
      return ordersApi.create({ diningSessionId, items, notes });
    },
    createInvoice(diningSessionId, paymentMethod, discountAmount, taxPercent, notes, voucherCode = "") {
      return this.withRefresh(
        invoicesApi.create({ diningSessionId, paymentMethod, discountAmount, taxPercent, notes, voucherCode }),
      );
    },
    changeTables(sessionId, newTableIds, reason) {
      return this.withRefresh(sessionsApi.changeTables(sessionId, { newTableIds, reason }));
    },
  },
});
