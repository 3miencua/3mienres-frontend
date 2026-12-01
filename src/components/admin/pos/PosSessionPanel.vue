<template>
  <aside class="panel" aria-live="polite">
    <template v-if="session">
      <div class="panel-head" :class="{ over: timing.over }">
        <p class="panel-kicker">{{ session.type === "RESERVATION" ? "Khách đặt trước" : "Khách vãng lai" }}</p>
        <h2 class="sign panel-table">Bàn {{ tableNumbersOf(session) }}</h2>
        <p class="panel-guest">{{ session.customerName || "Khách tại quán" }}</p>
        <button type="button" class="panel-close" aria-label="Bỏ chọn bàn" @click="emit('close')">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <div class="panel-time">
        <div class="fuse fuse-lg" aria-hidden="true">
          <span class="fuse-fill" :style="{ width: `${timing.pct}%` }"></span>
        </div>
        <p>
          <strong>{{ timing.over ? `Quá giờ ${timing.overBy} phút` : `Đã ngồi ${timing.elapsed} phút` }}</strong>
          <span v-if="timing.endLabel">, dự kiến xong lúc {{ timing.endLabel }}</span>
        </p>
      </div>

      <dl class="panel-facts">
        <div>
          <dt>Số khách</dt>
          <dd>{{ session.actualGuestsCount || 1 }} người</dd>
        </div>
        <div>
          <dt>Giờ vào</dt>
          <dd>{{ timeOf(session.checkInTime) }}</dd>
        </div>
        <div v-if="session.customerPhone">
          <dt>Điện thoại</dt>
          <dd>{{ session.customerPhone }}</dd>
        </div>
        <div>
          <dt>Mã lượt ăn</dt>
          <dd class="code">{{ session.sessionCode }}</dd>
        </div>
        <div v-if="session.reservation?.reservationCode">
          <dt>Mã đặt bàn</dt>
          <dd class="code">{{ session.reservation.reservationCode }}</dd>
        </div>
      </dl>
      <p v-if="session.notes" class="panel-notes">{{ session.notes }}</p>

      <div class="panel-main">
        <button type="button" class="btn btn-danger btn-lg" @click="emit('action', 'order')">
          <i class="fa-solid fa-utensils me-2" aria-hidden="true"></i>Gọi món
        </button>
        <button type="button" class="btn btn-dark btn-lg" @click="emit('action', 'checkout')">
          <i class="fa-solid fa-receipt me-2" aria-hidden="true"></i>Thanh toán
        </button>
      </div>

      <ul class="panel-more">
        <li>
          <button type="button" @click="emit('action', 'status')">
            <i class="fa-solid fa-list-check" aria-hidden="true"></i>Xem món đã gọi và tình trạng bếp
          </button>
        </li>
        <li>
          <button type="button" @click="emit('action', 'print')">
            <i class="fa-solid fa-print" aria-hidden="true"></i>In phiếu tạm tính
          </button>
        </li>
        <li>
          <button type="button" @click="emit('action', 'qr')">
            <i class="fa-solid fa-qrcode" aria-hidden="true"></i>Mã QR để khách tự gọi món
          </button>
        </li>
        <li>
          <button type="button" @click="emit('action', 'change-tables')">
            <i class="fa-solid fa-right-left" aria-hidden="true"></i>Đổi bàn hoặc ghép thêm bàn
          </button>
        </li>
        <li>
          <button type="button" @click="emit('action', 'merge')">
            <i class="fa-solid fa-code-merge" aria-hidden="true"></i>Gộp hóa đơn bàn khác vào bàn này
          </button>
        </li>
      </ul>
    </template>

    <template v-else>
      <h2 class="panel-list-title">Bàn có khách</h2>
      <p v-if="!sessions.length" class="panel-empty">
        Chưa có bàn nào có khách. Bấm vào một bàn trống trên sơ đồ hoặc nút Nhận khách để mở bàn.
      </p>
      <ol v-else class="queue">
        <li v-for="s in sessions" :key="s.id">
          <button type="button" class="queue-row" :class="{ over: timingOf(s, now).over }" @click="emit('select', s)">
            <span class="queue-num">{{ tableNumbersOf(s) }}</span>
            <span class="queue-guest">
              {{ s.customerName || "Khách tại quán" }}
              <small>{{ s.actualGuestsCount || 1 }} người</small>
            </span>
            <span class="queue-time">
              {{ timingOf(s, now).over ? `Quá ${timingOf(s, now).overBy} phút` : `${timingOf(s, now).elapsed} phút` }}
            </span>
          </button>
        </li>
      </ol>
      <p class="panel-hint">Chọn một bàn để gọi món, thanh toán hoặc đổi bàn.</p>
    </template>
  </aside>
</template>

<script setup>
// Bảng bên phải của quầy: chi tiết bàn đang chọn, hoặc hàng đợi các bàn có khách (gấp nhất lên đầu)
import { computed } from "vue";
import { timingOf, tableNumbersOf, timeOf } from "@/utils/posTiming";

const props = defineProps({
  session: { type: Object, default: null },
  sessions: { type: Array, default: () => [] }, // đã sắp theo độ gấp
  now: { type: Number, required: true },
});
// action: order | checkout | status | print | qr | change-tables | merge
const emit = defineEmits(["close", "select", "action"]);

const timing = computed(() => (props.session ? timingOf(props.session, props.now) : null));
</script>

<style scoped>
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

/* ---------- Bảng bên phải ---------- */
.panel {
  position: sticky;
  top: 0;
  background: var(--vo-so);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  overflow: hidden;
  scroll-margin-top: 1rem;
}
.panel-head {
  position: relative;
  padding: 1.1rem 1.25rem 1rem;
  background: var(--cham);
  color: #fff;
}
.panel-head.over {
  background: var(--cua);
}
.panel-kicker {
  margin: 0;
  font-size: 0.8125rem;
  color: rgba(255, 255, 255, 0.75);
}
.panel-table {
  color: #fff;
  font-size: 2.25rem;
  line-height: 1;
  margin: 0.25rem 0 0.3rem;
}
.panel-guest {
  margin: 0;
  font-weight: 600;
}
.panel-close {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.panel-close:hover {
  background: rgba(255, 255, 255, 0.26);
}
.panel-close:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

.panel-time {
  padding: 1rem 1.25rem 0;
}
.panel-time p {
  margin: 0.5rem 0 0;
  font-size: 0.9375rem;
  color: var(--muted);
}
.panel-time strong {
  color: var(--cham);
}
.fuse-lg {
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: var(--suong);
  overflow: hidden;
}
.fuse-lg .fuse-fill {
  background: var(--cham);
  border-radius: 999px;
}
.panel-head.over + .panel-time .fuse-fill {
  background: var(--cua);
}
.panel-head.over + .panel-time strong {
  color: var(--cua);
}

.panel-facts {
  margin: 0;
  padding: 0.75rem 1.25rem;
}
.panel-facts div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.4rem 0;
  border-bottom: 1px dashed var(--line);
  font-size: 0.9375rem;
}
.panel-facts dt {
  font-weight: 400;
  color: var(--muted);
}
.panel-facts dd {
  margin: 0;
  font-weight: 600;
  color: var(--cham);
  text-align: right;
}
.panel-facts .code {
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}
.panel-notes {
  margin: 0 1.25rem 0.75rem;
  padding: 0.5rem 0.75rem;
  background: var(--suong);
  border-radius: var(--r-sm);
  font-size: 0.875rem;
  color: var(--cham);
}

.panel-main {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  padding: 0.25rem 1.25rem 1rem;
}
.panel-main .btn {
  font-weight: 700;
  font-size: 1rem;
  min-height: 52px;
  padding-inline: 0.5rem;
  white-space: nowrap;
}

.panel-more {
  list-style: none;
  margin: 0;
  padding: 0 0 0.5rem;
  border-top: 1px solid var(--line);
}
.panel-more button {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  min-height: 44px;
  padding: 0.55rem 1.25rem;
  border: 0;
  background: none;
  text-align: left;
  font-size: 0.9375rem;
  color: var(--cham);
}
.panel-more button:hover {
  background: var(--suong);
}
.panel-more button:focus-visible {
  outline: 2px solid var(--cua);
  outline-offset: -2px;
}
.panel-more i {
  width: 1.1rem;
  text-align: center;
  color: var(--muted);
}

.panel-list-title {
  font-size: 1.0625rem;
  font-weight: 700;
  color: var(--cham);
  margin: 0;
  padding: 1rem 1.25rem 0.5rem;
}
.panel-empty,
.panel-hint {
  margin: 0;
  padding: 0.5rem 1.25rem 1.25rem;
  font-size: 0.875rem;
  color: var(--muted);
}
.queue {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 60vh;
  overflow-y: auto;
}
.queue-row {
  display: grid;
  grid-template-columns: 3.5rem 1fr auto;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  min-height: 52px;
  padding: 0.5rem 1.25rem;
  border: 0;
  border-top: 1px solid var(--line);
  background: none;
  text-align: left;
  color: var(--cham);
}
.queue-row:hover {
  background: var(--suong);
}
.queue-row:focus-visible {
  outline: 2px solid var(--cua);
  outline-offset: -2px;
}
.queue-num {
  font-family: var(--font-display);
  font-size: 1.25rem;
  line-height: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.queue-guest {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-weight: 600;
  font-size: 0.9375rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.queue-guest small {
  font-weight: 400;
  color: var(--muted);
}
.queue-time {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--muted);
}
.queue-row.over .queue-num,
.queue-row.over .queue-time {
  color: var(--cua);
}

@media (max-width: 1199.98px) {
  .panel-main .btn i {
    display: none;
  }
}
@media (max-width: 991.98px) {
  .panel {
    position: static;
  }
}
@media (prefers-reduced-motion: reduce) {
  .fuse-fill {
    transition: none;
  }
}
</style>
