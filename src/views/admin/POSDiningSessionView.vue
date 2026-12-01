<template>
  <div class="pos">
    <!-- Đầu trang: tiêu đề, đồng hồ, số liệu nhanh, thao tác chính -->
    <header class="pos-head">
      <div class="pos-title-wrap">
        <h1 class="sign pos-title">Quầy</h1>
        <p class="pos-clock" aria-live="off">{{ clockLabel }}</p>
      </div>

      <dl class="pos-stats">
        <div class="stat">
          <dt>Đang ăn</dt>
          <dd>{{ sessionStore.activeSessions.length }}</dd>
        </div>
        <div class="stat" :class="{ 'is-alert': overtimeCount > 0 }">
          <dt>Quá giờ</dt>
          <dd>{{ overtimeCount }}</dd>
        </div>
        <div class="stat">
          <dt>Bàn trống</dt>
          <dd>{{ freeCount }}</dd>
        </div>
      </dl>

      <div class="pos-actions">
        <button type="button" class="btn btn-outline-dark" @click="showTimelineModal = true">
          <i class="fa-solid fa-calendar-day me-2" aria-hidden="true"></i>Lịch đặt bàn
          <kbd>F1</kbd>
        </button>
        <button type="button" class="btn btn-danger" @click="openWalkInModal()">
          <i class="fa-solid fa-user-plus me-2" aria-hidden="true"></i>Nhận khách
          <kbd>F2</kbd>
        </button>
        <button type="button" class="btn btn-outline-dark btn-icon" :disabled="refreshing" aria-label="Làm mới"
          title="Làm mới" @click="refreshAll">
          <i class="fa-solid fa-rotate" :class="{ 'fa-spin': refreshing }" aria-hidden="true"></i>
        </button>
      </div>
    </header>
    <section v-if="sessionStore.overrunAlerts.length > 0"
      class="alert alert-warning d-flex flex-wrap align-items-center gap-2 mb-3">
      <strong>Cảnh báo ngồi lố ({{ sessionStore.overrunAlerts.length }}):</strong>
      <div v-for="a in sessionStore.overrunAlerts" :key="a.session._id || a.session.id"
        class="d-flex align-items-center gap-2 bg-white px-2 py-1 rounded border">
        <span>Bàn {{a.session.tables?.map((t) => t.tableNumber).join(", ")}}</span>
        <button type="button" class="btn btn-sm btn-outline-danger"
          @click="handleExtend(a.session._id || a.session.id, 30)">+30
          phút</button>
      </div>
    </section> 
    <div class="pos-layout">
      <PosTableBoard v-model:area-filter="areaFilter" :groups="boardGroups" :orphan-sessions="orphanSessions"
        :area-options="areaOptions" :selected-id="selectedId" :loading="initialLoading" :now="now"
        @tile-click="onTileClick" @select="selectSession" @refresh="refreshAll" />

      <PosSessionPanel ref="panelRef" :session="selectedSession" :sessions="sessionsByUrgency" :now="now"
        @close="selectedId = null" @select="selectSession" @action="onPanelAction" />
    </div>

    <!-- Modals -->
    <WalkInModal v-if="showWalkInModal" :available-tables="availableTables" :preselect-table-ids="walkInPreselect"
      :error="modalError" @close="showWalkInModal = false" @submit="handleCreateWalkIn" />

    <SelfOrderQrModal v-if="showQrModal" :qr-url="selfOrderQrUrl" :target-url="selfOrderUrl"
      @close="showQrModal = false" />

    <ChangeTableModal v-if="showChangeTableModal && selectedSession" :session="selectedSession"
      :available-tables="availableTables" :error="modalError" @close="showChangeTableModal = false"
      @submit="submitChangeTables" />

    <MergeSessionModal v-if="showMergeModal && selectedSession" :target-session="selectedSession"
      :active-sessions="sessionStore.activeSessions" :error="modalError" :loading="merging"
      @close="showMergeModal = false" @submit="submitMergeSession" />

    <OrderDishModal v-if="showOrderModal && selectedSession" :session="selectedSession" :dishes="menuStore.dishes"
      @close="showOrderModal = false" @submit="submitOrder" />

    <CheckoutModal v-if="showCheckoutModal && selectedSession" :session="selectedSession" :error="modalError"
      @close="showCheckoutModal = false" @submit="submitCheckout" />

    <DishStatusModal v-if="showDishStatusModal && selectedSession" :session="selectedSession" :orders="sessionOrders"
      :loading="loadingOrders" @close="showDishStatusModal = false" />

    <TableTimelineModal v-if="showTimelineModal" @close="showTimelineModal = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from "vue";
import { useSessionStore } from "@/stores/sessionStore";
import { useTableStore } from "@/stores/tableStore";
import { useMenuStore } from "@/stores/menuStore";
import { usePosBoard } from "@/composables/usePosBoard";
import { usePosSession } from "@/composables/usePosSession";
import WalkInModal from "@/components/admin/pos/WalkInModal.vue";
import SelfOrderQrModal from "@/components/admin/pos/SelfOrderQrModal.vue";
import ChangeTableModal from "@/components/admin/pos/ChangeTableModal.vue";
import MergeSessionModal from "@/components/admin/pos/MergeSessionModal.vue";
import OrderDishModal from "@/components/admin/pos/OrderDishModal.vue";
import CheckoutModal from "@/components/admin/pos/CheckoutModal.vue";
import DishStatusModal from "@/components/admin/pos/DishStatusModal.vue";
import TableTimelineModal from "@/components/admin/reservation/TableTimelineModal.vue";
import PosTableBoard from "@/components/admin/pos/PosTableBoard.vue";
import PosSessionPanel from "@/components/admin/pos/PosSessionPanel.vue";

const sessionStore = useSessionStore();
const tableStore = useTableStore();
const menuStore = useMenuStore();

const panelRef = ref(null);

// ---------- Đồng hồ: cập nhật thời gian ngồi mỗi 30 giây ----------
const now = ref(Date.now());
let clockTimer = null;
let refreshTimer = null;

const clockLabel = computed(() => {
  const d = new Date(now.value);
  const time = d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  const date = d.toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "numeric" });
  return `${time}, ${date}`;
});

// ---------- Chọn bàn: lưu theo id để vẫn đúng sau khi làm mới dữ liệu ----------
const selectedId = ref(null);
const selectedSession = computed(() => sessionStore.activeSessions.find((s) => s.id === selectedId.value) || null);

const selectSession = async (session) => {
  selectedId.value = selectedId.value === session.id ? null : session.id;
  if (selectedId.value && window.matchMedia("(max-width: 991.98px)").matches) {
    await nextTick();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panelRef.value?.$el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
};

const { overtimeCount, availableTables, freeCount, areaFilter, areaOptions, boardGroups, orphanSessions, sessionsByUrgency } =
  usePosBoard(now);

// ---------- Tải dữ liệu ----------
const initialLoading = ref(true);
const refreshing = ref(false);

const refreshAll = async () => {
  refreshing.value = true;
  try {
    await Promise.all([sessionStore.fetchActiveSessions(), tableStore.fetchTables(), sessionStore.fetchOverrunAlerts()]);
  } finally {
    refreshing.value = false;
  }
};

const {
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
} = usePosSession({ selectedId, selectedSession, refreshAll });

const onTileClick = (tile) => {
  if (tile.session) {
    selectSession(tile.session);
    return;
  }
  if (tile.state === "free") openWalkInModal([tile.id]);
  else if (tile.state === "held") showTimelineModal.value = true;
};

onMounted(async () => {
  window.addEventListener("keydown", handleKeydown);
  clockTimer = setInterval(() => (now.value = Date.now()), 30000);
  // Làm mới danh sách bàn có khách mỗi 60 giây khi tab đang mở
  refreshTimer = setInterval(() => {
    if (document.visibilityState === "visible" && !anyModalOpen()) refreshAll();
  }, 60000);
  menuStore.fetchDishes();
  if (!tableStore.areas.length && tableStore.fetchAreas) tableStore.fetchAreas();
  try {
    await refreshAll();
  } finally {
    initialLoading.value = false;
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeydown);
  clearInterval(clockTimer);
  clearInterval(refreshTimer);
});

async function handleExtend(sessionId, minutes = 30) {
  try {
    await sessionStore.extendSession(sessionId, minutes);
  } catch (error) {
    alert(error.message || "Không thể gia hạn thời gian ngồi.");
  }
}
</script>

<style scoped>
.pos {
  --tile-free: #2f7a4f;
  --tile-held: #b7791f;
}

/* ---------- Đầu trang ---------- */
.pos-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 1rem 2rem;
  padding-bottom: 1.25rem;
  margin-bottom: 1.25rem;
  border-bottom: 2px solid var(--cham);
}

.pos-title {
  font-size: clamp(2.25rem, 4vw, 3rem);
  line-height: 0.9;
  color: var(--cham);
  margin: 0;
}

.pos-clock {
  margin: 0.4rem 0 0;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.pos-stats {
  display: flex;
  gap: 1.75rem;
  margin: 0;
}

.stat dt {
  font-weight: 400;
  font-size: 0.875rem;
  color: var(--muted);
}

.stat dd {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.1;
  color: var(--cham);
  font-variant-numeric: tabular-nums;
}

.stat.is-alert dd,
.stat.is-alert dt {
  color: var(--cua);
}

.pos-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-left: auto;
}

.pos-actions .btn {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  font-weight: 600;
}

.pos-actions kbd {
  margin-left: 0.6rem;
  padding: 0.1rem 0.35rem;
  font-size: 0.7rem;
  font-family: var(--font-body);
  font-weight: 600;
  background: rgba(0, 0, 0, 0.12);
  color: inherit;
  border-radius: 4px;
  box-shadow: none;
}

.btn-danger kbd {
  background: rgba(255, 255, 255, 0.22);
}

.btn-icon {
  width: 44px;
  justify-content: center;
}

/* ---------- Bố cục ---------- */
.pos-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 1.5rem;
  align-items: start;
}

/* ---------- Màn nhỏ ---------- */
@media (max-width: 1199.98px) {
  .pos-layout {
    grid-template-columns: minmax(0, 1fr) 300px;
  }
}

@media (max-width: 991.98px) {
  .pos-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .pos-actions {
    margin-left: 0;
    width: 100%;
  }
}

@media (max-width: 575.98px) {
  .pos-stats {
    gap: 1.25rem;
  }

  .pos-actions .btn:not(.btn-icon) {
    flex: 1;
    justify-content: center;
    white-space: nowrap;
    padding-inline: 0.5rem;
  }

  .pos-actions kbd {
    display: none;
  }
}
</style>
