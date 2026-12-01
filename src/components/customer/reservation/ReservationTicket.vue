<template>
  <aside class="ticket" :aria-label="isEnglish ? 'Your booking so far' : 'Phiếu đặt bàn của bạn'">
    <div class="ticket-head">
      <p class="ticket-title">{{ isEnglish ? "Booking slip" : "Phiếu đặt bàn" }}</p>
      <p class="ticket-type">{{ typeLabel }}</p>
    </div>

    <dl class="ticket-rows">
      <div class="ticket-row">
        <dt>{{ isEnglish ? "Name" : "Người đặt" }}</dt>
        <dd :class="{ empty: !form.customerName }">{{ form.customerName || (isEnglish ? "Not filled in" : "Chưa điền") }}</dd>
      </div>
      <div class="ticket-row">
        <dt>{{ isEnglish ? "Guests" : "Số khách" }}</dt>
        <dd>{{ form.guestsCount }} {{ isEnglish ? "people" : "người" }}</dd>
      </div>
      <div class="ticket-row">
        <dt>{{ isEnglish ? "Arrival" : "Giờ đến" }}</dt>
        <dd :class="{ empty: !arrival }">{{ arrival || (isEnglish ? "Not chosen" : "Chưa chọn") }}</dd>
      </div>
      <div class="ticket-row">
        <dt>{{ isEnglish ? "Table" : "Bàn" }}</dt>
        <dd :class="{ empty: !table }">
          <template v-if="table">
            {{ isEnglish ? "Table" : "Bàn" }} {{ table.tableNumber
            }}<span v-if="table.area?.name" class="ticket-sub">, {{ table.area.name }}</span>
          </template>
          <template v-else>{{ isEnglish ? "Not chosen" : "Chưa chọn" }}</template>
        </dd>
      </div>
    </dl>

    <div class="ticket-cut" aria-hidden="true"></div>

    <div class="ticket-dishes">
      <p class="ticket-label">{{ isEnglish ? "Pre-ordered dishes" : "Món đặt trước" }}</p>
      <ul v-if="items.length" class="dish-lines">
        <li v-for="item in items" :key="item.dish.id">
          <span class="qty">{{ item.quantity }}×</span>
          <span class="name">{{ item.dish.name }}</span>
          <span class="amt">{{ money(item.dish.price * item.quantity) }}</span>
        </li>
      </ul>
      <p v-else class="ticket-none">
        {{ isEnglish ? "None yet. You can also order at the table." : "Chưa có. Bạn cũng có thể gọi món tại bàn." }}
      </p>
    </div>

    <div class="ticket-total">
      <span>{{ isEnglish ? "Estimated deposit" : "Tiền cọc dự kiến" }}</span>
      <strong>{{ money(deposit) }}</strong>
    </div>
    <p class="ticket-note">
      {{
        deposit > 0
          ? isEnglish
            ? "Deducted in full from your bill."
            : "Trừ hết vào hóa đơn khi bạn thanh toán."
          : isEnglish
            ? "No deposit for parties under 4 without pre-orders."
            : "Không cần cọc với nhóm dưới 4 người và không đặt món trước."
      }}
    </p>
  </aside>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  form: { type: Object, required: true },
  table: { type: Object, default: null },
  items: { type: Array, default: () => [] },
  deposit: { type: Number, default: 0 },
  isEnglish: { type: Boolean, default: false },
});

const money = (v) => `${Number(v || 0).toLocaleString("vi-VN")}đ`;

const typeLabel = computed(() => {
  if (props.form.type === "EVENT") {
    const h = props.form.durationMinutes / 60;
    return props.isEnglish ? `Party, ${h} hours` : `Đặt tiệc, ${h} tiếng`;
  }
  return props.isEnglish ? "Dining, 2 hours" : "Dùng bữa, 2 tiếng";
});

const arrival = computed(() => {
  if (!props.form.startAt) return "";
  const d = new Date(props.form.startAt);
  if (Number.isNaN(d.getTime())) return "";
  const time = d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  const date = d.toLocaleDateString(props.isEnglish ? "en-GB" : "vi-VN", { weekday: "short", day: "2-digit", month: "2-digit" });
  return `${time}, ${date}`;
});
</script>

<style scoped>
.ticket {
  position: relative;
  background: var(--vo-so);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-1);
  border-top: 6px solid var(--cua);
  padding: 1.25rem 1.35rem 1.35rem;
}
.ticket-head {
  margin-bottom: 0.9rem;
}
.ticket-title {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.5rem;
  line-height: 1;
  color: var(--cua);
  margin: 0 0 0.3rem;
}
.ticket-type {
  margin: 0;
  font-size: 0.875rem;
  color: var(--muted);
}

.ticket-rows {
  margin: 0;
}
.ticket-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--line);
  font-size: 0.9375rem;
}
.ticket-row:last-child {
  border-bottom: 0;
}
.ticket-row dt {
  font-weight: 500;
  color: var(--muted);
}
.ticket-row dd {
  margin: 0;
  font-weight: 600;
  color: var(--cham);
  text-align: right;
}
.ticket-row dd.empty {
  font-weight: 400;
  color: #8a93a3;
  font-style: italic;
}
.ticket-sub {
  font-weight: 400;
  color: var(--muted);
}

/* Đường xé của phiếu */
.ticket-cut {
  position: relative;
  height: 0;
  border-top: 2px dashed var(--line);
  margin: 0.9rem -1.35rem;
}
.ticket-cut::before,
.ticket-cut::after {
  content: "";
  position: absolute;
  top: -10px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--suong);
}
.ticket-cut::before {
  left: -9px;
}
.ticket-cut::after {
  right: -9px;
}

.ticket-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--muted);
  margin: 0 0 0.4rem;
}
.dish-lines {
  list-style: none;
  padding: 0;
  margin: 0 0 0.75rem;
  display: grid;
  gap: 0.3rem;
  font-size: 0.9rem;
  max-height: 180px;
  overflow-y: auto;
}
.dish-lines li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.5rem;
}
.dish-lines .qty {
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.dish-lines .name {
  color: var(--cham);
  min-width: 0;
}
.dish-lines .amt {
  font-variant-numeric: tabular-nums;
  color: var(--cham);
}
.ticket-none {
  font-size: 0.875rem;
  color: #8a93a3;
  margin: 0 0 0.75rem;
}

.ticket-total {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0 0.75rem;
  align-items: baseline;
  padding-top: 0.75rem;
  border-top: 2px solid var(--cham);
}
.ticket-total span {
  font-weight: 600;
  color: var(--cham);
  white-space: nowrap;
}
.ticket-total strong {
  font-size: 1.375rem;
  white-space: nowrap;
  color: var(--cua);
  font-variant-numeric: tabular-nums;
}
.ticket-note {
  font-size: 0.8125rem;
  color: var(--muted);
  margin: 0.35rem 0 0;
}
</style>
