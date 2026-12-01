<template>
  <div
    class="modal d-block pos-backdrop"
    tabindex="-1"
    role="dialog"
    aria-modal="true"
    aria-labelledby="mg-title"
    @click.self="!loading && $emit('close')"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <form class="modal-content pos-modal" @submit.prevent="submitMerge">
        <header class="pos-modal-head">
          <div>
            <h2 id="mg-title" class="sign pos-modal-title">Gộp vào bàn {{ tableNumbers(targetSession) }}</h2>
            <p class="pos-modal-sub">Khi khách ở hai bàn muốn ngồi chung và trả một hóa đơn.</p>
          </div>
          <button type="button" class="btn-close" aria-label="Đóng" :disabled="loading" @click="$emit('close')"></button>
        </header>

        <div class="pos-modal-body pos-modal-scroll">
          <fieldset class="mb-4">
            <legend class="field-label">Bàn nào gộp sang?</legend>

            <div v-if="otherSessions.length === 0" class="pos-empty">Không còn bàn nào khác đang ăn để gộp.</div>

            <div v-else class="sources">
              <label v-for="s in otherSessions" :key="s.id" class="source" :class="{ on: selectedSourceId === s.id }">
                <input v-model="selectedSourceId" type="radio" name="merge-source" :value="s.id" class="visually-hidden" />
                <span class="source-num sign">{{ tableNumbers(s) }}</span>
                <span class="source-info">
                  <strong>{{ s.customerName || "Khách tại quán" }}</strong>
                  <span>{{ s.actualGuestsCount || 1 }} người, ngồi {{ s.elapsedMinutes || 0 }} phút</span>
                </span>
                <i v-if="selectedSourceId === s.id" class="fa-solid fa-check source-check" aria-hidden="true"></i>
              </label>
            </div>
          </fieldset>

          <fieldset v-if="selectedSource" class="mb-3">
            <legend class="field-label">Sắp chỗ ngồi thế nào?</legend>
            <div class="options">
              <label class="option" :class="{ on: keepSourceTable === true }">
                <input v-model="keepSourceTable" type="radio" name="merge-keep" :value="true" class="visually-hidden" />
                <strong>Kê hai bàn lại với nhau</strong>
                <span
                  >Giữ cả bàn {{ tableNumbers(selectedSource) }} và bàn {{ tableNumbers(targetSession) }} cho nhóm khách.</span
                >
              </label>
              <label class="option" :class="{ on: keepSourceTable === false }">
                <input v-model="keepSourceTable" type="radio" name="merge-keep" :value="false" class="visually-hidden" />
                <strong>Khách chuyển sang bàn {{ tableNumbers(targetSession) }}</strong>
                <span>Bàn {{ tableNumbers(selectedSource) }} được trả về trống để đón khách mới.</span>
              </label>
            </div>
          </fieldset>

          <div v-if="selectedSource" class="after" aria-live="polite">
            Sau khi gộp, bàn {{ tableNumbers(targetSession) }} có {{ totalGuests }} khách. Mọi món đã gọi ở bàn
            {{ tableNumbers(selectedSource) }} chuyển sang, và quầy chỉ in một hóa đơn.
          </div>

          <div v-if="error" class="alert alert-danger py-2 px-3 small mt-3 mb-0" role="alert">{{ error }}</div>
        </div>

        <footer class="pos-modal-foot">
          <button type="button" class="btn btn-outline-dark" :disabled="loading" @click="$emit('close')">Đóng</button>
          <button type="submit" class="btn btn-dark btn-lg" :disabled="!selectedSourceId || loading">
            <span v-if="loading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
            {{
              selectedSource ? `Gộp bàn ${tableNumbers(selectedSource)} vào ${tableNumbers(targetSession)}` : "Chọn bàn để gộp"
            }}
          </button>
        </footer>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

const props = defineProps({
  targetSession: {
    type: Object,
    required: true,
  },
  activeSessions: {
    type: Array,
    default: () => [],
  },
  error: {
    type: String,
    default: "",
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["close", "submit"]);

const selectedSourceId = ref("");
const keepSourceTable = ref(true);

const otherSessions = computed(() => {
  return props.activeSessions.filter((s) => s.id !== props.targetSession.id);
});

const selectedSource = computed(() => {
  return otherSessions.value.find((s) => s.id === selectedSourceId.value);
});

const totalGuests = computed(() => (props.targetSession.actualGuestsCount || 1) + (selectedSource.value?.actualGuestsCount || 1));

const tableNumbers = (session) => {
  const tables = session.tables || [];
  return tables.map((t) => t.tableNumber || t).join(" + ") || "?";
};

const submitMerge = () => {
  if (selectedSourceId.value) {
    emit("submit", {
      sourceSessionId: selectedSourceId.value,
      keepSourceTable: keepSourceTable.value,
    });
  }
};
</script>

<style scoped>
fieldset {
  border: 0;
  padding: 0;
}
legend {
  float: none;
}

.sources {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 0.5rem;
}
.source {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 0.75rem;
  border: 2px solid var(--line);
  border-radius: var(--r-sm);
  background: #fff;
  cursor: pointer;
}
.source:hover {
  border-color: var(--cham);
}
.source:focus-within {
  outline: 3px solid var(--cua);
  outline-offset: 2px;
}
.source-num {
  flex-shrink: 0;
  min-width: 3rem;
  font-size: 1.5rem;
  line-height: 1;
  color: var(--cham);
}
.source-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-size: 0.875rem;
  color: var(--muted);
}
.source-info strong {
  color: var(--cham);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.source.on {
  background: var(--cham);
  border-color: var(--cham);
}
.source.on .source-num,
.source.on .source-info strong {
  color: #fff;
}
.source.on .source-info {
  color: rgba(255, 255, 255, 0.75);
}
.source-check {
  position: absolute;
  top: 0.5rem;
  right: 0.6rem;
  color: #fff;
  font-size: 0.8rem;
}

.options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}
.option {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem 0.9rem;
  border: 2px solid var(--line);
  border-radius: var(--r-sm);
  background: #fff;
  cursor: pointer;
  font-size: 0.875rem;
  color: var(--muted);
}
.option strong {
  color: var(--cham);
  font-size: 0.9375rem;
}
.option:hover {
  border-color: var(--cham);
}
.option:focus-within {
  outline: 3px solid var(--cua);
  outline-offset: 2px;
}
.option.on {
  border-color: var(--cua);
  background: var(--cua-soft);
}

.after {
  padding: 0.75rem 1rem;
  border-left: 4px solid var(--cham);
  background: #fff;
  border-radius: 0 var(--r-sm) var(--r-sm) 0;
  color: var(--cham);
  font-size: 0.9375rem;
}

@media (max-width: 575.98px) {
  .options {
    grid-template-columns: 1fr;
  }
}
</style>
