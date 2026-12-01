<template>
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

    <div v-if="loading" class="board-loading" aria-busy="true">
      <div v-for="n in 12" :key="n" class="tile tile-skel"></div>
    </div>

    <template v-else-if="groups.length">
      <div v-for="group in groups" :key="group.id" class="area">
        <h2 v-if="groups.length > 1 || group.id !== 'none'" class="area-title">
          {{ group.name }}
          <span>{{ group.busy }}/{{ group.tables.length }} bàn có khách</span>
        </h2>
        <div class="tiles">
          <button
            v-for="tile in group.tables"
            :key="tile.id"
            type="button"
            class="tile"
            :class="[`tile-${tile.state}`, { selected: tile.session && tile.session.id === selectedId }]"
            :aria-pressed="tile.session ? tile.session.id === selectedId : undefined"
            :aria-label="tileLabel(tile)"
            :disabled="tile.state === 'off'"
            @click="emit('tile-click', tile)"
          >
            <span class="tile-num sign">{{ tile.number }}</span>
            <span class="tile-cap">{{ tile.capacity }} chỗ</span>

            <template v-if="tile.session">
              <span class="tile-guest">{{ tile.session.customerName || "Khách tại quán" }}</span>
              <span class="tile-time">
                {{ tile.timing.over ? `Quá ${tile.timing.overBy} phút` : `${tile.timing.elapsed} phút` }}
              </span>
              <span class="fuse" aria-hidden="true">
                <span class="fuse-fill" :style="{ width: `${tile.timing.pct}%` }"></span>
              </span>
              <span v-if="tile.joined" class="tile-join">Ghép {{ tile.joined }}</span>
            </template>
            <span v-else-if="tile.state === 'held'" class="tile-note">
              {{ tile.heldAt ? `Khách đặt ${tile.heldAt}` : "Đã có khách đặt" }}
            </span>
            <span v-else-if="tile.state === 'off'" class="tile-note">Tạm ngưng</span>
            <span v-else class="tile-note tile-open">Mở bàn</span>
          </button>
        </div>
      </div>
    </template>

    <div v-else class="board-empty">
      <p>Chưa tải được sơ đồ bàn.</p>
      <button type="button" class="btn btn-outline-dark" @click="emit('refresh')">Tải lại</button>
    </div>

    <!-- Phiên đang ăn nhưng không khớp bàn nào trên sơ đồ -->
    <div v-if="orphanSessions.length" class="area">
      <h2 class="area-title">Bàn khác <span>Không tìm thấy trên sơ đồ</span></h2>
      <div class="tiles">
        <button
          v-for="s in orphanSessions"
          :key="s.id"
          type="button"
          class="tile"
          :class="[timingOf(s, now).over ? 'tile-over' : 'tile-busy', { selected: s.id === selectedId }]"
          @click="emit('select', s)"
        >
          <span class="tile-num sign">{{ tableNumbersOf(s) }}</span>
          <span class="tile-guest">{{ s.customerName || "Khách tại quán" }}</span>
          <span class="tile-time">{{ timingOf(s, now).elapsed }} phút</span>
          <span class="fuse" aria-hidden="true">
            <span class="fuse-fill" :style="{ width: `${timingOf(s, now).pct}%` }"></span>
          </span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
// Sơ đồ bàn của quầy: lọc theo khu, mỗi ô là một bàn (trống / đang ăn / quá giờ / đã đặt / tạm ngưng)
import { timingOf, tableNumbersOf } from "@/utils/posTiming";

defineProps({
  groups: { type: Array, required: true }, // [{ id, name, busy, tables: [tile] }]
  orphanSessions: { type: Array, default: () => [] },
  areaOptions: { type: Array, required: true },
  selectedId: { type: [String, Number], default: null },
  loading: { type: Boolean, default: false },
  now: { type: Number, required: true },
});
const areaFilter = defineModel("areaFilter", { type: String, default: "all" });
const emit = defineEmits(["tile-click", "select", "refresh"]);

const tileLabel = (tile) => {
  if (tile.session) {
    const t = tile.timing;
    return `Bàn ${tile.number}, ${tile.session.customerName || "khách tại quán"}, ${t.over ? `quá giờ ${t.overBy} phút` : `đã ngồi ${t.elapsed} phút`}`;
  }
  if (tile.state === "held") return `Bàn ${tile.number}, đã có khách đặt`;
  if (tile.state === "off") return `Bàn ${tile.number}, tạm ngưng`;
  return `Bàn ${tile.number}, trống, ${tile.capacity} chỗ. Bấm để mở bàn`;
};
</script>

<style scoped>
.board {
  --tile-free: #2f7a4f;
  --tile-held: #b7791f;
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
.legend li {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.lg {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  display: inline-block;
}
.lg-free {
  border: 2px solid var(--tile-free);
  background: var(--vo-so);
}
.lg-busy {
  background: var(--cham);
}
.lg-over {
  background: var(--cua);
}
.lg-held {
  border: 2px dashed var(--tile-held);
  background: #fdf6e7;
}

.area + .area {
  margin-top: 1.5rem;
}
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
  transition:
    transform 0.12s ease,
    box-shadow 0.12s ease;
}
.tile:not(:disabled):hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-1);
}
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
.tile-free {
  border-color: var(--tile-free);
}
.tile-free .tile-num {
  color: var(--tile-free);
}
.tile-open {
  color: var(--tile-free);
  font-weight: 600;
}

/* Đã đặt */
.tile-held {
  border-style: dashed;
  border-color: var(--tile-held);
  background: #fdf6e7;
}
.tile-held .tile-note {
  color: #8a5a12;
  font-weight: 600;
}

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
.tile-over .tile-cap {
  color: rgba(255, 255, 255, 0.7);
}

/* Quá giờ */
.tile-over {
  background: var(--cua);
  border-color: var(--cua);
  color: #fff;
}
.tile-over .tile-time {
  font-weight: 700;
}

.tile.selected {
  box-shadow:
    0 0 0 3px var(--vo-so),
    0 0 0 6px var(--cham);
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
.tile-over .fuse-fill {
  background: #ffd166;
}

.tile-skel {
  border-color: transparent;
  background: linear-gradient(90deg, #eceff3 25%, #f6f7f9 50%, #eceff3 75%);
  background-size: 200% 100%;
  animation: skel 1.2s linear infinite;
}
@keyframes skel {
  to {
    background-position: -200% 0;
  }
}

.board-empty {
  padding: 3rem 1rem;
  text-align: center;
  color: var(--muted);
  border: 1px dashed var(--line);
  border-radius: var(--r-md);
}

@media (max-width: 575.98px) {
  .tiles,
  .board-loading {
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  }
  .tile {
    min-height: 112px;
  }
  .tile-num {
    font-size: 1.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tile {
    transition: none;
  }
  .tile:not(:disabled):hover {
    transform: none;
  }
  .fuse-fill {
    transition: none;
  }
  .tile-skel {
    animation: none;
  }
}
</style>
