// Các hộp thoại + thao tác trên một lượt ăn ở POS (nhận khách, gọi món, đổi/gộp bàn, thanh toán, phím tắt).
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useSessionStore } from "@/stores/sessionStore";
import { useTableStore } from "@/stores/tableStore";
import { useMenuStore } from "@/stores/menuStore";
import { toast } from "@/composables/useToast";
import { diningSessions, orders as ordersApi, invoices as invoicesApi, errorMessage } from "@/api";
import { generateQRCodeDataUrl } from "@/utils/qrHelper";

/**
 * @param {object} ctx
 * @param {import('vue').Ref<string|null>} ctx.selectedId id lượt ăn đang chọn
 * @param {import('vue').ComputedRef<object|null>} ctx.selectedSession
 * @param {() => Promise<void>} ctx.refreshAll tải lại lượt ăn + bàn
 */
export function usePosSession({ selectedId, selectedSession, refreshAll }) {
  const router = useRouter();
  const sessionStore = useSessionStore();
  const tableStore = useTableStore();
  const menuStore = useMenuStore();

  const showTimelineModal = ref(false);
  const showWalkInModal = ref(false);
  const showOrderModal = ref(false);
  const showCheckoutModal = ref(false);
  const showQrModal = ref(false);
  const showChangeTableModal = ref(false);
  const showMergeModal = ref(false);
  const showDishStatusModal = ref(false);

  const loadingOrders = ref(false);
  const sessionOrders = ref([]);
  const qrSession = ref(null);
  const modalError = ref("");
  const walkInPreselect = ref([]);

  // ---------- QR tự gọi món ----------
  const selfOrderUrl = computed(() => {
    if (!qrSession.value) return "";
    return `${window.location.origin}/goi-mon?sessionCode=${qrSession.value.sessionCode}`;
  });

  // Tạo QR ngay trên máy, không gửi đường dẫn gọi món ra dịch vụ ngoài
  const selfOrderQrUrl = ref("");
  watch(
    selfOrderUrl,
    async (url) => {
      selfOrderQrUrl.value = "";
      if (!url) return;
      const dataUrl = await generateQRCodeDataUrl(url, { width: 250 });
      if (url === selfOrderUrl.value) selfOrderQrUrl.value = dataUrl;
    },
    { immediate: true },
  );

  // ---------- Mở các hộp thoại ----------
  const openWalkInModal = (preselect = []) => {
    modalError.value = "";
    walkInPreselect.value = Array.isArray(preselect) ? preselect : [];
    tableStore.fetchTables();
    showWalkInModal.value = true;
  };

  const openQrModal = (session) => {
    qrSession.value = session;
    showQrModal.value = true;
  };

  const openChangeTableModal = (session) => {
    selectedId.value = session.id;
    modalError.value = "";
    tableStore.fetchTables();
    showChangeTableModal.value = true;
  };

  const merging = ref(false);

  const openMergeModal = (session) => {
    selectedId.value = session.id;
    modalError.value = "";
    showMergeModal.value = true;
  };

  const submitMergeSession = async (payload) => {
    modalError.value = "";
    merging.value = true;
    try {
      const data = typeof payload === "object" ? payload : { sourceSessionId: payload };
      const res = await diningSessions.merge(selectedSession.value.id, data);
      toast.success(res.message || "Đã gộp hóa đơn vào bàn này");
      showMergeModal.value = false;
      await refreshAll();
    } catch (err) {
      modalError.value = errorMessage(err) || err.message || "Không gộp được hóa đơn. Thử lại sau ít phút.";
    } finally {
      merging.value = false;
    }
  };

  const openOrderModal = (session) => {
    selectedId.value = session.id;
    menuStore.fetchDishes();
    showOrderModal.value = true;
  };

  const openCheckoutModal = (session) => {
    selectedId.value = session.id;
    modalError.value = "";
    showCheckoutModal.value = true;
  };

  const openDishStatusModal = async (session) => {
    selectedId.value = session.id;
    showDishStatusModal.value = true;
    loadingOrders.value = true;
    try {
      sessionOrders.value = (await ordersApi.bySession(session.id)) || [];
    } catch {
      toast.error("Không tải được danh sách món của bàn này");
    } finally {
      loadingOrders.value = false;
    }
  };

  const handleCreateWalkIn = async (form) => {
    modalError.value = "";
    try {
      await sessionStore.createWalkInSession(form);
      toast.success("Đã mở bàn cho khách");
      showWalkInModal.value = false;
      tableStore.fetchTables();
    } catch (err) {
      modalError.value = err.message;
    }
  };

  const submitChangeTables = async (tableIds) => {
    modalError.value = "";
    if (!tableIds || tableIds.length === 0) {
      modalError.value = "Chọn ít nhất 1 bàn cho khách";
      return;
    }
    try {
      await sessionStore.changeTables(selectedSession.value.id, tableIds);
      toast.success("Đã đổi bàn");
      showChangeTableModal.value = false;
      tableStore.fetchTables();
    } catch (err) {
      modalError.value = err.message;
    }
  };

  const handlePrintPrecheck = (session) => {
    router.push(`/admin/invoice/${session.id}?preCheck=true`);
  };

  // Các nút trong bảng bên phải
  const panelActions = {
    order: openOrderModal,
    checkout: openCheckoutModal,
    status: openDishStatusModal,
    print: handlePrintPrecheck,
    qr: openQrModal,
    "change-tables": openChangeTableModal,
    merge: openMergeModal,
  };
  const onPanelAction = (action) => selectedSession.value && panelActions[action]?.(selectedSession.value);

  const submitOrder = async (orderPayload) => {
    try {
      const basket = Array.isArray(orderPayload) ? orderPayload : orderPayload.items;
      const notes =
        typeof orderPayload === "object" && orderPayload.notes ? orderPayload.notes : "Nhân viên gọi món tại bàn qua POS";

      const items = basket.map((item) => ({
        dish: item.dishId,
        quantity: item.quantity,
        price: item.price,
        notes: item.notes || "",
      }));
      await ordersApi.create({
        diningSessionId: selectedSession.value.id,
        items,
        notes,
      });
      toast.success("Đã gửi món xuống bếp");
      showOrderModal.value = false;
      sessionStore.fetchActiveSessions();
    } catch (err) {
      toast.error(errorMessage(err) || "Không gửi được món xuống bếp. Thử lại.");
    }
  };

  const submitCheckout = async (form) => {
    modalError.value = "";
    try {
      const payload = {
        diningSessionId: selectedSession.value.id,
        paymentMethod: form.paymentMethod,
        discountAmount: Number(form.discountAmount) || 0,
        taxPercent: Number(form.taxPercent) || 0,
        voucherCode: form.voucherCode ? form.voucherCode.trim().toUpperCase() : undefined,
      };
      const res = await invoicesApi.create(payload);
      if (res.data?.paymentUrl) {
        window.location.href = res.data.paymentUrl;
        return;
      }
      const sessionId = selectedSession.value.id;
      showCheckoutModal.value = false;
      selectedId.value = null;
      sessionStore.fetchActiveSessions();
      tableStore.fetchTables();
      router.push(`/admin/invoice/${sessionId}`);
    } catch (err) {
      modalError.value = errorMessage(err) || "Thanh toán không thành công. Kiểm tra lại rồi thử lần nữa.";
    }
  };

  // ---------- Phím tắt ----------
  const anyModalOpen = () =>
    showWalkInModal.value ||
    showQrModal.value ||
    showChangeTableModal.value ||
    showMergeModal.value ||
    showDishStatusModal.value ||
    showOrderModal.value ||
    showCheckoutModal.value ||
    showTimelineModal.value;

  const handleKeydown = (e) => {
    if (e.key === "F1") {
      e.preventDefault();
      showTimelineModal.value = true;
    } else if (e.key === "F2") {
      e.preventDefault();
      openWalkInModal();
    } else if (e.key === "Escape") {
      if (!anyModalOpen()) {
        selectedId.value = null;
        return;
      }
      showWalkInModal.value = false;
      showQrModal.value = false;
      showChangeTableModal.value = false;
      showMergeModal.value = false;
      showDishStatusModal.value = false;
      showOrderModal.value = false;
      showCheckoutModal.value = false;
      showTimelineModal.value = false;
    }
  };

  return {
    showTimelineModal,
    showWalkInModal,
    showOrderModal,
    showCheckoutModal,
    showQrModal,
    showChangeTableModal,
    showMergeModal,
    showDishStatusModal,
    loadingOrders,
    sessionOrders,
    modalError,
    walkInPreselect,
    merging,
    selfOrderUrl,
    selfOrderQrUrl,
    openWalkInModal,
    onPanelAction,
    handleCreateWalkIn,
    submitChangeTables,
    submitMergeSession,
    submitOrder,
    submitCheckout,
    anyModalOpen,
    handleKeydown,
  };
}
