<template>
  <svg class="vn-svg" viewBox="0 0 330 418" aria-hidden="true">
    <defs>
      <clipPath v-for="(r, n) in VN_REGIONS" :id="`vc-${r.k}`" :key="r.k">
        <rect :x="r.clip.x" :y="r.clip.y" :width="r.clip.w" :height="n === active ? r.clip.h * fill : 0" />
      </clipPath>
    </defs>
    <text class="vn-sea" x="128" y="132">{{ en ? "East Sea" : "Biển Đông" }}</text>
    <rect class="vn-box" x="223" y="163" width="58" height="50" rx="10" />
    <rect class="vn-box" x="240" y="309" width="86" height="106" rx="12" />
    <!-- miền nhạt làm nền; lớp đậm cắt theo clipPath để "tô dần" theo tiến trình slide -->
    <g v-for="(r, n) in VN_REGIONS" :key="r.k" :class="['vn-r', r.k, { on: n === active }]" @click="$emit('select', n)">
      <path class="b" :d="r.d" />
      <path class="f" :d="r.d" :clip-path="`url(#vc-${r.k})`" />
    </g>
    <path class="vn-rail" :d="VN_RAIL" />
    <text class="vn-lb" x="252" y="227" text-anchor="middle">
      <tspan class="qd">{{ en ? "" : "Q.đ." }}</tspan>
      Hoàng Sa
      <tspan class="pv" x="252" dy="15">Đà Nẵng</tspan>
    </text>
    <text class="vn-lb" x="281" y="281" text-anchor="middle">
      <tspan class="qd">{{ en ? "" : "Q.đ." }}</tspan>
      Trường Sa
      <tspan class="pv" x="281" dy="15">Khánh Hòa</tspan>
    </text>
  </svg>
</template>

<script setup>
import { VN_RAIL, VN_REGIONS } from "./vnMapData";

defineProps({
  active: { type: Number, default: 0 },
  /** 0..1: phần miền đang chọn đã được tô */
  fill: { type: Number, default: 1 },
  en: { type: Boolean, default: false },
});
defineEmits(["select"]);
</script>

<style scoped>
.vn-svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}
.vn-r {
  --rc: var(--bac);
  cursor: pointer;
}
.vn-r.trung {
  --rc: var(--trung);
}
.vn-r.nam {
  --rc: var(--nam);
}
.vn-r .b {
  fill: var(--rc);
  fill-opacity: 0.2;
  stroke: var(--gao);
  stroke-width: 1.3;
  stroke-linejoin: round;
  transition: fill-opacity 0.3s;
}
.vn-r:hover .b {
  fill-opacity: 0.34;
}
.vn-r.on .b {
  fill-opacity: 0.32;
}
.vn-r .f {
  fill: var(--rc);
  stroke: var(--gao);
  stroke-width: 1.3;
  stroke-linejoin: round;
}
.vn-r .f,
.vn-box,
.vn-rail,
.vn-lb,
.vn-sea {
  pointer-events: none;
}
clipPath rect {
  transition: height 0.1s linear;
}
.vn-rail {
  fill: none;
  stroke: var(--muc);
  stroke-opacity: 0.5;
  stroke-width: 1.5;
  stroke-dasharray: 4 3;
  stroke-linecap: round;
}
.vn-box {
  fill: none;
  stroke: var(--trung);
  stroke-opacity: 0.45;
  stroke-dasharray: 3 3;
}
.vn-lb {
  font-size: 13px;
  font-weight: 700;
  fill: var(--muc);
}
.vn-lb .pv {
  font-weight: 400;
  fill: var(--gom);
  font-size: 12px;
}
.vn-sea {
  font-family: var(--fd);
  font-style: italic;
  font-size: 16px;
  fill: #9c8670;
}
@media (max-width: 600px) {
  .vn-lb {
    font-size: 23px;
  }
  .vn-lb .qd,
  .vn-lb .pv,
  .vn-sea {
    display: none;
  }
}
</style>
