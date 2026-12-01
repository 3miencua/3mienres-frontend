<template>
  <section
    :class="['hero2', current.k, { paused: !playing, back: dir < 0 }]"
    aria-roledescription="carousel"
    :aria-label="isEn ? 'Flavours of three regions' : 'Hương vị ba miền'"
    @mouseenter="hover = true"
    @mouseleave="hover = false"
    @focusin="hover = true"
    @focusout="hover = false"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
  >
    <div class="h2-scenes" aria-hidden="true">
      <img
        v-for="(s, n) in slides"
        :key="s.k"
        :src="asset(`hero/${s.k}/scene.svg`)"
        :class="['h2-scene', { on: n === idx }]"
        alt=""
      />
    </div>

    <div class="container h2-in">
      <div class="h2-stage" :aria-live="playing ? 'off' : 'polite'">
        <div
          v-for="(s, n) in slides"
          :key="s.k"
          :id="`hp-${s.k}`"
          :class="['h2-panel', { on: n === idx }]"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${n + 1} / ${slides.length}: ${s.st}`"
          :aria-hidden="n !== idx"
          :inert="n !== idx"
        >
          <div class="h2-tx">
            <component :is="n === 0 ? 'h1' : 'h2'">{{ isEn ? s.hEn : s.h }}</component>
            <p>{{ isEn ? s.pEn : s.p }}</p>
            <div class="h2-cta">
              <router-link to="/dat-ban" class="btn btn-gold btn-lg">
                <i class="fa-regular fa-calendar"></i> {{ isEn ? "Book a table" : "Đặt bàn" }}
              </router-link>
              <router-link :to="{ path: '/thuc-don', query: { region: s.region } }" class="btn btn-line-light btn-lg">
                {{ isEn ? `${s.nameEn} menu` : `Thực đơn miền ${s.region}` }}
              </router-link>
            </div>
          </div>
          <div class="h2-art">
            <img class="plate" :src="asset(`dishes/${s.k}/${s.dish}/dish.svg`)" :alt="isEn ? s.dishNameEn : s.dishName" />
            <router-link to="/thuc-don" class="tkt">
              <small>{{ isEn ? `Ticket from ${s.st}` : `Vé món, ga ${s.st}` }}</small>
              <b>{{ isEn ? s.dishNameEn : s.dishName }}</b>
            </router-link>
          </div>
        </div>
      </div>

      <aside class="vnm" :aria-label="isEn ? 'Map of the three regions' : 'Bản đồ ba miền, chọn miền để xem'">
        <div class="vnm-map" @keydown.left.prevent="go(idx - 1, -1, true)" @keydown.right.prevent="go(idx + 1, 1, true)">
          <img :src="asset('map/vietnam-3-mien.svg')" alt="" class="vnm-img" />
          <button
            v-for="(s, n) in slides"
            :key="s.k"
            ref="stations"
            type="button"
            :class="['vst', s.k, { on: n === idx }]"
            :style="{ left: s.pos[0] + '%', top: s.pos[1] + '%' }"
            :aria-controls="`hp-${s.k}`"
            :aria-current="n === idx ? 'true' : undefined"
            :tabindex="n === idx ? 0 : -1"
            @click="go(n, n >= idx ? 1 : -1)"
          >
            <i v-if="s.k === 'bac'" class="star">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2.6l2.75 6.1 6.65.62-5.03 4.42 1.5 6.52L12 16.9l-5.87 3.36 1.5-6.52L2.6 9.32l6.65-.62z" />
              </svg>
            </i>
            <i v-else></i>
            <span>
              <b>{{ s.st }}</b>
              <small>{{ s.k === "bac" ? (isEn ? "Capital, " : "Thủ đô, ") : "" }}{{ s.km }}</small>
            </span>
          </button>
        </div>
        <div class="vnm-ft">
          <button
            type="button"
            class="vnm-pp"
            :aria-label="playing ? (isEn ? 'Pause slideshow' : 'Dừng tự chuyển') : isEn ? 'Play slideshow' : 'Chạy tự chuyển'"
            @click="togglePlay"
          >
            <i :class="playing ? 'fa-solid fa-pause' : 'fa-solid fa-play'"></i>
          </button>
          <span class="vnm-nx"
            >{{ isEn ? "Next stop:" : "Ga kế tiếp:" }} <b>{{ slides[(idx + 1) % slides.length].st }}</b></span
          >
          <span class="vnm-n">{{ idx + 1 }}/{{ slides.length }}</span>
          <span class="vnm-bar" aria-hidden="true"
            ><span :key="`${idx}-${playing}`" :class="{ run: playing && !hover }"></span
          ></span>
        </div>
      </aside>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useLangStore } from "@/stores/langStore";
import { asset } from "@/utils/imageHelper";
import { SLIDES as slides } from "./homeData";

const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

const DUR = 7000;
const idx = ref(0);
const dir = ref(1);
const hover = ref(false);
const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const playing = ref(!reduced);
const stations = ref([]);
const current = computed(() => slides[idx.value]);
let timer = null;

const go = (n, d = 1, focus = false) => {
  idx.value = (n + slides.length) % slides.length;
  dir.value = d;
  restart();
  if (focus) stations.value[idx.value]?.focus();
};
const tick = () => {
  if (!hover.value) go(idx.value + 1, 1);
};
const restart = () => {
  clearInterval(timer);
  if (playing.value) timer = setInterval(tick, DUR);
};
const togglePlay = () => {
  playing.value = !playing.value;
  restart();
};

let x0 = null;
const onTouchStart = (e) => {
  x0 = e.touches[0].clientX;
};
const onTouchEnd = (e) => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0;
  if (Math.abs(dx) > 50) go(idx.value + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  x0 = null;
};

onMounted(restart);
onBeforeUnmount(() => clearInterval(timer));
watch(hover, (h) => {
  if (!h) restart();
});
</script>

<style scoped>
/* ---------- Hero: tuyến Bắc – Nam ---------- */
.hero2 {
  --hc: var(--bac);
  position: relative;
  overflow: hidden;
  color: #fff;
  background-color: var(--hc);
  transition: background-color 0.6s ease;
}
.hero2.trung {
  --hc: var(--trung);
}
.hero2.nam {
  --hc: var(--nam);
}
.hero2::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(160deg, rgba(20, 10, 5, 0.28), transparent 55%, rgba(255, 255, 255, 0.05));
  pointer-events: none;
}
.h2-scenes {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
.h2-scene {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.6s;
}
.h2-scene.on {
  opacity: 1;
}

.h2-in {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 36px;
  align-items: center;
  padding-top: 36px;
  padding-bottom: 84px;
  min-height: 560px;
}
.h2-stage {
  display: grid;
  touch-action: pan-y;
}
.h2-panel {
  grid-area: 1 / 1;
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 26px;
  align-items: center;
  visibility: hidden;
}
.h2-panel.on {
  visibility: visible;
}
.h2-panel.on .h2-tx {
  animation: slin 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
.hero2.back {
  --dx: -48px;
}
@keyframes slin {
  from {
    opacity: 0;
    transform: translateX(var(--dx, 48px));
  }
}
.h2-tx {
  max-width: 540px;
}
.h2-tx h1,
.h2-tx h2 {
  color: #fff;
  font-size: clamp(38px, 4.6vw, 60px);
  line-height: 1.06;
  font-weight: 800;
  text-wrap: balance;
  margin: 0;
}
.h2-tx p {
  font-size: 16.5px;
  margin: 18px 0 26px;
  opacity: 0.92;
  max-width: 470px;
}
.h2-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.btn-line-light {
  color: #fff;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  background: transparent;
}
.btn-line-light:hover {
  background: #fff;
  color: var(--muc);
  border-color: #fff;
}

.h2-art {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 380px;
}
.h2-art .plate {
  width: min(370px, 92%);
  filter: drop-shadow(0 26px 30px rgba(0, 0, 0, 0.35));
}
.h2-panel.on .plate {
  animation: plin 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
@keyframes plin {
  from {
    transform: rotate(-50deg) scale(0.88);
    opacity: 0;
  }
}

/* Vé món: mép trái khoét tròn như cuống vé tàu */
.tkt {
  position: absolute;
  right: 2%;
  bottom: 6%;
  background: var(--gao);
  color: var(--muc);
  padding: 11px 18px 12px 24px;
  border-radius: 10px;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.28);
  transform: rotate(-3deg);
  transition: transform 0.2s;
  text-decoration: none;
  -webkit-mask: radial-gradient(circle at 0 50%, transparent 8px, #000 8.5px);
  mask: radial-gradient(circle at 0 50%, transparent 8px, #000 8.5px);
}
.tkt::before {
  content: "";
  position: absolute;
  left: 14px;
  top: 10px;
  bottom: 10px;
  border-left: 2px dashed var(--do-2);
}
.tkt:hover {
  transform: rotate(0) translateY(-2px);
  color: var(--muc);
}
.tkt small {
  display: block;
  font-size: 12px;
  color: var(--gom);
}
.tkt b {
  display: block;
  font-family: var(--fd);
  font-size: 21px;
  line-height: 1.2;
}

/* Bản đồ */
.vnm {
  background: var(--gao);
  color: var(--muc);
  border-radius: 22px;
  padding: 14px 14px 10px;
  box-shadow: 0 24px 44px rgba(20, 10, 5, 0.3);
  animation: vnin 0.7s 0.1s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
@keyframes vnin {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
}
.vnm-map {
  position: relative;
}
.vnm-img {
  display: block;
  width: 100%;
  height: auto;
}
.vst {
  --rc: var(--bac);
  position: absolute;
  width: 24px;
  height: 24px;
  margin: -12px 0 0 -12px;
  display: grid;
  place-items: center;
  border: 0;
  padding: 0;
  background: none;
  border-radius: 50%;
  color: var(--muc);
}
.vst.trung {
  --rc: var(--trung);
}
.vst.nam {
  --rc: var(--nam);
}
.vst i {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #fff;
  border: 3px solid var(--rc);
  transition:
    transform 0.25s,
    background-color 0.25s;
}
.vst.on i {
  background: var(--nghe);
  border-color: var(--muc);
  transform: scale(1.35);
}
.vst i.star,
.vst.on i.star {
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 0;
  background: none;
}
.vst i.star svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: var(--son);
  stroke: #fff;
  stroke-width: 1.6;
  stroke-linejoin: round;
  filter: drop-shadow(0 1px 1.5px rgba(40, 20, 10, 0.35));
  transition: fill 0.25s;
}
.vst.on i.star {
  transform: scale(1.2);
}
.vst.on i.star svg {
  fill: var(--nghe);
  stroke: var(--muc);
}
.vst span {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  white-space: nowrap;
  background: rgba(251, 246, 236, 0.92);
  padding: 3px 8px 4px;
  border-radius: 8px;
  text-align: left;
  line-height: 1.15;
  box-shadow: 0 1px 0 rgba(60, 35, 15, 0.08);
}
.vst span::before {
  content: "";
  position: absolute;
  border-color: rgba(60, 35, 15, 0.4);
  border-style: solid;
  border-width: 0;
}
.vst.bac span {
  left: calc(100% + 30px);
}
.vst.bac span::before {
  right: 100%;
  top: 50%;
  width: 32px;
  border-top-width: 1px;
}
.vst.trung span {
  right: calc(100% + 12px);
  text-align: right;
}
.vst.trung span::before {
  left: 100%;
  top: 50%;
  width: 14px;
  border-top-width: 1px;
}
.vst.nam span {
  left: calc(50% + 30px);
  top: calc(50% + 24px);
  transform: none;
}
.vst.nam span::before {
  left: -30px;
  top: -24px;
  width: 34px;
  border-top-width: 1px;
  transform-origin: 0 0;
  transform: rotate(38.7deg);
}
.vst b {
  display: block;
  font-family: var(--fd);
  font-size: 15.5px;
}
.vst.on b {
  color: var(--rc);
}
.vst small {
  font-size: 11px;
  color: var(--gom);
}
.vst:hover span {
  background: #fff;
}
.vst:focus-visible {
  outline: 2px solid var(--muc);
  outline-offset: 2px;
}

.vnm-ft {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 6px;
  padding-top: 9px;
  border-top: 1px dashed var(--do-2);
  font-size: 13px;
}
.vnm-pp {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 0;
  background: var(--muc);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 12px;
}
.vnm-pp:hover {
  background: var(--son);
}
.vnm-n {
  margin-left: auto;
  color: var(--gom);
  font-variant-numeric: tabular-nums;
}
.hero2.paused .vnm-nx {
  opacity: 0.6;
}
/* tiến trình slide: vạch đường ray chạy dọc mép trên chân thẻ */
.vnm-bar {
  position: absolute;
  left: 0;
  right: 0;
  top: -1px;
  height: 2px;
  overflow: hidden;
}
.vnm-bar span {
  display: block;
  height: 100%;
  width: 0;
  background: var(--hc, var(--son));
}
.vnm-bar span.run {
  animation: prog 7s linear forwards;
}
@keyframes prog {
  to {
    width: 100%;
  }
}

@media (max-width: 1100px) {
  .h2-in {
    grid-template-columns: minmax(0, 1fr) 260px;
  }
  .h2-panel {
    grid-template-columns: 1fr;
  }
  .h2-art {
    min-height: 260px;
  }
  .h2-art .plate {
    width: min(280px, 70%);
  }
}
@media (max-width: 860px) {
  .h2-in {
    grid-template-columns: 1fr;
    padding-bottom: 72px;
    min-height: auto;
  }
  .h2-panel {
    grid-template-columns: 1fr;
  }
  .h2-art {
    min-height: 220px;
  }
  .h2-art .plate {
    width: min(240px, 64%);
  }
  .vnm {
    max-width: 340px;
    width: 100%;
    justify-self: center;
  }
}
/* Mobile: đĩa món lên trên, bản đồ thu nhỏ nằm góc phải, chỉ hiện nhãn ga đang chọn */
@media (max-width: 600px) {
  .h2-in {
    gap: 0;
    padding-top: 16px;
    padding-bottom: 66px;
  }
  .h2-panel {
    gap: 4px;
  }
  .h2-art {
    order: -1;
    min-height: 0;
    height: 240px;
    justify-items: start;
  }
  .h2-art .plate {
    width: 172px;
  }
  .tkt {
    right: auto;
    left: 0;
    bottom: 2px;
    padding: 8px 14px 9px 22px;
  }
  .tkt b {
    font-size: 17px;
  }
  .vnm {
    position: absolute;
    top: 14px;
    right: 12px;
    width: 152px;
    max-width: none;
    padding: 8px 8px 6px;
    border-radius: 16px;
  }
  .vst {
    width: 22px;
    height: 22px;
    margin: -11px 0 0 -11px;
  }
  .vst i {
    width: 10px;
    height: 10px;
    border-width: 2px;
  }
  .vst i.star,
  .vst.on i.star {
    width: 17px;
    height: 17px;
  }
  .vst span {
    display: none;
    padding: 2px 6px 3px;
    border-radius: 6px;
  }
  .vst.on span {
    display: block;
  }
  .vst b {
    font-size: 12.5px;
  }
  .vst small,
  .vnm-nx {
    display: none;
  }
  .vst.bac span {
    left: calc(100% + 12px);
  }
  .vst.bac span::before {
    width: 14px;
  }
  .vst.trung span {
    right: calc(100% + 4px);
  }
  .vst.trung span::before {
    width: 6px;
  }
  .vst.nam span {
    left: calc(50% + 14px);
    top: calc(50% + 12px);
  }
  .vst.nam span::before {
    left: -14px;
    top: -12px;
    width: 18px;
    transform: rotate(40.6deg);
  }
  .vnm-ft {
    margin-top: 2px;
    padding-top: 5px;
    font-size: 12px;
  }
  .vnm-pp {
    width: 28px;
    height: 28px;
  }
  .h2-tx h1,
  .h2-tx h2 {
    font-size: 33px;
  }
  .h2-tx p {
    font-size: 15px;
    margin: 12px 0 18px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .h2-panel.on .h2-tx,
  .h2-panel.on .plate,
  .vnm,
  .vnm-bar span.run {
    animation: none;
  }
  .h2-scene,
  .hero2 {
    transition: none;
  }
}
</style>
