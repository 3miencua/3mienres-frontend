<template>
  <footer class="site-ft mt-auto">
    <img class="ft-drum" src="/logo-3mien-cua.svg" alt="" aria-hidden="true" />
    <div class="container cols">
      <div class="ft-brand">
        <router-link to="/" class="ft-logo">
          <img src="/logo-3mien-cua.svg" alt="" width="44" height="44" />
          <b>3 Miền Cua</b>
        </router-link>
        <p>
          {{
            isEn
              ? "Home cooking from the North, Centre and South. Dine in, pre-order with your booking, or have it delivered."
              : "Món nhà ba miền Bắc, Trung, Nam. Ăn tại quán, đặt món trước khi đặt bàn, hoặc gọi giao tận nơi."
          }}
        </p>
        <div class="ft-social">
          <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook"></i></a>
          <a href="#" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
          <a href="#" aria-label="TikTok"><i class="fa-brands fa-tiktok"></i></a>
        </div>
      </div>

      <nav :aria-label="isEn ? 'Footer' : 'Chân trang'">
        <h2>{{ isEn ? "Eat with us" : "Ghé quán" }}</h2>
        <router-link to="/thuc-don">{{ isEn ? "Menu" : "Thực đơn" }}</router-link>
        <router-link to="/dat-ban">{{ isEn ? "Book a table" : "Đặt bàn" }}</router-link>
        <router-link to="/tra-cuu">{{ isEn ? "Find my booking" : "Tra cứu đơn" }}</router-link>
        <router-link to="/hang-thanh-vien">{{ isEn ? "Membership" : "Hội viên" }}</router-link>
      </nav>

      <div>
        <h2>{{ isEn ? "Contact" : "Liên hệ" }}</h2>
        <span>{{ isEn ? "Open daily, 10:00 to 23:00" : "Mở cửa mỗi ngày, 10:00 đến 23:00" }}</span>
        <a href="tel:19001234">1900 1234</a>
        <a href="mailto:info@3miencua.vn">info@3miencua.vn</a>
        <span>123 Đường 3 Tháng 2, Quận 10, TP. Hồ Chí Minh</span>
      </div>

      <div>
        <h2>{{ isEn ? "Tell us how we did" : "Góp ý cho quán" }}</h2>
        <p>
          {{
            isEn
              ? "Something good or something off? We read every message."
              : "Món ngon hay chỗ nào chưa ổn, quán đều đọc từng góp ý."
          }}
        </p>
        <button type="button" class="btn btn-outline-light btn-sm px-3" @click="showFeedbackModal = true">
          {{ isEn ? "Send feedback" : "Gửi góp ý" }}
        </button>
      </div>
    </div>

    <div class="container bot">
      <span>© 2026 3 Miền Cua</span>
      <router-link to="/login">{{ isEn ? "Staff sign-in" : "Nhân viên đăng nhập" }}</router-link>
    </div>

    <FeedbackModal :show="showFeedbackModal" :is-english="isEn" @close="showFeedbackModal = false" />
  </footer>
</template>

<script setup>
import { computed, ref } from "vue";
import { useLangStore } from "../stores/langStore";
import FeedbackModal from "./customer/FeedbackModal.vue";

const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);
const showFeedbackModal = ref(false);
</script>

<style scoped>
.site-ft {
  position: relative;
  overflow: hidden;
  background: #1e140d;
  color: #cdbba4;
  padding: 52px 0 22px;
  font-size: 14px;
}
/* vân trống đồng mờ ở góc, nhắc lại logo */
.ft-drum {
  position: absolute;
  right: -120px;
  bottom: -140px;
  width: 420px;
  opacity: 0.05;
  pointer-events: none;
  filter: grayscale(1) brightness(3);
}
.cols {
  position: relative;
  display: grid;
  grid-template-columns: 1.5fr 1fr 1.2fr 1.2fr;
  gap: 32px;
}
.ft-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  margin-bottom: 12px;
}
.ft-logo b {
  font-family: var(--fd);
  font-size: 26px;
  font-weight: 800;
  color: #fff;
}
.ft-brand p,
.cols p {
  line-height: 1.6;
  max-width: 34ch;
  margin-bottom: 14px;
}
h2 {
  font-family: var(--fd);
  font-size: 18px;
  font-weight: 800;
  color: #fff;
  margin: 0 0 12px;
}
.cols a,
.cols span {
  display: block;
  padding: 3px 0;
  color: #cdbba4;
  text-decoration: none;
}
.cols a:hover {
  color: var(--nghe);
}
.ft-social {
  display: flex;
  gap: 14px;
  font-size: 20px;
}
.ft-social a {
  display: inline;
}
.bot {
  position: relative;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  border-top: 1px solid #3a2a1e;
  margin-top: 32px;
  padding-top: 18px;
  font-size: 12.5px;
}
.bot a {
  color: #cdbba4;
}
.bot a:hover {
  color: var(--nghe);
}
@media (max-width: 991.98px) {
  .cols {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 575.98px) {
  .cols {
    grid-template-columns: 1fr;
    gap: 26px;
  }
}
</style>
