<template>
  <div :class="['kds-v', { dark: isDarkMode }]">
    <header class="adm-h">
      <div>
        <h1>Màn hình bếp</h1>
        <p>Phiếu cũ nhất lên đầu. Phiếu vàng sau 10 phút, đỏ sau 20 phút.</p>
      </div>
      <div class="acts">
        <div class="seg" role="group" aria-label="Lọc theo trạm">
          <button
            v-for="st in stations"
            :key="st.key"
            type="button"
            :class="{ on: activeStation === st.key }"
            :aria-pressed="activeStation === st.key"
            @click="activeStation = st.key"
          >
            {{ st.label }} · {{ totalStationOrders(st.key) }}
          </button>
        </div>
        <button type="button" class="ib" title="Phát thử chuông" aria-label="Phát thử chuông" @click="testChime">
          <i class="fa-solid fa-bell"></i>
        </button>
        <button
          type="button"
          class="ib"
          :title="isDarkMode ? 'Giao diện sáng' : 'Giao diện tối'"
          :aria-label="isDarkMode ? 'Giao diện sáng' : 'Giao diện tối'"
          :aria-pressed="isDarkMode"
          @click="toggleDarkMode"
        >
          <i :class="isDarkMode ? 'fa-solid fa-sun' : 'fa-solid fa-moon'"></i>
        </button>
        <button type="button" class="ib" title="Làm mới" aria-label="Làm mới" @click="fetchOrders()">
          <i class="fa-solid fa-rotate" :class="{ 'fa-spin': loading }"></i>
        </button>
      </div>
    </header>

    <div v-if="loading && !orders.length" class="t-empty">
      <span class="spinner-border spinner-border-sm"></span> Đang tải phiếu bếp…
    </div>

    <div v-else-if="tickets.length" class="kds">
      <article v-for="order in tickets" :key="order.id" :class="['tk', ageLevel(order)]">
        <header class="h">
          <span>
            <b>{{ tableNumbers(order) }}</b>
            <small>{{ order.orderCode }} · {{ order.status === "PENDING" ? "chờ nấu" : "đang nấu" }}</small>
          </span>
          <span class="age" title="Số phút đã chờ">{{ elapsed(order.createdAt) }} phút</span>
        </header>
        <ul>
          <li v-for="(item, idx) in getOrderItems(order)" :key="idx">
            <div class="it">
              <span>
                {{ item.dish?.name || "Món" }}
                <em v-if="item.notes">{{ item.notes }}</em>
              </span>
              <span class="text-end">
                <b>×{{ item.quantity }}</b>
                <span :class="['st d-block', item.dish?.station === 'BAR' ? 'rd' : 'ck']">{{
                  item.dish?.station === "BAR" ? "Bar" : "Bếp"
                }}</span>
              </span>
            </div>
          </li>
        </ul>
        <p v-if="order.notes" class="tk-note"><i class="fa-solid fa-circle-info"></i> {{ order.notes }}</p>
        <footer class="f">
          <button
            v-if="order.status === 'PENDING'"
            type="button"
            class="btn dark sm flex-fill"
            @click="advance(order, 'PREPARING')"
          >
            <i class="fa-solid fa-fire-burner"></i> Bắt đầu nấu
          </button>
          <button v-else type="button" class="btn pri sm flex-fill" @click="advance(order, 'SERVED')">
            <i class="fa-solid fa-check"></i> Xong, gọi phục vụ
          </button>
        </footer>
      </article>
    </div>

    <div v-else class="t-empty">
      <i class="fa-solid fa-kitchen-set"></i>
      <span
        ><b>{{ activeStation === "ALL" ? "Bếp đang trống." : "Trạm này không có phiếu." }}</b> Phiếu mới hiện ở đây ngay khi bàn
        gọi món.</span
      >
    </div>

    <section v-if="served.length" class="done">
      <h2>Vừa ra món</h2>
      <ul>
        <li v-for="order in served" :key="order.id">
          <i class="fa-solid fa-check"></i> <b>{{ tableNumbers(order) }}</b> · {{ order.orderCode }}
          <small>{{
            getOrderItems(order)
              .map((it) => `${it.dish?.name || "Món"} ×${it.quantity}`)
              .join(", ")
          }}</small>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from "vue";
import { orders as ordersApi, errorMessage } from "@/api";
import { onSocketEvent } from "../../services/socket";
import { toast } from "../../composables/useToast";
import soundHelper from "../../utils/soundHelper";

const orders = ref([]);
const loading = ref(false);
const isDarkMode = ref(localStorage.getItem("kds_dark_mode") === "true");
const activeStation = ref("ALL"); // ALL | KITCHEN | BAR
let offSocket = null;

const stations = [
  { key: "ALL", label: "Tất cả" },
  { key: "KITCHEN", label: "Bếp nấu" },
  { key: "BAR", label: "Quầy bar" },
];

// Đồng hồ để tuổi phiếu tự tăng mà không cần tải lại
const now = ref(Date.now());
const ticker = setInterval(() => (now.value = Date.now()), 30_000);

const getOrderItems = (order) => {
  if (!order.items) return [];
  if (activeStation.value === "ALL") return order.items;
  return order.items.filter((item) => {
    const station = item.dish?.station || "KITCHEN";
    return station === activeStation.value;
  });
};

const filterOrderByStation = (order) => {
  if (activeStation.value === "ALL") return true;
  return (order.items || []).some((item) => {
    const station = item.dish?.station || "KITCHEN";
    return station === activeStation.value;
  });
};

const totalStationOrders = (station) => {
  if (station === "ALL") return orders.value.length;
  return orders.value.filter((o) => (o.items || []).some((item) => (item.dish?.station || "KITCHEN") === station)).length;
};

const byAge = (a, b) => new Date(a.createdAt) - new Date(b.createdAt);
const tickets = computed(() =>
  orders.value
    .filter((o) => o.status === "PENDING" || o.status === "PREPARING")
    .filter(filterOrderByStation)
    .sort(byAge),
);
const served = computed(() =>
  orders.value
    .filter((o) => o.status === "SERVED")
    .filter(filterOrderByStation)
    .sort((a, b) => byAge(b, a))
    .slice(0, 8),
);

const tableNumbers = (order) => {
  const tables = order.diningSession?.tables || [];
  return tables.map((t) => t.tableNumber).join("+") || "Bàn";
};

const elapsed = (createdAt) => Math.max(0, Math.floor((now.value - new Date(createdAt).getTime()) / 60000));
const ageLevel = (order) => {
  const m = elapsed(order.createdAt);
  return m >= 20 ? "late" : m >= 10 ? "warm" : "";
};

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value;
  localStorage.setItem("kds_dark_mode", String(isDarkMode.value));
};

const testChime = () => {
  soundHelper.playKitchenChime();
  toast.info("Đã phát thử chuông bếp");
};

const fetchOrders = async (isFromSocket = false) => {
  if (!isFromSocket) loading.value = true;
  try {
    const list = await ordersApi.kitchen();
    const prevPendingCount = orders.value.filter((o) => o.status === "PENDING").length;
    orders.value = list || [];

    const newPendingCount = orders.value.filter((o) => o.status === "PENDING").length;
    if (isFromSocket && newPendingCount > prevPendingCount) {
      soundHelper.playKitchenChime();
      toast.info("Có phiếu gọi món mới");
    }
  } catch (err) {
    if (!isFromSocket) toast.error("Lỗi tải đơn bếp: " + err.message);
  } finally {
    loading.value = false;
  }
};

const advance = async (order, status) => {
  try {
    await ordersApi.updateStatus(order.id, status);
    toast.success(status === "PREPARING" ? `${order.orderCode}: bắt đầu nấu` : `${order.orderCode} xong, đã gọi phục vụ`);
    await fetchOrders();
  } catch (err) {
    toast.error(errorMessage(err) || "Lỗi chuyển trạng thái");
  }
};

onMounted(() => {
  fetchOrders();
  offSocket = onSocketEvent("orders:changed", () => fetchOrders(true));
});

onBeforeUnmount(() => {
  if (offSocket) offSocket();
  clearInterval(ticker);
});
</script>

<style scoped>
.tk .h b {
  font-size: 15px;
}
.tk .it {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 0;
  font-size: 14px;
}
.tk-note {
  margin: 0 14px 10px;
  padding: 8px 10px;
  border-radius: var(--r-sm);
  background: var(--nghe-l);
  color: var(--nghe-d);
  font-size: 12.5px;
  font-weight: 600;
}
.done {
  margin-top: 22px;
}
.done h2 {
  font-family: var(--fd);
  font-size: 19px;
  margin: 0 0 8px;
}
.done ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
}
.done li {
  font-size: 13.5px;
  color: var(--muc-2);
}
.done li i {
  color: var(--la);
}
.done small {
  display: block;
  color: var(--mut);
  margin-left: 20px;
}

/* Giao diện tối cho màn bếp treo tường */
.kds-v.dark {
  background: #1c130d;
  margin: -24px -26px -50px;
  padding: 24px 26px 50px;
  min-height: calc(100vh - 64px);
  color: #f3e7d3;
}
.kds-v.dark .adm-h h1,
.kds-v.dark .done h2 {
  color: #fff;
}
.kds-v.dark .adm-h p,
.kds-v.dark .done small {
  color: #bfae96;
}
.kds-v.dark .done li {
  color: #e8d9c2;
}
.kds-v.dark .tk {
  background: #2a1d14;
  border-color: #3d2c20;
}
.kds-v.dark .tk li {
  border-color: #3d2c20;
}
.kds-v.dark .tk .f {
  border-color: #3d2c20;
}
.kds-v.dark .t-empty {
  background: #2a1d14;
  border-color: #3d2c20;
  color: #bfae96;
}
</style>
