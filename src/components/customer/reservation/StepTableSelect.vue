<template>
  <div class="step-panel">
    <h2 class="panel-title">{{ isEnglish ? "When are you coming?" : "Bạn đến lúc nào?" }}</h2>

    <div class="time-row">
      <div class="time-field">
        <label class="field-label" for="rv-time">{{ isEnglish ? "Date and time" : "Ngày và giờ đến" }}</label>
        <input
          id="rv-time"
          :value="form.startAt"
          :min="minDateTime"
          @input="onTimeChange($event.target.value)"
          type="datetime-local"
          class="form-control"
          :class="{ 'is-invalid': timeWarningMessage }"
          :aria-describedby="timeWarningMessage ? 'rv-time-err' : undefined"
          required
        />
      </div>
      <div class="party">
        <span class="field-label">{{ isEnglish ? "Party" : "Số khách" }}</span>
        <span class="party-val">
          {{ form.guestsCount }} {{ isEnglish ? "guests" : "người" }}
          <button type="button" class="link-inline" @click="$emit('back')">{{ isEnglish ? "Change" : "Đổi" }}</button>
        </span>
      </div>
    </div>

    <div v-if="timeWarningMessage" id="rv-time-err" class="time-warn" role="alert">
      <span>{{ timeWarningMessage }}</span>
      <button type="button" class="btn btn-sm btn-outline-danger" @click="resetToValidTime">
        {{ isEnglish ? "Use 30 minutes from now" : "Đặt 30 phút nữa" }}
      </button>
    </div>

    <div class="chip-row mt-2 mb-4" role="group" :aria-label="isEnglish ? 'Quick times' : 'Giờ chọn nhanh'">
      <button
        v-for="slot in quickSlots"
        :key="slot.label"
        type="button"
        :class="['chip', { on: form.startAt === slot.time }]"
        @click="applyQuickSlot(slot.time)"
      >
        {{ slot.label }}
      </button>
    </div>

    <div class="table-head">
      <h2 class="panel-title mb-0">{{ isEnglish ? "Pick a table" : "Chọn bàn" }}</h2>
      <div class="legend" aria-hidden="true">
        <span><i class="sw sw-free"></i>{{ isEnglish ? "Free" : "Trống" }}</span>
        <span><i class="sw sw-busy"></i>{{ isEnglish ? "Booked" : "Đã có khách đặt" }}</span>
        <span><i class="sw sw-pick"></i>{{ isEnglish ? "Yours" : "Bàn bạn chọn" }}</span>
      </div>
    </div>

    <div v-if="areas.length" class="chip-row mb-3" role="group" :aria-label="isEnglish ? 'Area' : 'Khu vực'">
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

    <div class="mb-4">
      <p v-if="loadingTables" class="tables-msg">
        <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
        {{ isEnglish ? "Checking which tables are free…" : "Đang xem bàn nào còn trống…" }}
      </p>
      <p v-else-if="filteredTables.length === 0" class="tables-msg">
        {{ isEnglish ? "No tables in this area. Pick another area." : "Khu này chưa có bàn. Chọn khu khác nhé." }}
      </p>
      <div v-else class="table-grid" role="radiogroup" :aria-label="isEnglish ? 'Tables' : 'Danh sách bàn'">
        <button
          v-for="table in filteredTables"
          :key="table.id"
          type="button"
          role="radio"
          :aria-checked="isTableSelected(table.id)"
          :disabled="table.isOccupied"
          :class="['seat', { picked: isTableSelected(table.id), busy: table.isOccupied }]"
          :aria-label="seatLabel(table)"
          @click="selectTable(table)"
        >
          <span class="seat-num">{{ table.tableNumber }}</span>
          <span class="seat-cap">{{ table.capacity }} {{ isEnglish ? "seats" : "chỗ" }}</span>
        </button>
      </div>
    </div>

    <p v-if="selectedTable && form.guestsCount > selectedTable.capacity" class="merge-note">
      {{
        isEnglish
          ? `Table ${selectedTable.tableNumber} seats ${selectedTable.capacity}. For ${form.guestsCount} guests we will join the next table to it before you arrive.`
          : `Bàn ${selectedTable.tableNumber} có ${selectedTable.capacity} chỗ. Với ${form.guestsCount} khách, quán sẽ ghép thêm bàn bên cạnh trước khi bạn đến.`
      }}
    </p>

    <div v-if="error" class="alert alert-danger py-2 px-3 small mb-4" role="alert">{{ error }}</div>

    <div class="panel-actions">
      <button type="button" @click="$emit('back')" class="btn btn-outline-dark">
        {{ isEnglish ? "Back" : "Quay lại" }}
      </button>
      <button
        type="button"
        @click="handleNext"
        class="btn btn-danger btn-lg px-4"
        :disabled="!form.tableIds || form.tableIds.length === 0 || !!timeWarningMessage"
      >
        {{ isEnglish ? "Continue to pre-order" : "Tiếp tục: đặt món trước" }}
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

// Kiểm tra tính hợp lệ của thời gian
const isTimeValid = computed(() => {
  if (!form.value.startAt) return false;
  const time = new Date(form.value.startAt);
  return !Number.isNaN(time.getTime()) && time > new Date();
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

// Gợi ý các khung giờ vàng
const quickSlots = computed(() => {
  const now = new Date();
  const slots = [];

  // Slot 1: +45 phút nữa
  const plus45 = new Date(now.getTime() + 45 * 60000);
  slots.push({
    label: `${props.isEnglish ? "In 45 min" : "45 phút nữa"} (${String(plus45.getHours()).padStart(2, "0")}:${String(plus45.getMinutes()).padStart(2, "0")})`,
    time: formatToInputDate(plus45),
  });

  // Slot 2: Tối nay 18:30 (nếu chưa qua)
  const today1830 = new Date(now);
  today1830.setHours(18, 30, 0, 0);
  if (today1830 > new Date(now.getTime() + 15 * 60000)) {
    slots.push({ label: props.isEnglish ? "Tonight 18:30" : "Tối nay 18:30", time: formatToInputDate(today1830) });
  }

  // Slot 3: Tối nay 19:30 (nếu chưa qua)
  const today1930 = new Date(now);
  today1930.setHours(19, 30, 0, 0);
  if (today1930 > new Date(now.getTime() + 15 * 60000)) {
    slots.push({ label: props.isEnglish ? "Tonight 19:30" : "Tối nay 19:30", time: formatToInputDate(today1930) });
  }

  // Slot 4: Trưa mai 11:30
  const tmrNoon = new Date(now);
  tmrNoon.setDate(tmrNoon.getDate() + 1);
  tmrNoon.setHours(11, 30, 0, 0);
  slots.push({ label: props.isEnglish ? "Tomorrow 11:30" : "Trưa mai 11:30", time: formatToInputDate(tmrNoon) });

  // Slot 5: Tối mai 18:30
  const tmrEve = new Date(now);
  tmrEve.setDate(tmrEve.getDate() + 1);
  tmrEve.setHours(18, 30, 0, 0);
  slots.push({ label: props.isEnglish ? "Tomorrow 18:30" : "Tối mai 18:30", time: formatToInputDate(tmrEve) });

  return slots;
});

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

const getTableCardClass = (table) => {
  if (isTableSelected(table.id)) {
    return "border-danger bg-danger bg-opacity-10 shadow-sm cursor-pointer";
  }
  if (table.isOccupied) {
    return "border-secondary bg-light opacity-60 cursor-not-allowed";
  }
  return "border-success bg-white hover-shadow cursor-pointer";
};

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
.time-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 1rem;
  align-items: end;
}
.party {
  padding: 0 0.25rem 0.6rem;
}
.party-val {
  font-weight: 700;
  color: var(--cham);
  font-size: 1.0625rem;
}
.link-inline {
  border: 0;
  background: none;
  padding: 0 0 0 0.5rem;
  color: var(--cua);
  font-weight: 600;
  font-size: 0.875rem;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.time-warn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
  padding: 0.6rem 0.8rem;
  border-radius: var(--r-sm);
  background: var(--cua-soft);
  color: var(--cua-dark);
  font-size: 0.875rem;
  font-weight: 600;
}

.table-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-bottom: 0.75rem;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1rem;
  font-size: 0.8125rem;
  color: var(--muted);
}
.legend span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
.sw {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  display: inline-block;
}
.sw-free {
  background: var(--vo-so);
  border: 1.5px solid var(--mien-nam);
}
.sw-busy {
  background: repeating-linear-gradient(45deg, #dfe4e1 0 3px, #f1f3f1 3px 6px);
  border: 1px solid var(--line);
}
.sw-pick {
  background: var(--cua);
}

.table-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
  gap: 0.6rem;
}
.seat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.1rem;
  aspect-ratio: 1 / 0.85;
  border: 1.5px solid var(--mien-nam);
  border-radius: var(--r-md);
  background: var(--vo-so);
  color: var(--cham);
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}
.seat:hover:not(:disabled):not(.picked) {
  background: #eef6f1;
}
.seat-num {
  font-weight: 700;
  font-size: 1.25rem;
  line-height: 1.1;
}
.seat-cap {
  font-size: 0.8125rem;
  color: var(--muted);
}
.seat.picked {
  background: var(--cua);
  border-color: var(--cua);
  color: #fff;
}
.seat.picked .seat-cap {
  color: rgba(255, 255, 255, 0.85);
}
.seat.busy {
  border-color: var(--line);
  background: repeating-linear-gradient(45deg, #e6eae7 0 6px, #f3f5f3 6px 12px);
  color: #8a93a3;
  cursor: not-allowed;
}
.tables-msg {
  color: var(--muted);
  padding: 2rem 0;
  text-align: center;
  margin: 0;
}
.merge-note {
  font-size: 0.875rem;
  color: var(--cham);
  background: #eaf0fa;
  border-left: 4px solid var(--mien-bac);
  padding: 0.6rem 0.8rem;
  border-radius: var(--r-sm);
  margin-bottom: 1.25rem;
}
@media (max-width: 575.98px) {
  .time-row {
    grid-template-columns: 1fr;
  }
  .party {
    padding: 0;
  }
}
</style>
