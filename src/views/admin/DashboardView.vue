<template>
  <div>
    <header class="adm-h">
      <div>
        <h1>{{ isEn ? "Overview" : "Tổng quan" }}</h1>
        <p>{{ rangeLabel }}</p>
      </div>
      <div class="acts">
        <div class="seg" role="group" :aria-label="isEn ? 'Time range' : 'Khoảng thời gian'">
          <button
            v-for="p in presets"
            :key="p.key"
            type="button"
            :class="{ on: activePreset === p.key }"
            :aria-pressed="activePreset === p.key"
            @click="setPreset(p.key)"
          >
            {{ isEn ? p.en : p.vi }}
          </button>
        </div>
        <div class="range">
          <input v-model="startDate" type="date" :aria-label="isEn ? 'From' : 'Từ ngày'" @change="onCustomDate" />
          <span aria-hidden="true">→</span>
          <input v-model="endDate" type="date" :aria-label="isEn ? 'To' : 'Đến ngày'" @change="onCustomDate" />
        </div>
        <button type="button" class="btn ghost sm" :disabled="loading" @click="fetchData">
          <i class="fa-solid fa-rotate" :class="{ 'fa-spin': loading }"></i> {{ isEn ? "Refresh" : "Làm mới" }}
        </button>
        <button type="button" class="btn dark sm" @click="exportCsv">
          <i class="fa-solid fa-download"></i> {{ isEn ? "Export Excel" : "Xuất Excel" }}
        </button>
      </div>
    </header>

    <div class="kpis" :aria-busy="loading">
      <div class="kpi">
        <small><i class="fa-solid fa-wallet"></i> {{ isEn ? "Revenue" : "Doanh thu" }}</small>
        <b class="num">{{ money(kpis.totalRevenue) }}</b>
        <span class="d">{{ isEn ? "from paid invoices" : "từ hóa đơn đã thu" }}</span>
      </div>
      <div class="kpi">
        <small><i class="fa-regular fa-calendar"></i> {{ isEn ? "Bookings" : "Lượt đặt bàn" }}</small>
        <b class="num">{{ kpis.reservationsCount || 0 }}</b>
        <span :class="['d', { dn: resStatusCount('CANCELLED') > 0 }]">
          {{ resStatusCount("CANCELLED") }} {{ isEn ? "cancelled" : "đã hủy" }}
        </span>
      </div>
      <div class="kpi">
        <small><i class="fa-solid fa-utensils"></i> {{ isEn ? "Tables in use" : "Bàn đang có khách" }}</small>
        <b class="num">{{ kpis.occupiedTables || 0 }}</b>
        <span class="d">{{ isEn ? "right now" : "ngay lúc này" }}</span>
      </div>
      <div class="kpi">
        <small><i class="fa-solid fa-chart-pie"></i> {{ isEn ? "Occupancy" : "Tỷ lệ lấp bàn" }}</small>
        <b class="num">{{ kpis.occupancyRate || "0%" }}</b>
        <span class="d">{{ isEn ? "of all tables" : "trên tổng số bàn" }}</span>
      </div>
    </div>

    <section class="box mb-3" aria-labelledby="pk-h">
      <div class="pk-head">
        <div>
          <h4 id="pk-h">{{ isEn ? "Guests by hour" : "Nhịp khách theo giờ" }}</h4>
          <p class="small muted mb-0">
            {{ isEn ? "Payments per hour slot" : "Số lượt thanh toán theo từng khung giờ" }}
          </p>
        </div>
        <p v-if="peakSlot" class="pk-top mb-0">
          <b>{{ peakSlot.hour }}h</b> {{ isEn ? "busiest" : "đông nhất" }}
          <small>{{ peakSlot.orderCount }} {{ isEn ? "payments" : "lượt" }} · {{ money(peakSlot.revenue) }}</small>
        </p>
      </div>

      <div
        v-if="hasPeakData"
        class="chart"
        role="img"
        :aria-label="isEn ? 'Payments per hour' : 'Biểu đồ lượt thanh toán theo giờ'"
      >
        <div v-for="slot in peakHoursData" :key="slot.hour" :title="slotTitle(slot)">
          <i :class="{ b: !isPeakHour(slot.hour) }" :style="{ height: barPct(slot.orderCount) + '%' }"></i>
          <span>{{ slot.hour }}</span>
        </div>
      </div>
      <div v-else class="q-empty">
        <i class="fa-regular fa-clock"></i>
        <span>{{ isEn ? "No payments in this range yet." : "Chưa có lượt thanh toán nào trong khoảng này." }}</span>
      </div>

      <div class="pk-lg small muted">
        <span><i class="c"></i>{{ isEn ? "Peak hours (11–13h, 18–21h)" : "Giờ cao điểm (11–13h, 18–21h)" }}</span>
        <span><i class="f"></i>{{ isEn ? "Other hours" : "Giờ thường" }}</span>
      </div>
    </section>

    <div class="g2">
      <div class="box">
        <h4>
          {{ isEn ? "Needs attention" : "Cần xử lý" }}
          <span v-if="queue.length" class="pill-n">{{ queue.length }}</span>
        </h4>
        <ul v-if="queue.length" class="q">
          <li v-for="item in queue" :key="item.key">
            <span class="qi"><i :class="item.icon"></i></span>
            <span>
              <b>{{ item.title }}</b>
              <small>{{ item.sub }}</small>
            </span>
            <router-link :to="item.to" class="btn ghost sm">{{ item.cta }}</router-link>
          </li>
        </ul>
        <div v-else class="q-empty">
          <i class="fa-solid fa-circle-check"></i>
          <span
            ><b>{{ isEn ? "All clear." : "Đã xử lý hết." }}</b>
            {{ isEn ? "New items show up here." : "Việc mới sẽ hiện ở đây khi có." }}</span
          >
        </div>

        <h4 class="mt-4">{{ isEn ? "Bookings by status" : "Đặt bàn theo trạng thái" }}</h4>
        <div class="sts">
          <span v-for="s in resStatuses" :key="s.id" :class="['stat', s.c]">
            {{ isEn ? s.en : s.vi }} · {{ resStatusCount(s.id) }}
          </span>
        </div>
        <h4 class="mt-4">{{ isEn ? "Dishes by status" : "Món theo trạng thái" }}</h4>
        <div class="sts">
          <span v-for="s in orderStatuses" :key="s.id" :class="['stat', s.c]">
            {{ isEn ? s.en : s.vi }} · {{ orderStatusCount(s.id) }}
          </span>
        </div>
      </div>

      <div class="box">
        <h4>{{ isEn ? "Best sellers" : "Món bán chạy" }}</h4>
        <ol v-if="topDishes.length" class="top">
          <li v-for="(item, idx) in topDishes" :key="idx">
            <b class="rk">{{ idx + 1 }}</b>
            <span class="nm"
              >{{ item.name || item.dishName }}<small>{{ money(item.totalRevenue) }}</small></span
            >
            <span class="num qty">{{ item.totalQuantity }} {{ isEn ? "sold" : "suất" }}</span>
          </li>
        </ol>
        <p v-else class="small muted mb-0">{{ isEn ? "No dishes sold in this range." : "Chưa bán món nào trong khoảng này." }}</p>
      </div>
    </div>

    <div class="g2e mt-3">
      <div class="box">
        <h4>{{ isEn ? "Deposits" : "Tiền cọc" }}</h4>
        <div class="dep">
          <div>
            <small>{{ isEn ? "Collected" : "Đã thu" }}</small>
            <b class="num g">{{ money(depositStats.collected) }}</b>
          </div>
          <div>
            <small>{{ isEn ? "Awaiting" : "Chờ thu" }}</small>
            <b class="num y">{{ money(depositStats.pending) }}</b>
          </div>
        </div>
      </div>
      <div class="box">
        <h4>{{ isEn ? "Revenue by payment method" : "Doanh thu theo phương thức" }}</h4>
        <div v-if="paymentBreakdown.length" class="pm">
          <div class="donut" :style="{ background: donutBg }" aria-hidden="true"></div>
          <div class="pm-lg">
            <div v-for="(pm, i) in paymentBreakdown" :key="pm.id" class="lg-row">
              <i :style="{ background: pmColors[i % pmColors.length] }"></i>
              <span
                >{{ pmLabel(pm.id) }} <small class="muted">· {{ pm.count }} {{ isEn ? "invoices" : "hóa đơn" }}</small></span
              >
              <b class="num ms-auto">{{ money(pm.total) }}</b>
            </div>
          </div>
        </div>
        <p v-else class="small muted mb-0">{{ isEn ? "No payments in this range." : "Chưa có thanh toán trong khoảng này." }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { connectSocket } from "../../services/socket";
import { dashboard } from "@/api";
import { useLangStore } from "../../stores/langStore";
import { useAuthStore } from "../../stores/authStore";
import { toast } from "../../composables/useToast";

const langStore = useLangStore();
const authStore = useAuthStore();
const isEn = computed(() => langStore.isEnglish);

const loading = ref(false);
const kpis = ref({});
const topDishes = ref([]);
const paymentBreakdown = ref([]);
const reservationStatusCounts = ref([]);
const orderStatusCounts = ref([]);
const peakHoursData = ref([]);
const depositStats = ref({ collected: 0, pending: 0 });

const activePreset = ref("today");
const startDate = ref("");
const endDate = ref("");

const presets = [
  { key: "today", vi: "Hôm nay", en: "Today" },
  { key: "7days", vi: "7 ngày", en: "7 days" },
  { key: "thisMonth", vi: "Tháng này", en: "This month" },
];

const resStatuses = [
  { id: "PENDING", vi: "Chờ xác nhận", en: "Pending", c: "y" },
  { id: "CONFIRMED", vi: "Đã xác nhận", en: "Confirmed", c: "b" },
  { id: "ARRIVED", vi: "Đã vào bàn", en: "Seated", c: "g" },
  { id: "COMPLETED", vi: "Đã thanh toán", en: "Paid", c: "" },
  { id: "CANCELLED", vi: "Đã hủy", en: "Cancelled", c: "r" },
];
const orderStatuses = [
  { id: "PENDING", vi: "Chờ bếp", en: "Waiting", c: "y" },
  { id: "PREPARING", vi: "Đang nấu", en: "Cooking", c: "r" },
  { id: "SERVED", vi: "Đã ra món", en: "Served", c: "g" },
];

const pmColors = ["var(--son)", "var(--nghe)", "var(--la)", "var(--bac)", "var(--gom)"];
const pmNames = {
  CASH: { vi: "Tiền mặt", en: "Cash" },
  BANK_TRANSFER: { vi: "Chuyển khoản", en: "Bank transfer" },
  CARD: { vi: "Thẻ", en: "Card" },
  VNPAY: { vi: "VNPay", en: "VNPay" },
  MOMO: { vi: "MoMo", en: "MoMo" },
};
const pmLabel = (id) => pmNames[id]?.[isEn.value ? "en" : "vi"] || id;

const money = (v) => `${Number(v || 0).toLocaleString("vi-VN")}đ`;
const resStatusCount = (status) => reservationStatusCounts.value.find((s) => s.id === status)?.count || 0;
const orderStatusCount = (status) => orderStatusCounts.value.find((s) => s.id === status)?.count || 0;
const isPeakHour = (hour) => (hour >= 11 && hour <= 13) || (hour >= 18 && hour <= 21);

const maxCount = computed(() => Math.max(1, ...peakHoursData.value.map((p) => p.orderCount || 0)));
const barPct = (count) => (count > 0 ? Math.max(6, Math.round((count / maxCount.value) * 100)) : 1);
const hasPeakData = computed(() => peakHoursData.value.some((p) => p.orderCount > 0));
const peakSlot = computed(() => {
  if (!hasPeakData.value) return null;
  return peakHoursData.value.reduce((a, b) => ((b.orderCount || 0) > (a.orderCount || 0) ? b : a));
});
const slotTitle = (slot) => `${slot.hour}h: ${slot.orderCount} ${isEn.value ? "payments" : "lượt"} · ${money(slot.revenue)}`;

const donutBg = computed(() => {
  const total = paymentBreakdown.value.reduce((s, p) => s + (p.total || 0), 0);
  if (!total) return "var(--do)";
  let acc = 0;
  const stops = paymentBreakdown.value.map((p, i) => {
    const from = (acc / total) * 100;
    acc += p.total || 0;
    const to = (acc / total) * 100;
    return `${pmColors[i % pmColors.length]} ${from}% ${to}%`;
  });
  return `conic-gradient(${stops.join(", ")})`;
});

// Việc cần làm ngay, tính từ số liệu thật của kỳ đang xem
const queue = computed(() => {
  const list = [];
  const pendingRes = resStatusCount("PENDING");
  const waitingDish = orderStatusCount("PENDING");
  const cooking = orderStatusCount("PREPARING");
  if (pendingRes)
    list.push({
      key: "res",
      icon: "fa-regular fa-calendar",
      title: isEn.value ? `${pendingRes} bookings to confirm` : `${pendingRes} đơn đặt bàn chờ xác nhận`,
      sub: isEn.value ? "Call or confirm so guests get their table" : "Gọi hoặc xác nhận để giữ bàn cho khách",
      to: "/admin/reservations",
      cta: isEn.value ? "Open" : "Xem",
    });
  if (waitingDish + cooking)
    list.push({
      key: "kds",
      icon: "fa-solid fa-fire-burner",
      title: isEn.value ? `${waitingDish + cooking} dishes in the kitchen` : `${waitingDish + cooking} món đang ở bếp`,
      sub: isEn.value ? `${waitingDish} waiting, ${cooking} cooking` : `${waitingDish} chờ nấu, ${cooking} đang nấu`,
      to: "/admin/kitchen",
      cta: isEn.value ? "Kitchen" : "Màn bếp",
    });
  if (depositStats.value.pending > 0)
    list.push({
      key: "dep",
      icon: "fa-solid fa-money-bill-wave",
      title: isEn.value
        ? `${money(depositStats.value.pending)} deposits awaiting`
        : `${money(depositStats.value.pending)} tiền cọc chờ thu`,
      sub: isEn.value ? "Check bank transfers against bookings" : "Đối chiếu chuyển khoản với đơn đặt bàn",
      to: "/admin/reservations",
      cta: isEn.value ? "Check" : "Đối chiếu",
    });
  return list;
});

const fmtDay = (s) => (s ? s.split("-").reverse().join("/") : "");
const rangeLabel = computed(() => {
  const p = presets.find((x) => x.key === activePreset.value);
  const span =
    startDate.value === endDate.value ? fmtDay(startDate.value) : `${fmtDay(startDate.value)} – ${fmtDay(endDate.value)}`;
  return p ? `${isEn.value ? p.en : p.vi} · ${span}` : span;
});

const formatDateString = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const setPreset = (preset) => {
  activePreset.value = preset;
  const now = new Date();
  endDate.value = formatDateString(now);
  if (preset === "today") {
    startDate.value = formatDateString(now);
  } else if (preset === "7days") {
    const past7 = new Date();
    past7.setDate(now.getDate() - 6);
    startDate.value = formatDateString(past7);
  } else if (preset === "thisMonth") {
    startDate.value = formatDateString(new Date(now.getFullYear(), now.getMonth(), 1));
  }
  fetchData();
};

const onCustomDate = () => {
  activePreset.value = "custom";
  fetchData();
};

const rangeParams = () => {
  const params = {};
  if (startDate.value) params.startDate = startDate.value;
  if (endDate.value) params.endDate = endDate.value;
  return params;
};

const fetchData = async () => {
  const role = authStore.user?.role;
  if (role !== "admin" && role !== "manager") return;
  loading.value = true;
  try {
    const { stats: data } = await dashboard.stats(rangeParams());
    kpis.value = {
      totalRevenue: data.totalRevenue || 0,
      occupancyRate: data.tablesOverview?.occupancyRate || "0%",
      reservationsCount: data.reservationsCount || 0,
      occupiedTables: data.tablesOverview?.occupiedTables || 0,
    };
    topDishes.value = data.topDishes || [];
    paymentBreakdown.value = data.paymentMethodBreakdown || [];
    reservationStatusCounts.value = data.reservationStatusCounts || [];
    orderStatusCounts.value = data.orderStatusCounts || [];
    peakHoursData.value = data.peakHours || [];
    depositStats.value = data.depositStats || { collected: 0, pending: 0 };
  } catch (err) {
    console.error("Lỗi lấy dữ liệu tổng quan:", err);
    toast.error(isEn.value ? "Could not load the report." : "Không tải được số liệu báo cáo.");
  } finally {
    loading.value = false;
  }
};

const exportCsv = async () => {
  try {
    const file = await dashboard.exportInvoices(rangeParams());
    const blob = new Blob([file], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Bao_Cao_Doanh_Thu_3Mien_${startDate.value || "all"}_den_${endDate.value || "today"}.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    toast.success(isEn.value ? "Revenue report exported." : "Đã xuất báo cáo doanh thu (.xlsx).");
  } catch (err) {
    console.error("Lỗi xuất Excel:", err);
    toast.error(isEn.value ? "Could not export the report." : "Không xuất được file báo cáo.");
  }
};

const SOCKET_EVENTS = ["orders:changed", "invoices:changed", "reservations:changed"];
let socket = null;
const onChanged = () => fetchData();

onMounted(() => {
  setPreset("today");
  socket = connectSocket();
  SOCKET_EVENTS.forEach((e) => socket?.on(e, onChanged));
});

onBeforeUnmount(() => {
  SOCKET_EVENTS.forEach((e) => socket?.off(e, onChanged));
});
</script>

<style scoped>
.range {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--mut);
}
.range input {
  height: 34px;
  padding: 0 10px;
  border: 1.5px solid var(--line);
  border-radius: 20px;
  background: #fff;
  font-size: 13px;
  color: var(--muc);
}
.muted {
  color: var(--mut);
}
.pk-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
}
.pk-head h4 {
  margin-bottom: 2px;
}
.pk-top {
  text-align: right;
  font-size: 13px;
  color: var(--mut);
}
.pk-top b {
  font-family: var(--fd);
  font-size: 24px;
  color: var(--son);
}
.pk-top small {
  display: block;
}
.pk-lg {
  display: flex;
  gap: 18px;
  margin-top: 10px;
}
.pk-lg i {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  margin-right: 6px;
  vertical-align: -1px;
}
.pk-lg .c {
  background: var(--son);
}
.pk-lg .f {
  background: var(--nghe);
}
.sts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.top {
  list-style: none;
  margin: 0;
  padding: 0;
}
.top li {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-top: 1px dashed var(--line);
}
.top li:first-child {
  border-top: 0;
  padding-top: 2px;
}
.rk {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--do);
  font-family: var(--fd);
  font-size: 14px;
}
.top li:first-child .rk {
  background: var(--son);
  color: #fff;
}
.nm {
  font-weight: 600;
  font-size: 14px;
  min-width: 0;
}
.nm small {
  display: block;
  font-weight: 400;
  font-size: 12.5px;
  color: var(--mut);
}
.qty {
  font-size: 13px;
  font-weight: 700;
  color: var(--muc-2);
}
.dep {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.dep > div {
  padding: 14px 16px;
  border-radius: var(--r-sm);
  background: var(--gao);
}
.dep small {
  display: block;
  font-size: 12.5px;
  color: var(--mut);
}
.dep b {
  font-family: var(--fd);
  font-size: 24px;
}
.dep .g {
  color: var(--la);
}
.dep .y {
  color: var(--nghe-d);
}
.pm {
  display: flex;
  gap: 22px;
  align-items: center;
  flex-wrap: wrap;
}
.pm-lg {
  flex: 1;
  min-width: 200px;
}
</style>
