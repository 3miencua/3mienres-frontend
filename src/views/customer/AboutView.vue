<template>
  <div class="qn wrap-n" style="max-width: 940px; padding-bottom: 64px">
    <nav class="crumb" aria-label="breadcrumb">
      <router-link to="/">{{ isEn ? "Home" : "Trang chủ" }}</router-link>
      <i class="fa-solid fa-chevron-right"></i>
      <b>{{ isEn ? "Our Story" : "Câu chuyện" }}</b>
    </nav>

    <section class="ab-hero box">
      <span class="kick">{{ isEn ? "Since 2019" : "Từ 2019" }}</span>
      <h1>{{ isEn ? "Three regions, one table" : "Ba miền, một mái nhà" }}</h1>
      <p>
        {{
          isEn
            ? "Three friends from Hanoi, Hue, and Can Tho opened a warm kitchen to bring authentic regional crab recipes together in one place."
            : "Ba người bạn từ Hà Nội, Huế và Cần Thơ cùng mở một căn bếp nhỏ để giữ trọn vị cua quê nhà Bắc – Trung – Nam trên cùng một mâm cơm."
        }}
      </p>
      <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px">
        <router-link to="/thuc-don" class="btn pri">{{ isEn ? "Explore Menu" : "Khám phá Thực đơn" }}</router-link>
        <router-link to="/dat-ban" class="btn ghost">{{ isEn ? "Book a Table" : "Đặt bàn ngay" }}</router-link>
      </div>
    </section>

    <div class="ab-pillars">
      <article class="box">
        <span class="badge-region-bac" style="padding: 3px 10px; border-radius: 999px; color: #fff; font-size: 12px">Miền Bắc</span>
        <h3 style="margin-top: 10px">Thanh tao & Tinh tế</h3>
        <p class="muted">Canh riêu cua đồng, nem cua bể Hải Phòng giòn rụm, nêm nếm nhẹ nhàng giữ vị ngọt tự nhiên.</p>
      </article>
      <article class="box">
        <span class="badge-region-trung" style="padding: 3px 10px; border-radius: 999px; color: #fff; font-size: 12px">Miền Trung</span>
        <h3 style="margin-top: 10px">Đậm đà & Cay nồng</h3>
        <p class="muted">Cua rang muối ớt xiêm xanh, bún riêu cua Huế nồng nàn hương sả ớt và mắm ruốc.</p>
      </article>
      <article class="box">
        <span class="badge-region-nam" style="padding: 3px 10px; border-radius: 999px; color: #fff; font-size: 12px">Miền Nam</span>
        <h3 style="margin-top: 10px">Phóng khoáng & Ngọt lành</h3>
        <p class="muted">Cua Cà Mau rang me, lẩu cua bầu nấu mẻ, đậm vị nước dừa tươi miền Tây sông nước.</p>
      </article>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useLangStore } from "@/stores/langStore";

const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);
</script>

<style scoped>
.ab-hero {
  background: linear-gradient(135deg, #fbf6ec 0%, #f3eadb 100%);
  border-left: 4px solid var(--son);
  margin-bottom: 20px;
}
.ab-pillars {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
@media (max-width: 760px) {
  .ab-pillars {
    grid-template-columns: 1fr;
  }
}
</style>
