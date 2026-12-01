<template>
  <div
    class="modal d-block pos-backdrop"
    tabindex="-1"
    role="dialog"
    aria-modal="true"
    aria-labelledby="ds-title"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content pos-modal">
        <header class="pos-modal-head">
          <div>
            <h2 id="ds-title" class="sign pos-modal-title">Món của bàn {{ tableNumbers }}</h2>
            <p class="pos-modal-sub">
              <template v-if="!loading && orders.length"
                >{{ orders.length }} lượt gọi, {{ dishCount }} món, tạm tính {{ money(grandTotal) }}</template
              >
              <template v-else>{{ session.customerName || "Khách tại quán" }}</template>
            </p>
          </div>
          <button type="button" class="btn-close" aria-label="Đóng" @click="$emit('close')"></button>
        </header>

        <div class="pos-modal-body pos-modal-scroll">
          <div v-if="loading" class="text-center py-5">
            <span class="spinner-border text-secondary" aria-hidden="true"></span>
            <span class="visually-hidden">Đang tải món</span>
          </div>

          <div v-else-if="orders.length === 0" class="pos-empty">
            Bàn này chưa gọi món nào. Đóng hộp này và bấm Gọi món để mở phiếu đầu tiên.
          </div>

          <template v-else>
            <ul class="tally" aria-label="Tình trạng bếp">
              <li v-for="s in statusList" :key="s.key" :class="`st-${s.key}`">
                <strong>{{ tally[s.key] || 0 }}</strong> {{ s.label.toLowerCase() }}
              </li>
            </ul>

            <ol class="tickets">
              <li v-for="(ord, i) in orders" :key="ord.id" class="ticket" :class="`st-${ord.status}`">
                <div class="ticket-head">
                  <div>
                    <span class="ticket-round">Lượt {{ i + 1 }}</span>
                    <span class="ticket-meta">{{ timeOf(ord.createdAt) }}, mã {{ ord.orderCode }}</span>
                  </div>
                  <span class="status">{{ dishStatusText(ord.status) }}</span>
                </div>
                <ul class="lines">
                  <li v-for="(item, idx) in ord.items" :key="idx">
                    <span class="qty">{{ item.quantity }}</span>
                    <span class="name">{{ item.dish?.name || "Món ăn" }}</span>
                    <span class="amt">{{ money(lineTotal(item)) }}</span>
                  </li>
                </ul>
                <p v-if="ord.notes" class="ticket-note">
                  <i class="fa-regular fa-note-sticky me-1" aria-hidden="true"></i>{{ ord.notes }}
                </p>
              </li>
            </ol>
          </template>
        </div>

        <footer class="pos-modal-foot single">
          <button type="button" class="btn btn-outline-dark" @click="$emit('close')">Đóng</button>
        </footer>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  session: {
    type: Object,
    required: true,
  },
  orders: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["close"]);

const statusList = [
  { key: "PENDING", label: "Chờ chế biến" },
  { key: "PREPARING", label: "Đang nấu" },
  { key: "SERVED", label: "Đã ra món" },
];

const tableNumbers = computed(() => {
  const tables = props.session?.tables || [];
  return (
    tables
      .filter(Boolean)
      .map((t) => t.tableNumber || t)
      .join(" + ") || "?"
  );
});

const lineTotal = (item) => (item.dish?.price || item.price || 0) * (item.quantity || 0);

const grandTotal = computed(() =>
  props.orders.reduce((sum, o) => sum + (o.items || []).reduce((s, it) => s + lineTotal(it), 0), 0),
);

const dishCount = computed(() =>
  props.orders.reduce((sum, o) => sum + (o.items || []).reduce((s, it) => s + (it.quantity || 0), 0), 0),
);

const tally = computed(() => {
  const out = {};
  for (const o of props.orders) out[o.status] = (out[o.status] || 0) + 1;
  return out;
});

const dishStatusText = (status) => statusList.find((s) => s.key === status)?.label || status;

const money = (n) => `${Number(n || 0).toLocaleString("vi-VN")}đ`;

const timeOf = (d) => (d ? new Date(d).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "");
</script>

<style scoped>
.st-PENDING {
  --st: #b7791f;
  --st-bg: #fdf6e7;
}
.st-PREPARING {
  --st: var(--cua);
  --st-bg: var(--cua-soft);
}
.st-SERVED {
  --st: #2f7a4f;
  --st-bg: #e9f4ee;
}

.tally {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  list-style: none;
  padding: 0;
  margin: 0 0 1rem;
}
.tally li {
  padding: 0.3rem 0.8rem;
  border-radius: 999px;
  background: var(--st-bg);
  color: var(--st);
  font-size: 0.875rem;
  font-weight: 600;
}

.tickets {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.75rem;
}
.ticket {
  background: #fff;
  border: 1px solid var(--line);
  border-left: 6px solid var(--st, var(--line));
  border-radius: var(--r-sm);
  padding: 0.75rem 1rem;
}
.ticket-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
  padding-bottom: 0.5rem;
  margin-bottom: 0.4rem;
  border-bottom: 1px dashed var(--line);
}
.ticket-round {
  font-weight: 700;
  color: var(--cham);
  margin-right: 0.5rem;
}
.ticket-meta {
  font-size: 0.8125rem;
  color: var(--muted);
}
.status {
  flex-shrink: 0;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  background: var(--st, var(--muted));
  color: #fff;
  font-size: 0.8125rem;
  font-weight: 700;
}
.lines {
  list-style: none;
  padding: 0;
  margin: 0;
}
.lines li {
  display: grid;
  grid-template-columns: 2.25rem 1fr auto;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.3rem 0;
}
.qty {
  font-family: var(--font-display);
  font-size: 1.125rem;
  color: var(--cua);
  font-variant-numeric: tabular-nums;
}
.name {
  color: var(--cham);
  font-weight: 500;
}
.amt {
  font-variant-numeric: tabular-nums;
  color: var(--cham);
  font-weight: 600;
}
.ticket-note {
  margin: 0.4rem 0 0;
  font-size: 0.875rem;
  color: #8a5a12;
}
</style>
