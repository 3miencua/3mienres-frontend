<template>
  <div class="row g-3 g-lg-4" role="status" aria-live="polite">
    <span class="visually-hidden">Đang tải thực đơn</span>
    <div v-for="n in count" :key="n" :class="colClass" aria-hidden="true">
      <div class="sk">
        <div class="sk-pic" :style="{ height: imageHeight }">
          <img src="/placeholders/dish.svg" alt="" />
        </div>
        <div class="sk-bd">
          <span class="sk-line" style="width: 38%; height: 10px"></span>
          <span class="sk-line" style="width: 80%; height: 18px"></span>
          <span class="sk-line" style="width: 92%"></span>
          <span class="sk-line" style="width: 64%"></span>
          <div class="sk-ft">
            <span class="sk-line sk-price"></span>
            <span class="sk-btn"></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  count: { type: Number, default: 8 },
  colClass: { type: String, default: "col-sm-6 col-md-4 col-lg-3" },
  imageHeight: { type: String, default: "auto" },
});
</script>

<style scoped>
.sk {
  height: 100%;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  overflow: hidden;
  user-select: none;
}
.sk-pic {
  aspect-ratio: 1 / 0.86;
  background: var(--do);
  display: grid;
  place-items: center;
  overflow: hidden;
}
.sk-pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.9;
}
.sk-bd {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sk-line,
.sk-btn {
  display: block;
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--do) 0%, var(--do-2) 50%, var(--do) 100%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite ease-in-out;
}
.sk-ft {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}
.sk-price {
  width: 72px;
  height: 20px;
  background: linear-gradient(90deg, var(--son-l) 0%, #f6d3cb 50%, var(--son-l) 100%);
  background-size: 200% 100%;
}
.sk-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}
@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .sk-line,
  .sk-btn {
    animation: none;
  }
}
</style>
