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
        <button
          type="button"
          class="btn btn-outline-dark btn-icon"
          :disabled="refreshing"
          aria-label="Làm mới"
          title="Làm mới"
          @click="refreshAll"
        >
          <i class="fa-solid fa-rotate" :class="{ 'fa-spin': refreshing }" aria-hidden="true"></i>
        </button>
      </div>
    </header>

    <div class="pos-layout">
      <!-- Sơ đồ bàn -->
      <section class="board" aria-label="Sơ đồ bàn">
        <div class="board-bar">
          <div class="chip-row" role="tablist" aria-label="Lọc theo khu">
            <button
              v-for="opt in areaOptions"
              :key="opt.id"
              type="button"
              role="tab"
              class="chip"
              :class="{ active: areaFilter === opt.id }"
              :aria-selected="areaFilter === opt.id"
              @click="areaFilter = opt.id"
            >
              {{ opt.name }}
            </button>
          </div>
          <ul class="legend" aria-label="Chú thích">
            <li><span class="lg lg-free"></span>Trống</li>
            <li><span class="lg lg-busy"></span>Đang ăn</li>
            <li><span class="lg lg-over"></span>Quá giờ</li>
            <li><span class="lg lg-held"></span>Đã đặt</li>
          </ul>
        </div>

        <div v-if="initialLoading" class="board-loading" aria-busy="true">
          <div v-for="n in 12" :key="n" class="tile tile-skel"></div>
        </div>

        <template v-else-if="boardGroups.length">
          <div v-for="group in boardGroups" :key="group.id" class="area">
            <h2 v-if="boardGroups.length > 1 || group.id !== 'none'" class="area-title">
              {{ group.name }}
              <span>{{ group.busy }}/{{ group.tables.length }} bàn có khách</span>
            </h2>
            <div class="tiles">
              <button
                v-for="tile in group.tables"
                :key="tile.id"
                type="button"
                class="tile"
                :class="[`tile-${tile.state}`, { selected: tile.session && tile.session._id === selectedId }]"
                :aria-pressed="tile.session ? tile.session._id === selectedId : undefined"
                :aria-label="tileLabel(tile)"
                :disabled="tile.state === 'off'"
                @click="onTileClick(tile)"
              >
                <span class="tile-num sign">{{ tile.number }}</span>
                <span class="tile-cap">{{ tile.capacity }} chỗ</span>

                <template v-if="tile.session">
                  <span class="tile-guest">{{ tile.session.customerName || 'Khách tại quán' }}</span>
                  <span class="tile-time">
                    {{ tile.timing.over ? `Quá ${tile.timing.overBy} phút` : `${tile.timing.elapsed} phút` }}
                  </span>
                  <span class="fuse" aria-hidden="true">
                    <span class="fuse-fill" :style="{ width: `${tile.timing.pct}%` }"></span>
                  </span>
                  <span v-if="tile.joined" class="tile-join">Ghép {{ tile.joined }}</span>
                </template>
                <span v-else-if="tile.state === 'held'" class="tile-note">
                  {{ tile.heldAt ? `Khách đặt ${tile.heldAt}` : 'Đã có khách đặt' }}
                </span>
                <span v-else-if="tile.state === 'off'" class="tile-note">Tạm ngưng</span>
                <span v-else class="tile-note tile-open">Mở bàn</span>
              </button>
            </div>
          </div>
        </template>

        <div v-else class="board-empty">
          <p>Chưa tải được sơ đồ bàn.</p>
          <button type="button" class="btn btn-outline-dark" @click="refreshAll">Tải lại</button>
        </div>

        <!-- Phiên đang ăn nhưng không khớp bàn nào trên sơ đồ -->
        <div v-if="orphanSessions.length" class="area">
          <h2 class="area-title">Bàn khác <span>Không tìm thấy trên sơ đồ</span></h2>
          <div class="tiles">
            <button
              v-for="s in orphanSessions"
              :key="s._id"
              type="button"
              class="tile"
              :class="[timingOf(s).over ? 'tile-over' : 'tile-busy', { selected: s._id === selectedId }]"
              @click="selectSession(s)"
            >
              <span class="tile-num sign">{{ tableNumbersOf(s) }}</span>
              <span class="tile-guest">{{ s.customerName || 'Khách tại quán' }}</span>
              <span class="tile-time">{{ timingOf(s).elapsed }} phút</span>
              <span class="fuse" aria-hidden="true">
                <span class="fuse-fill" :style="{ width: `${timingOf(s).pct}%` }"></span>
              </span>
            </button>
          </div>
        </div>
      </section>

      <!-- Bảng chi tiết bàn đang chọn -->
      <aside ref="panelRef" class="panel" aria-live="polite">
        <template v-if="selectedSession">
          <div class="panel-head" :class="{ over: selectedTiming.over }">
            <p class="panel-kicker">{{ selectedSession.type === 'RESERVATION' ? 'Khách đặt trước' : 'Khách vãng lai' }}</p>
            <h2 class="sign panel-table">Bàn {{ tableNumbersOf(selectedSession) }}</h2>
            <p class="panel-guest">{{ selectedSession.customerName || 'Khách tại quán' }}</p>
            <button type="button" class="panel-close" aria-label="Bỏ chọn bàn" @click="selectedId = null">
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>

          <div class="panel-time">
            <div class="fuse fuse-lg" aria-hidden="true">
              <span class="fuse-fill" :style="{ width: `${selectedTiming.pct}%` }"></span>
            </div>
            <p>
              <strong>{{ selectedTiming.over ? `Quá giờ ${selectedTiming.overBy} phút` : `Đã ngồi ${selectedTiming.elapsed} phút` }}</strong>
              <span v-if="selectedTiming.endLabel">, dự kiến xong lúc {{ selectedTiming.endLabel }}</span>
            </p>
          </div>

          <dl class="panel-facts">
            <div><dt>Số khách</dt><dd>{{ selectedSession.actualGuestsCount || 1 }} người</dd></div>
            <div><dt>Giờ vào</dt><dd>{{ timeOf(selectedSession.checkInTime) }}</dd></div>
            <div v-if="selectedSession.customerPhone"><dt>Điện thoại</dt><dd>{{ selectedSession.customerPhone }}</dd></div>
            <div><dt>Mã lượt ăn</dt><dd class="code">{{ selectedSession.sessionCode }}</dd></div>
            <div v-if="selectedSession.reservation?.reservationCode">
              <dt>Mã đặt bàn</dt><dd class="code">{{ selectedSession.reservation.reservationCode }}</dd>
            </div>
          </dl>
          <p v-if="selectedSession.notes" class="panel-notes">{{ selectedSession.notes }}</p>

          <div class="panel-main">
            <button type="button" class="btn btn-danger btn-lg" @click="openOrderModal(selectedSession)">
              <i class="fa-solid fa-utensils me-2" aria-hidden="true"></i>Gọi món
            </button>
            <button type="button" class="btn btn-dark btn-lg" @click="openCheckoutModal(selectedSession)">
              <i class="fa-solid fa-receipt me-2" aria-hidden="true"></i>Thanh toán
            </button>
          </div>

          <ul class="panel-more">
            <li>
              <button type="button" @click="openDishStatusModal(selectedSession)">
                <i class="fa-solid fa-list-check" aria-hidden="true"></i>Xem món đã gọi và tình trạng bếp
              </button>
            </li>
            <li>
              <button type="button" @click="handlePrintPrecheck(selectedSession)">
                <i class="fa-solid fa-print" aria-hidden="true"></i>In phiếu tạm tính
              </button>
            </li>
            <li>
              <button type="button" @click="openQrModal(selectedSession)">
                <i class="fa-solid fa-qrcode" aria-hidden="true"></i>Mã QR để khách tự gọi món
              </button>
            </li>
            <li>
              <button type="button" @click="openChangeTableModal(selectedSession)">
                <i class="fa-solid fa-right-left" aria-hidden="true"></i>Đổi bàn hoặc ghép thêm bàn
              </button>
            </li>
            <li>
              <button type="button" @click="openMergeModal(selectedSession)">
                <i class="fa-solid fa-code-merge" aria-hidden="true"></i>Gộp hóa đơn bàn khác vào bàn này
              </button>
            </li>
          </ul>
        </template>

        <template v-else>
          <h2 class="panel-list-title">Bàn có khách</h2>
          <p v-if="!sessionStore.activeSessions.length" class="panel-empty">
            Chưa có bàn nào có khách. Bấm vào một bàn trống trên sơ đồ hoặc nút Nhận khách để mở bàn.
          </p>
          <ol v-else class="queue">
            <li v-for="s in sessionsByUrgency" :key="s._id">
              <button type="button" class="queue-row" :class="{ over: timingOf(s).over }" @click="selectSession(s)">
                <span class="queue-num">{{ tableNumbersOf(s) }}</span>
                <span class="queue-guest">
                  {{ s.customerName || 'Khách tại quán' }}
                  <small>{{ s.actualGuestsCount || 1 }} người</small>
                </span>
                <span class="queue-time">
                  {{ timingOf(s).over ? `Quá ${timingOf(s).overBy} phút` : `${timingOf(s).elapsed} phút` }}
                </span>
              </button>
            </li>
          </ol>
          <p class="panel-hint">Chọn một bàn để gọi món, thanh toán hoặc đổi bàn.</p>
        </template>
      </aside>
    </div>

    <!-- Modals -->
    <WalkInModal
      v-if="showWalkInModal"
      :availableTables="availableTables"
      :preselectTableIds="walkInPreselect"
      :error="modalError"
      @close="showWalkInModal = false"
      @submit="handleCreateWalkIn"
    />

    <SelfOrderQrModal
      v-if="showQrModal"
      :qrUrl="selfOrderQrUrl"
      :targetUrl="selfOrderUrl"
      @close="showQrModal = false"
    />

    <ChangeTableModal
      v-if="showChangeTableModal && selectedSession"
      :session="selectedSession"
      :availableTables="availableTables"
      :error="modalError"
      @close="showChangeTableModal = false"
      @submit="submitChangeTables"
    />

    <MergeSessionModal
      v-if="showMergeModal && selectedSession"
      :targetSession="selectedSession"
      :activeSessions="sessionStore.activeSessions"
      :error="modalError"
      :loading="merging"
      @close="showMergeModal = false"
      @submit="submitMergeSession"
    />

    <OrderDishModal
      v-if="showOrderModal && selectedSession"
      :session="selectedSession"
      :dishes="menuStore.dishes"
      @close="showOrderModal = false"
      @submit="submitOrder"
    />

    <CheckoutModal
      v-if="showCheckoutModal && selectedSession"
      :session="selectedSession"
      :error="modalError"
      @close="showCheckoutModal = false"
      @submit="submitCheckout"
    />

    <DishStatusModal
      v-if="showDishStatusModal && selectedSession"
      :session="selectedSession"
      :orders="sessionOrders"
      :loading="loadingOrders"
      @close="showDishStatusModal = false"
    />

    <TableTimelineModal
      v-if="showTimelineModal"
      @close="showTimelineModal = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from "vue";
import { useRouter } from "vue-router";
import { useSessionStore } from "../../stores/sessionStore";
import { useTableStore } from "../../stores/tableStore";
import { useMenuStore } from "../../stores/menuStore";
import { toast } from "../../composables/useToast";
import api from "../../services/api";
import WalkInModal from "../../components/admin/pos/WalkInModal.vue";
import SelfOrderQrModal from "../../components/admin/pos/SelfOrderQrModal.vue";
import ChangeTableModal from "../../components/admin/pos/ChangeTableModal.vue";
import MergeSessionModal from "../../components/admin/pos/MergeSessionModal.vue";
import OrderDishModal from "../../components/admin/pos/OrderDishModal.vue";
import CheckoutModal from "../../components/admin/pos/CheckoutModal.vue";
import DishStatusModal from "../../components/admin/pos/DishStatusModal.vue";
import TableTimelineModal from "../../components/admin/reservation/TableTimelineModal.vue";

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

const timeOf = (value) =>
  value ? new Date(value).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "Chưa rõ";

// ---------- Chọn bàn: lưu theo id để vẫn đúng sau khi làm mới dữ liệu ----------
const selectedId = ref(null);
const selectedSession = computed(
  () => sessionStore.activeSessions.find((s) => s._id === selectedId.value) || null,
);

const selectSession = async (session) => {
  selectedId.value = selectedId.value === session._id ? null : session._id;
  if (selectedId.value && window.matchMedia("(max-width: 991.98px)").matches) {
    await nextTick();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panelRef.value?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
};

// ---------- Thời gian ngồi của một lượt ăn ----------
const timingOf = (s) => {
  const start = s.checkInTime ? new Date(s.checkInTime).getTime() : null;
  const end = s.expectedEndTime ? new Date(s.expectedEndTime).getTime() : null;
  const elapsed = start ? Math.max(0, Math.floor((now.value - start) / 60000)) : s.elapsedMinutes || 0;
  const over = end ? now.value > end : !!s.isOverTime;
  const overBy = end && over ? Math.floor((now.value - end) / 60000) : 0;
  let pct = 0;
  if (start && end && end > start) pct = Math.min(100, ((now.value - start) / (end - start)) * 100);
  else if (over) pct = 100;
  return {
    elapsed,
    over,
    overBy,
    pct: Math.max(4, Math.round(pct)),
    endLabel: end ? timeOf(end) : "",
  };
};

const selectedTiming = computed(() => (selectedSession.value ? timingOf(selectedSession.value) : null));

const tableNumbersOf = (s) =>
  (s?.tables || [])
    .filter(Boolean)
    .map((t) => t.tableNumber || t)
    .join(" + ") || "?";

const idOf = (x) => (x && typeof x === "object" ? x._id : x);

// Bàn nào đang thuộc lượt ăn nào
const sessionByTable = computed(() => {
  const map = new Map();
  for (const s of sessionStore.activeSessions) {
    for (const t of s.tables || []) {
      const id = idOf(t);
      if (id) map.set(String(id), s);
    }
  }
  return map;
});

const overtimeCount = computed(() => sessionStore.activeSessions.filter((s) => timingOf(s).over).length);

const availableTables = computed(() => tableStore.tables.filter((t) => t.status === "AVAILABLE"));

const freeCount = computed(
  () => tableStore.tables.filter((t) => t.status === "AVAILABLE" && !sessionByTable.value.has(String(t._id))).length,
);

// ---------- Sơ đồ bàn theo khu ----------
const areaFilter = ref("all");

const areaInfo = (t) => {
  const a = t.area;
  if (!a) return { id: "none", name: "Chưa xếp khu" };
  if (typeof a === "object") return { id: String(a._id || a.name), name: a.name || "Khu" };
  const found = tableStore.areas.find((x) => String(x._id) === String(a));
  return { id: String(a), name: found?.name || "Khu" };
};

const areaOptions = computed(() => {
  const seen = new Map();
  for (const t of tableStore.tables) {
    const a = areaInfo(t);
    if (!seen.has(a.id)) seen.set(a.id, a);
  }
  return [{ id: "all", name: "Mọi khu" }, ...seen.values()];
});

const tileOf = (t) => {
  const session = sessionByTable.value.get(String(t._id)) || null;
  let state = "free";
  if (session) state = timingOf(session).over ? "over" : "busy";
  else if (t.status === "MAINTENANCE") state = "off";
  else if (t.status === "RESERVED" || t.status === "OCCUPIED") state = "held";
  else if (t.upcomingReservation) state = "soon";

  const others = session ? (session.tables || []).filter((x) => String(idOf(x)) !== String(t._id)) : [];
  const held = t.upcomingReservation?.startAt ? timeOf(t.upcomingReservation.startAt) : "";
  return {
    id: t._id,
    number: t.tableNumber,
    capacity: t.capacity,
    state: state === "soon" ? "free" : state,
    heldAt: state === "held" || state === "soon" ? held : "",
    raw: t,
    session,
    timing: session ? timingOf(session) : null,
    joined: others.map((x) => x.tableNumber || "").filter(Boolean).join(", "),
  };
};

const byNumber = (a, b) => String(a.number).localeCompare(String(b.number), "vi", { numeric: true });

const boardGroups = computed(() => {
  const groups = new Map();
  for (const t of tableStore.tables) {
    const a = areaInfo(t);
    if (areaFilter.value !== "all" && a.id !== areaFilter.value) continue;
    if (!groups.has(a.id)) groups.set(a.id, { id: a.id, name: a.name, tables: [] });
    groups.get(a.id).tables.push(tileOf(t));
  }
  return [...groups.values()].map((g) => {
    g.tables.sort(byNumber);
    g.busy = g.tables.filter((x) => x.session).length;
    return g;
  });
});

const orphanSessions = computed(() => {
  if (!tableStore.tables.length) return sessionStore.activeSessions;
  const known = new Set(tableStore.tables.map((t) => String(t._id)));
  return sessionStore.activeSessions.filter((s) => !(s.tables || []).some((t) => known.has(String(idOf(t)))));
});

const sessionsByUrgency = computed(() =>
  [...sessionStore.activeSessions].sort((a, b) => {
    const ta = timingOf(a);
    const tb = timingOf(b);
    if (ta.over !== tb.over) return ta.over ? -1 : 1;
    return tb.pct - ta.pct;
  }),
);

const tileLabel = (tile) => {
  if (tile.session) {
    const t = tile.timing;
    return `Bàn ${tile.number}, ${tile.session.customerName || "khách tại quán"}, ${t.over ? `quá giờ ${t.overBy} phút` : `đã ngồi ${t.elapsed} phút`}`;
  }
  if (tile.state === "held") return `Bàn ${tile.number}, đã có khách đặt`;
  if (tile.state === "off") return `Bàn ${tile.number}, tạm ngưng`;
  return `Bàn ${tile.number}, trống, ${tile.capacity} chỗ. Bấm để mở bàn`;
};

const onTileClick = (tile) => {
  if (tile.session) {
    selectSession(tile.session);
    return;
  }
  if (tile.state === "free") openWalkInModal([tile.id]);
  else if (tile.state === "held") showTimelineModal.value = true;
};

// ---------- Tải dữ liệu ----------
const initialLoading = ref(true);
const refreshing = ref(false);

const refreshAll = async () => {
  refreshing.value = true;
  try {
    await Promise.all([sessionStore.fetchActiveSessions(), tableStore.fetchTables()]);
  } finally {
    refreshing.value = false;
  }
};

// ---------- QR tự gọi món ----------
const selfOrderUrl = computed(() => {
  if (!qrSession.value) return "";
  return `${window.location.origin}/goi-mon?sessionCode=${qrSession.value.sessionCode}`;
});

const selfOrderQrUrl = computed(() => {
  if (!selfOrderUrl.value) return "";
  return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(selfOrderUrl.value)}`;
});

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
  selectedId.value = session._id;
  modalError.value = "";
  tableStore.fetchTables();
  showChangeTableModal.value = true;
};

const merging = ref(false);

const openMergeModal = (session) => {
  selectedId.value = session._id;
  modalError.value = "";
  showMergeModal.value = true;
};

const submitMergeSession = async (payload) => {
  modalError.value = "";
  merging.value = true;
  try {
    const data = typeof payload === "object" ? payload : { sourceSessionId: payload };
    const res = await api.post(`/dining-sessions/${selectedSession.value._id}/merge`, data);
    toast.success(res.data.message || "Đã gộp hóa đơn vào bàn này");
    showMergeModal.value = false;
    await refreshAll();
  } catch (err) {
    modalError.value = err.response?.data?.message || err.message || "Không gộp được hóa đơn. Thử lại sau ít phút.";
  } finally {
    merging.value = false;
  }
};

const openOrderModal = (session) => {
  selectedId.value = session._id;
  menuStore.fetchDishes();
  showOrderModal.value = true;
};

const openCheckoutModal = (session) => {
  selectedId.value = session._id;
  modalError.value = "";
  showCheckoutModal.value = true;
};

const openDishStatusModal = async (session) => {
  selectedId.value = session._id;
  showDishStatusModal.value = true;
  loadingOrders.value = true;
  try {
    const res = await api.get(`/orders/session/${session._id}`);
    sessionOrders.value = res.data.data.orders;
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
    await sessionStore.changeTables(selectedSession.value._id, tableIds);
    toast.success("Đã đổi bàn");
    showChangeTableModal.value = false;
    tableStore.fetchTables();
  } catch (err) {
    modalError.value = err.message;
  }
};

const handlePrintPrecheck = (session) => {
  router.push(`/admin/invoice/${session._id}?preCheck=true`);
};

const submitOrder = async (orderPayload) => {
  try {
    const basket = Array.isArray(orderPayload) ? orderPayload : orderPayload.items;
    const notes = typeof orderPayload === "object" && orderPayload.notes ? orderPayload.notes : "Nhân viên gọi món tại bàn qua POS";

    const items = basket.map((item) => ({
      dish: item.dishId,
      quantity: item.quantity,
      price: item.price,
      notes: item.notes || "",
    }));
    await api.post("/orders", {
      diningSessionId: selectedSession.value._id,
      items,
      notes,
    });
    toast.success("Đã gửi món xuống bếp");
    showOrderModal.value = false;
    sessionStore.fetchActiveSessions();
  } catch (err) {
    toast.error(err.response?.data?.message || "Không gửi được món xuống bếp. Thử lại.");
  }
};

const submitCheckout = async (form) => {
  modalError.value = "";
  try {
    const payload = {
      diningSessionId: selectedSession.value._id,
      paymentMethod: form.paymentMethod,
      discountAmount: Number(form.discountAmount) || 0,
      taxPercent: Number(form.taxPercent) || 0,
      voucherCode: form.voucherCode ? form.voucherCode.trim().toUpperCase() : undefined,
    };
    const res = await api.post("/invoices", payload);
    if (res.data.paymentUrl) {
      window.location.href = res.data.paymentUrl;
      return;
    }
    const sessionId = selectedSession.value._id;
    showCheckoutModal.value = false;
    selectedId.value = null;
    sessionStore.fetchActiveSessions();
    tableStore.fetchTables();
    router.push(`/admin/invoice/${sessionId}`);
  } catch (err) {
    modalError.value = err.response?.data?.message || "Thanh toán không thành công. Kiểm tra lại rồi thử lần nữa.";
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
.stat.is-alert dt { color: var(--cua); }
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
.btn-danger kbd { background: rgba(255, 255, 255, 0.22); }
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

/* ---------- Sơ đồ ---------- */
.board-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem 1.5rem;
  margin-bottom: 1rem;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: 0.8125rem;
  color: var(--muted);
}
.legend li { display: flex; align-items: center; gap: 0.4rem; }
.lg {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  display: inline-block;
}
.lg-free { border: 2px solid var(--tile-free); background: var(--vo-so); }
.lg-busy { background: var(--cham); }
.lg-over { background: var(--cua); }
.lg-held { border: 2px dashed var(--tile-held); background: #fdf6e7; }

.area + .area { margin-top: 1.5rem; }
.area-title {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  font-size: 1rem;
  font-weight: 700;
  color: var(--cham);
  margin: 0 0 0.65rem;
}
.area-title span {
  font-size: 0.8125rem;
  font-weight: 400;
  color: var(--muted);
}

.tiles,
.board-loading {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
  gap: 0.65rem;
}

.tile {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-height: 128px;
  padding: 0.7rem 0.8rem 1.1rem;
  text-align: left;
  border-radius: var(--r-md);
  border: 2px solid var(--line);
  background: var(--vo-so);
  color: var(--cham);
  overflow: hidden;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.tile:not(:disabled):hover { transform: translateY(-2px); box-shadow: var(--shadow-1); }
.tile:focus-visible {
  outline: 3px solid var(--cua);
  outline-offset: 2px;
}
.tile-num {
  font-size: 1.75rem;
  line-height: 1;
}
.tile-cap {
  font-size: 0.75rem;
  color: var(--muted);
  margin-top: 0.15rem;
}
.tile-guest {
  margin-top: auto;
  font-size: 0.8125rem;
  font-weight: 600;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tile-time {
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
}
.tile-note {
  margin-top: auto;
  font-size: 0.8125rem;
}
.tile-join {
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  font-size: 0.6875rem;
  font-weight: 600;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
}

/* Trống */
.tile-free { border-color: var(--tile-free); }
.tile-free .tile-num { color: var(--tile-free); }
.tile-open { color: var(--tile-free); font-weight: 600; }

/* Đã đặt */
.tile-held {
  border-style: dashed;
  border-color: var(--tile-held);
  background: #fdf6e7;
}
.tile-held .tile-note { color: #8a5a12; font-weight: 600; }

/* Tạm ngưng */
.tile-off {
  background: repeating-linear-gradient(45deg, #e6e9ee 0 6px, #f2f4f7 6px 12px);
  color: #8a93a3;
  cursor: not-allowed;
}

/* Đang ăn */
.tile-busy {
  background: var(--cham);
  border-color: var(--cham);
  color: #fff;
}
.tile-busy .tile-cap,
.tile-over .tile-cap { color: rgba(255, 255, 255, 0.7); }

/* Quá giờ */
.tile-over {
  background: var(--cua);
  border-color: var(--cua);
  color: #fff;
}
.tile-over .tile-time { font-weight: 700; }

.tile.selected {
  box-shadow: 0 0 0 3px var(--vo-so), 0 0 0 6px var(--cham);
}

/* Thanh thời gian: chạy từ giờ vào tới giờ dự kiến xong */
.fuse {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 6px;
  background: rgba(255, 255, 255, 0.16);
}
.fuse-fill {
  display: block;
  height: 100%;
  background: var(--nghe);
  transition: width 0.6s ease;
}
.tile-over .fuse-fill { background: #ffd166; }

.tile-skel {
  border-color: transparent;
  background: linear-gradient(90deg, #eceff3 25%, #f6f7f9 50%, #eceff3 75%);
  background-size: 200% 100%;
  animation: skel 1.2s linear infinite;
}
@keyframes skel { to { background-position: -200% 0; } }

.board-empty {
  padding: 3rem 1rem;
  text-align: center;
  color: var(--muted);
  border: 1px dashed var(--line);
  border-radius: var(--r-md);
}

/* ---------- Bảng bên phải ---------- */
.panel {
  position: sticky;
  top: 0;
  background: var(--vo-so);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  overflow: hidden;
  scroll-margin-top: 1rem;
}
.panel-head {
  position: relative;
  padding: 1.1rem 1.25rem 1rem;
  background: var(--cham);
  color: #fff;
}
.panel-head.over { background: var(--cua); }
.panel-kicker {
  margin: 0;
  font-size: 0.8125rem;
  color: rgba(255, 255, 255, 0.75);
}
.panel-table {
  color: #fff;
  font-size: 2.25rem;
  line-height: 1;
  margin: 0.25rem 0 0.3rem;
}
.panel-guest {
  margin: 0;
  font-weight: 600;
}
.panel-close {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.panel-close:hover { background: rgba(255, 255, 255, 0.26); }
.panel-close:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }

.panel-time {
  padding: 1rem 1.25rem 0;
}
.panel-time p {
  margin: 0.5rem 0 0;
  font-size: 0.9375rem;
  color: var(--muted);
}
.panel-time strong { color: var(--cham); }
.fuse-lg {
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: var(--suong);
  overflow: hidden;
}
.fuse-lg .fuse-fill { background: var(--cham); border-radius: 999px; }
.panel-head.over + .panel-time .fuse-fill { background: var(--cua); }
.panel-head.over + .panel-time strong { color: var(--cua); }

.panel-facts {
  margin: 0;
  padding: 0.75rem 1.25rem;
}
.panel-facts div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.4rem 0;
  border-bottom: 1px dashed var(--line);
  font-size: 0.9375rem;
}
.panel-facts dt { font-weight: 400; color: var(--muted); }
.panel-facts dd { margin: 0; font-weight: 600; color: var(--cham); text-align: right; }
.panel-facts .code { font-variant-numeric: tabular-nums; letter-spacing: 0.02em; }
.panel-notes {
  margin: 0 1.25rem 0.75rem;
  padding: 0.5rem 0.75rem;
  background: var(--suong);
  border-radius: var(--r-sm);
  font-size: 0.875rem;
  color: var(--cham);
}

.panel-main {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  padding: 0.25rem 1.25rem 1rem;
}
.panel-main .btn {
  font-weight: 700;
  font-size: 1rem;
  min-height: 52px;
  padding-inline: 0.5rem;
  white-space: nowrap;
}

.panel-more {
  list-style: none;
  margin: 0;
  padding: 0 0 0.5rem;
  border-top: 1px solid var(--line);
}
.panel-more button {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  min-height: 44px;
  padding: 0.55rem 1.25rem;
  border: 0;
  background: none;
  text-align: left;
  font-size: 0.9375rem;
  color: var(--cham);
}
.panel-more button:hover { background: var(--suong); }
.panel-more button:focus-visible { outline: 2px solid var(--cua); outline-offset: -2px; }
.panel-more i { width: 1.1rem; text-align: center; color: var(--muted); }

.panel-list-title {
  font-size: 1.0625rem;
  font-weight: 700;
  color: var(--cham);
  margin: 0;
  padding: 1rem 1.25rem 0.5rem;
}
.panel-empty,
.panel-hint {
  margin: 0;
  padding: 0.5rem 1.25rem 1.25rem;
  font-size: 0.875rem;
  color: var(--muted);
}
.queue {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 60vh;
  overflow-y: auto;
}
.queue-row {
  display: grid;
  grid-template-columns: 3.5rem 1fr auto;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  min-height: 52px;
  padding: 0.5rem 1.25rem;
  border: 0;
  border-top: 1px solid var(--line);
  background: none;
  text-align: left;
  color: var(--cham);
}
.queue-row:hover { background: var(--suong); }
.queue-row:focus-visible { outline: 2px solid var(--cua); outline-offset: -2px; }
.queue-num {
  font-family: var(--font-display);
  font-size: 1.25rem;
  line-height: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.queue-guest {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-weight: 600;
  font-size: 0.9375rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.queue-guest small { font-weight: 400; color: var(--muted); }
.queue-time {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--muted);
}
.queue-row.over .queue-num,
.queue-row.over .queue-time { color: var(--cua); }

/* ---------- Màn nhỏ ---------- */
@media (max-width: 1199.98px) {
  .pos-layout { grid-template-columns: minmax(0, 1fr) 300px; }
  .panel-main .btn i { display: none; }
}
@media (max-width: 991.98px) {
  .pos-layout { grid-template-columns: minmax(0, 1fr); }
  .panel { position: static; }
  .pos-actions { margin-left: 0; width: 100%; }
}
@media (max-width: 575.98px) {
  .pos-stats { gap: 1.25rem; }
  .pos-actions .btn:not(.btn-icon) { flex: 1; justify-content: center; white-space: nowrap; padding-inline: 0.5rem; }
  .pos-actions kbd { display: none; }
  .tiles,
  .board-loading { grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); }
  .tile { min-height: 112px; }
  .tile-num { font-size: 1.5rem; }
}

@media (prefers-reduced-motion: reduce) {
  .tile { transition: none; }
  .tile:not(:disabled):hover { transform: none; }
  .fuse-fill { transition: none; }
  .tile-skel { animation: none; }
}
</style>
