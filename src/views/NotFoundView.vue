<template>
  <main class="qn nf">
    <router-link to="/" class="brand" :aria-label="isEn ? '3 Mien Cua home' : 'Trang chủ 3 Miền Cua'">
      <img :src="asset('brand/trong-dong/trong-dong-son.svg')" alt="" width="34" height="34" />
      <span>3 Miền Cua</span>
    </router-link>

    <div class="empty">
      <div class="drum" aria-hidden="true">
        <img :src="asset('brand/trong-dong/trong-dong-son.svg')" alt="" />
        <b>404</b>
      </div>
      <span class="kick">{{ isEn ? "Page not found" : "Không tìm thấy trang" }}</span>
      <h1>{{ isEn ? "You took a wrong turn!" : "Lạc đường rồi!" }}</h1>
      <p>
        {{
          isEn
            ? "This page is not on our menu. It may have moved or the link is mistyped."
            : "Trang bạn tìm không có trong thực đơn. Có thể đường dẫn đã đổi hoặc gõ nhầm."
        }}
      </p>
      <div class="acts">
        <router-link to="/" class="btn pri"><i class="fa-solid fa-house"></i> {{ isEn ? "Home" : "Về trang chủ" }}</router-link>
        <router-link to="/thuc-don" class="btn ghost">{{ isEn ? "See the menu" : "Xem thực đơn" }}</router-link>
        <router-link to="/dat-ban" class="btn ghost">{{ isEn ? "Book a table" : "Đặt bàn" }}</router-link>
      </div>
      <p class="small help">
        {{ isEn ? "Need help? Call" : "Cần hỗ trợ? Gọi" }} <a href="tel:19001234">1900 1234</a> ·
        <router-link to="/tra-cuu">{{ isEn ? "Track a booking" : "Tra cứu đặt bàn" }}</router-link>
      </p>
    </div>
  </main>
</template>

<script setup>
import { computed } from "vue";
import { useLangStore } from "../stores/langStore";
import { asset } from "../utils/imageHelper";

const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);
</script>

<style scoped>
.nf {
  min-height: 100vh;
  background: var(--gao);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 20px 48px;
}
.brand {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: var(--fd);
  font-size: 20px;
  font-weight: 700;
  color: var(--muc);
  text-decoration: none;
}
.empty {
  margin: auto 0;
  max-width: 520px;
}
.drum {
  position: relative;
  width: 160px;
  height: 160px;
  margin: 0 auto 18px;
}
.drum img {
  width: 100%;
  height: 100%;
  opacity: 0.25;
  animation: spin 40s linear infinite;
}
.drum b {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-family: var(--fd);
  font-size: 48px;
  color: var(--son);
}
.empty h1 {
  font-family: var(--fd);
  font-size: 34px;
  margin: 4px 0 8px;
}
.acts {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}
.help {
  margin: 22px 0 0;
}
.help a {
  color: var(--son);
  font-weight: 700;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .drum img {
    animation: none;
  }
}
</style>
