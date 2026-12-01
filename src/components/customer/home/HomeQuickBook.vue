<template>
  <div class="container qb">
    <form :aria-label="isEn ? 'Quick booking' : 'Đặt bàn nhanh'" @submit.prevent="quickBook">
      <label>
        <span><i class="fa-regular fa-calendar"></i> {{ isEn ? "Day" : "Ngày" }}</span>
        <select v-model="qb.day">
          <option v-for="d in days" :key="d.value" :value="d.value">{{ d.label }}</option>
        </select>
      </label>
      <label>
        <span><i class="fa-regular fa-clock"></i> {{ isEn ? "Time" : "Giờ" }}</span>
        <select v-model="qb.time">
          <option v-for="t in times" :key="t" :value="t">{{ t }}</option>
        </select>
      </label>
      <label>
        <span><i class="fa-solid fa-user-group"></i> {{ isEn ? "Guests" : "Số khách" }}</span>
        <select v-model.number="qb.guests">
          <option v-for="n in 12" :key="n" :value="n">{{ n }} {{ isEn ? (n > 1 ? "guests" : "guest") : "người" }}</option>
        </select>
      </label>
      <button type="submit" class="btn btn-danger">{{ isEn ? "Find a table" : "Tìm bàn trống" }}</button>
      <p class="hint">
        <i class="fa-solid fa-circle-info"></i>
        {{
          isEn
            ? "Parties larger than 12, please call 1900 1234 so we can join tables for you."
            : "Nhóm trên 12 khách xin gọi 1900 1234 để nhà hàng ghép bàn sẵn."
        }}
      </p>
    </form>
  </div>
</template>

<script setup>
import { computed, reactive } from "vue";
import { useRouter } from "vue-router";
import { useLangStore } from "@/stores/langStore";

const router = useRouter();
const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

const DOW = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const DOW_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n) => String(n).padStart(2, "0");
const days = computed(() =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const head =
      i === 0
        ? isEn.value
          ? "Today"
          : "Hôm nay"
        : i === 1
          ? isEn.value
            ? "Tomorrow"
            : "Ngày mai"
          : (isEn.value ? DOW_EN : DOW)[d.getDay()];
    return {
      value: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      label: `${head}, ${d.getDate()}/${d.getMonth() + 1}`,
    };
  }),
);
const times = [];
for (let t = 10 * 60; t <= 13 * 60 + 30; t += 30) times.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
for (let t = 17 * 60; t <= 20 * 60 + 30; t += 30) times.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);

const qb = reactive({ day: days.value[0].value, time: "18:30", guests: 2 });
const quickBook = () => router.push({ path: "/dat-ban", query: { ngay: qb.day, gio: qb.time, khach: qb.guests } });
</script>

<style scoped>
.qb {
  position: relative;
  z-index: 6;
  margin-top: -34px;
}
.qb form {
  background: #fff;
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-2);
  display: grid;
  grid-template-columns: 1.2fr 1fr 1fr auto;
  align-items: stretch;
  border: 1px solid var(--line);
  overflow: hidden;
  margin: 0;
}
.qb label {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 12px 20px;
  border-right: 1px solid var(--line);
  gap: 2px;
  margin: 0;
}
.qb label span {
  font-size: 13px;
  font-weight: 600;
  color: var(--mut);
  display: flex;
  align-items: center;
  gap: 6px;
}
.qb select {
  border: 0;
  outline: 0;
  font-weight: 700;
  font-size: 15.5px;
  background: transparent;
  padding: 2px 0;
  color: var(--muc);
  cursor: pointer;
}
.qb select:focus-visible {
  outline: 2px solid var(--nghe);
  outline-offset: 2px;
  border-radius: 4px;
}
.qb .btn {
  border-radius: 0;
  padding: 0 30px;
  font-weight: 700;
}
.qb .hint {
  grid-column: 1 / -1;
  background: var(--nghe-l);
  font-size: 13px;
  padding: 8px 20px;
  margin: 0;
  display: flex;
  gap: 10px;
  align-items: center;
  color: var(--muc-2);
}
@media (max-width: 860px) {
  .qb form {
    grid-template-columns: 1fr 1fr;
  }
  .qb label {
    border-bottom: 1px solid var(--line);
  }
  .qb label:nth-child(2) {
    border-right: 0;
  }
  .qb .btn {
    grid-column: 1 / -1;
    height: 50px;
  }
}
@media (max-width: 600px) {
  .qb label:nth-child(3) {
    grid-column: 1 / -1;
    border-right: 0;
  }
}
</style>
