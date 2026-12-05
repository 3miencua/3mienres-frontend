<template>
  <div>
    <div class="box">
      <h4><i class="fa-regular fa-calendar"></i> {{ isEnglish ? "Date" : "Ngày" }}</h4>
      <div class="days" role="radiogroup" :aria-label="isEnglish ? 'Date' : 'Ngày'">
        <button
          v-for="d in days"
          :key="d.key"
          type="button"
          role="radio"
          :aria-checked="pickedDay === d.key"
          :class="['day', { on: pickedDay === d.key }]"
          @click="pickDay(d.key)"
        >
          <small>{{ d.dow }}</small>
          <b>{{ d.d }}</b>
          <small>{{ isEnglish ? "M" : "Th" }}{{ d.m }}</small>
        </button>
      </div>
    </div>

    <div class="box">
      <h4>
        <i class="fa-regular fa-clock"></i> {{ isEnglish ? "Arrival time" : "Giờ đến" }}
        <span class="muted small sub">
          · {{ form.guestsCount }} {{ isEnglish ? "guests" : "khách" }}
          <button type="button" class="lnk" @click="$emit('back')">{{ isEnglish ? "change" : "đổi" }}</button>
        </span>
      </h4>
      <div v-for="g in slotGroups" :key="g.name" class="slot-sec">
        <h6>{{ g.name }}</h6>
        <div class="slots">
          <button
            v-for="t in g.times"
            :key="t"
            type="button"
            :class="['slot', { on: pickedTime === t }]"
            :disabled="slotPast(t)"
            :aria-pressed="pickedTime === t"
            @click="pickTime(t)"
          >
            {{ t }}
          </button>
        </div>
      </div>
      <div class="fld other">
        <label for="rv-time">{{ isEnglish ? "Or pick another time" : "Hoặc chọn giờ khác" }}</label>
        <input
          id="rv-time"
          :value="form.startAt"
          :min="minDateTime"
          type="datetime-local"
          :aria-invalid="!!timeWarningMessage"
          :aria-describedby="timeWarningMessage ? 'rv-time-err' : undefined"
          required
          @input="onTimeChange($event.target.value)"
        />
      </div>
      <div v-if="timeWarningMessage" id="rv-time-err" class="alert warn tw" role="alert">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <span class="grow">{{ timeWarningMessage }}</span>
        <button type="button" class="btn ghost sm" @click="resetToValidTime">
          {{ isEnglish ? "Use 30 minutes from now" : "Đặt 30 phút nữa" }}
        </button>
      </div>
    </div>

    <div class="box">
      <h4><i class="fa-solid fa-chair"></i> {{ isEnglish ? "Table" : "Chọn bàn" }}</h4>
      <div v-if="areas.length" class="chips area-c" role="group" :aria-label="isEnglish ? 'Area' : 'Khu vực'">
        <button type="button" :class="['chip', { on: selectedAreaId === 'ALL' }]" @click="selectedAreaId = 'ALL'">
          {{ isEnglish ? "All areas" : "Mọi khu" }}
        </button>
        <button
          v-for="area in areas"
          :key="area.id"
          type="button"
          :class="['chip', { on: selectedAreaId === area.id }]"
          @click="selectedAreaId = area.id"
        >
          {{ area.name }}
        </button>
      </div>

      <p v-if="loadingTables" class="muted t-msg">
        <i class="fa-solid fa-spinner fa-spin"></i>
        {{ isEnglish ? "Checking which tables are free…" : "Đang xem bàn nào còn trống…" }}
      </p>
      <p v-else-if="filteredTables.length === 0" class="muted t-msg">
        {{ isEnglish ? "No tables in this area. Pick another area." : "Khu này chưa có bàn. Chọn khu khác nhé." }}
      </p>
      <div v-else class="seats" role="radiogroup" :aria-label="isEnglish ? 'Tables' : 'Danh sách bàn'">
        <button
          v-for="table in filteredTables"
          :key="table.id"
          type="button"
          role="radio"
          :aria-checked="isTableSelected(table.id)"
          :disabled="table.isOccupied"
          :class="['seat', { on: isTableSelected(table.id), locked: table.isOccupied }]"
          :aria-label="seatLabel(table)"
          @click="selectTable(table)"
        >
          <i v-if="table.isOccupied" class="fa-solid fa-lock seat-lock" aria-hidden="true"></i>
          <b>{{ table.tableNumber }}</b>
          <small>{{ table.capacity }} {{ isEnglish ? "seats" : "chỗ" }}</small>
        </button>
      </div>

      <div class="legend" aria-hidden="true">
        <span><i></i>{{ isEnglish ? "Free" : "Còn trống" }}</span>
        <span><i class="busy"></i>{{ isEnglish ? "Booked / Held" : "Đã đặt / Dự phòng" }}</span>
        <span><i class="pick"></i>{{ isEnglish ? "Your pick" : "Đang chọn" }}</span>
      </div>

      <div v-if="selectedTable && form.guestsCount > selectedTable.capacity" class="alert info merge">
        <i class="fa-solid fa-circle-info"></i>
        <span>{{
          isEnglish
            ? `Table ${selectedTable.tableNumber} seats ${selectedTable.capacity}. For ${form.guestsCount} guests we will join the next table to it before you arrive.`
            : `Bàn ${selectedTable.tableNumber} có ${selectedTable.capacity} chỗ. Với ${form.guestsCount} khách, quán sẽ ghép thêm bàn bên cạnh trước khi bạn đến.`
        }}</span>
      </div>
    </div>

    <div v-if="error" class="alert err" role="alert">
      <i class="fa-solid fa-circle-exclamation"></i><span>{{ error }}</span>
    </div>

    <div class="bk-act">
      <button type="button" class="btn ghost" @click="$emit('back')">
        <i class="fa-solid fa-arrow-left"></i> {{ isEnglish ? "Back" : "Quay lại" }}
      </button>
      <button
        type="button"
        class="btn pri lg"
        :disabled="!form.tableIds || form.tableIds.length === 0 || !!timeWarningMessage"
        @click="handleNext"
      >
        {{ isEnglish ? "Continue to pre-order" : "Tiếp tục: đặt món trước" }} <i class="fa-solid fa-arrow-right"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

// Form đặt bàn dùng chung giữa các bước: cha truyền bằng v-model:form
const form = defineModel("form", { type: Object, required: true });

const props = defineProps({
  tables: {
    type: Array,
    default: () => [],
  },
  areas: {
    type: Array,
    default: () => [],
  },
  occupiedTableIds: {
    type: Set,
    default: () => new Set(),
  },
  loadingTables: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: "",
  },
  isEnglish: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["back", "next", "time-change", "select-table"]);

const selectedAreaId = ref("ALL");

const formatToInputDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

// Min date cho datetime-local: Thời điểm hiện tại + 15 phút
const minDateTime = computed(() => {
  const minDate = new Date();
  minDate.setMinutes(minDate.getMinutes() + 15);
  return formatToInputDate(minDate);
});

const timeWarningMessage = computed(() => {
  if (!form.value.startAt) return props.isEnglish ? "Pick a date and time." : "Chọn ngày và giờ đến.";
  const time = new Date(form.value.startAt);
  if (Number.isNaN(time.getTime())) return props.isEnglish ? "That date is not valid." : "Ngày giờ chưa hợp lệ.";
  const diffMinutes = Math.floor((time.getTime() - Date.now()) / 60000);
  if (diffMinutes < 0) {
    return props.isEnglish
      ? "That time has already passed. Pick a later time."
      : "Giờ này đã qua. Chọn một giờ sau thời điểm hiện tại.";
  }
  if (diffMinutes < 15) {
    return props.isEnglish
      ? "Book at least 15 minutes ahead so the kitchen can get ready."
      : "Đặt trước ít nhất 15 phút để quán kịp chuẩn bị.";
  }
  return "";
});

// ═══ Chọn ngày + khung giờ (kiểu prototype) ═══
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pickedDay = computed(() => (form.value.startAt || "").slice(0, 10));
const pickedTime = computed(() => (form.value.startAt || "").slice(11, 16));

const DOW_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const DOW_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const days = computed(() =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const en = props.isEnglish;
    const dow = i === 0 ? (en ? "Today" : "Hôm nay") : i === 1 ? (en ? "Tmrw" : "Ngày mai") : (en ? DOW_EN : DOW_VI)[d.getDay()];
    return { key: ymd(d), dow, d: d.getDate(), m: d.getMonth() + 1 };
  }),
);

const range = (from, to) => {
  const out = [];
  for (let t = from; t <= to; t += 30) out.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
  return out;
};
const slotGroups = computed(() => [
  { name: props.isEnglish ? "Lunch" : "Buổi trưa", times: range(10 * 60, 14 * 60) },
  { name: props.isEnglish ? "Dinner" : "Buổi tối", times: range(17 * 60, 21 * 60 + 30) },
]);
// Khung giờ đã qua (hoặc chưa đủ 15 phút chuẩn bị) thì khóa
const slotPast = (time) => new Date(`${pickedDay.value}T${time}`).getTime() < Date.now() + 15 * 60000;

const pickDay = (day) => {
  let time = pickedTime.value || "18:00";
  if (new Date(`${day}T${time}`).getTime() < Date.now() + 15 * 60000) {
    const firstFree = [...slotGroups.value[0].times, ...slotGroups.value[1].times].find(
      (t) => new Date(`${day}T${t}`).getTime() >= Date.now() + 15 * 60000,
    );
    if (firstFree) time = firstFree;
  }
  applyQuickSlot(`${day}T${time}`);
};
const pickTime = (time) => applyQuickSlot(`${pickedDay.value}T${time}`);

const applyQuickSlot = (timeStr) => {
  form.value.startAt = timeStr;
  emit("time-change", timeStr);
};

const resetToValidTime = () => {
  const valid = new Date();
  valid.setMinutes(valid.getMinutes() + 30);
  applyQuickSlot(formatToInputDate(valid));
};

const onTimeChange = (val) => {
  form.value.startAt = val;
  emit("time-change", val);
};

const processedTables = computed(() => {
  return props.tables.map((t) => ({
    ...t,
    isOccupied: props.occupiedTableIds.has(t.id),
  }));
});

const filteredTables = computed(() => {
  if (selectedAreaId.value === "ALL") return processedTables.value;
  return processedTables.value.filter((t) => (t.area?.id || t.area) === selectedAreaId.value);
});

const isTableSelected = (id) => (form.value.tableIds || [])[0] === id;

const selectedTable = computed(() => {
  const selectedId = (form.value.tableIds || [])[0];
  if (!selectedId) return null;
  return props.tables.find((t) => t.id === selectedId) || null;
});

const selectTable = (table) => {
  if (table.isOccupied) return;
  form.value.tableIds = [table.id];
  emit("select-table", table);
};

const seatLabel = (table) => {
  const en = props.isEnglish;
  const base = `${en ? "Table" : "Bàn"} ${table.tableNumber}, ${table.capacity} ${en ? "seats" : "chỗ"}`;
  return table.isOccupied ? `${base}, ${en ? "booked" : "đã có khách đặt"}` : base;
};

const handleNext = () => {
  if (!timeWarningMessage.value) {
    emit("next");
  }
};
</script>

<style scoped>
.sub {
  font-weight: 500;
}
.lnk {
  border: 0;
  background: none;
  padding: 0;
  color: var(--son);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.other {
  margin: 4px 0 0;
  max-width: 280px;
}
.tw {
  margin: 12px 0 0;
  align-items: center;
}
.tw .grow {
  flex: 1;
}
.area-c {
  margin-bottom: 14px;
}
.t-msg {
  padding: 24px 0;
  text-align: center;
  margin: 0;
}
.seats {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}
.seat {
  position: relative;
  aspect-ratio: 1 / 0.85;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border: 1.5px solid var(--line);
  border-radius: var(--r-md);
  background: #fff;
  color: var(--muc);
}
.seat:hover:not(:disabled) {
  border-color: var(--muc);
}
.seat b {
  font-family: var(--fd);
  font-size: 22px;
  line-height: 1.1;
}
.seat small {
  font-size: 12px;
  color: var(--mut);
}
.seat.on {
  background: var(--son);
  border-color: var(--son);
  color: #fff;
  box-shadow: 0 0 0 3px var(--son-l);
}
.seat.on small {
  color: rgba(255, 255, 255, 0.85);
}
.seat:disabled {
  background: repeating-linear-gradient(135deg, #f3ece0, #f3ece0 5px, #ebe1d1 5px, #ebe1d1 10px);
  border-color: #e2d6c3;
  color: #a69580;
  opacity: 0.42;
  filter: grayscale(1);
  cursor: not-allowed;
}
.seat-lock {
  position: absolute;
  top: 6px;
  right: 7px;
  font-size: 10px;
  opacity: 0.8;
}
.merge {
  margin: 14px 0 0;
}
</style>
