<template>
  <aside class="box sum" :aria-label="isEnglish ? 'Your booking so far' : 'Phiếu đặt bàn của bạn'">
    <span class="kick">{{ isEnglish ? "Your table" : "Bàn của bạn" }}</span>
    <p class="ty">{{ typeLabel }}</p>

    <div class="r">
      <span>{{ isEnglish ? "Name" : "Người đặt" }}</span>
      <b :class="{ nil: !form.customerName }">{{ form.customerName || (isEnglish ? "Not filled in" : "Chưa điền") }}</b>
    </div>
    <div class="r">
      <span>{{ isEnglish ? "Guests" : "Số khách" }}</span>
      <b>{{ form.guestsCount }} {{ isEnglish ? "people" : "người" }}</b>
    </div>
    <div class="r">
      <span>{{ isEnglish ? "Arrival" : "Giờ đến" }}</span>
      <b :class="{ nil: !arrival }">{{ arrival || (isEnglish ? "Not chosen" : "Chưa chọn") }}</b>
    </div>
    <div class="r">
      <span>{{ isEnglish ? "Table" : "Bàn" }}</span>
      <b :class="{ nil: !table }">
        <template v-if="table">
          {{ table.tableNumber }}<small v-if="table.area?.name"> · {{ table.area.name }}</small>
        </template>
        <template v-else>{{ isEnglish ? "Not chosen" : "Chưa chọn" }}</template>
      </b>
    </div>

    <p class="lb">{{ isEnglish ? "Pre-ordered dishes" : "Món đặt trước" }}</p>
    <ul v-if="items.length" class="dl">
      <li v-for="item in items" :key="item.dish.id">
        <span class="q">{{ item.quantity }}×</span>
        <span class="n">{{ item.dish.name }}</span>
        <span class="a">{{ money(item.dish.price * item.quantity) }}</span>
      </li>
    </ul>
    <p v-else class="small muted none">
      {{ isEnglish ? "None yet. You can also order at the table." : "Chưa có. Bạn cũng có thể gọi món tại bàn." }}
    </p>

    <div class="r t">
      <span>{{ isEnglish ? "Estimated deposit" : "Tiền cọc dự kiến" }}</span>
      <b v-if="deposit > 0">{{ money(deposit) }}</b>
      <b v-else class="free">{{ isEnglish ? "None needed" : "Không cần cọc" }}</b>
    </div>
    <p class="small muted note">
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
.sum {
  margin: 0;
}
.ty {
  font-family: var(--fd);
  font-size: 22px;
  margin: 2px 0 10px;
}
.r b {
  text-align: right;
}
.qn .sum .t b.free {
  font-family: var(--f);
  font-size: 15px;
  color: var(--la);
}
.r b.nil {
  font-weight: 400;
  font-style: italic;
  color: var(--mut);
}
.r small {
  font-weight: 400;
  color: var(--mut);
}
.lb {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--mut);
  margin: 14px 0 6px;
}
.dl {
  list-style: none;
  padding: 0;
  margin: 0 0 8px;
  display: grid;
  gap: 4px;
  font-size: 14px;
  max-height: 180px;
  overflow-y: auto;
}
.dl li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 8px;
}
.q,
.a {
  font-variant-numeric: tabular-nums;
}
.q {
  color: var(--mut);
}
.none {
  margin: 0 0 8px;
}
.note {
  margin: 8px 0 0;
}
</style>
