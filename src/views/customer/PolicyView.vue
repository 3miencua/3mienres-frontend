<template>
  <div class="qn wrap-n" style="max-width: 900px; padding-bottom: 64px">
    <nav class="crumb" aria-label="breadcrumb">
      <router-link to="/">{{ isEn ? "Home" : "Trang chủ" }}</router-link>
      <i class="fa-solid fa-chevron-right"></i>
      <b>{{ isEn ? "Policy" : "Chính sách" }}</b>
    </nav>

    <div class="page-h">
      <div>
        <span class="kick">{{ isEn ? "Clear from the start" : "Rõ ràng từ đầu" }}</span>
        <h1>{{ isEn ? "Booking, Cancellation & Refund Policy" : "Chính sách đặt bàn, hủy & hoàn tiền" }}</h1>
      </div>
    </div>

    <div class="pol-grid">
      <section class="box">
        <h3><i class="fa-solid fa-coins" style="color: var(--son)"></i> {{ isEn ? "3-Tier Deposit Refund" : "Hoàn tiền cọc 3 mức" }}</h3>
        <ul class="pol-list">
          <li><strong>{{ isEn ? "More than 24 hours before:" : "Hủy trước > 24 giờ:" }}</strong> {{ isEn ? "100% deposit refund." : "Hoàn 100% tiền cọc." }}</li>
          <li><strong>{{ isEn ? "6 to 24 hours before:" : "Hủy trước 6 – 24 giờ:" }}</strong> {{ isEn ? "50% deposit refund." : "Hoàn 50% tiền cọc." }}</li>
          <li><strong>{{ isEn ? "Less than 6 hours:" : "Hủy dưới 6 giờ:" }}</strong> {{ isEn ? "Deposit forfeited to cover reserved tables." : "Không hoàn cọc để bù chi phí giữ bàn." }}</li>
          <li><strong>{{ isEn ? "Cancelled by restaurant:" : "Nhà hàng chủ động hủy:" }}</strong> {{ isEn ? "100% automatic refund." : "Hoàn 100% không điều kiện." }}</li>
        </ul>
      </section>

      <section class="box">
        <h3><i class="fa-regular fa-clock" style="color: var(--nghe-d)"></i> {{ isEn ? "Slot & Hold Rules" : "Quy định giữ chỗ" }}</h3>
        <ul class="pol-list">
          <li>{{ isEn ? "Time slots are aligned to a 15-minute grid." : "Khung giờ đặt bàn được chia chuẩn theo lưới 15 phút." }}</li>
          <li>{{ isEn ? "Unpaid bookings hold the table temporarily for 10 minutes." : "Đơn chờ thanh toán cọc được giữ bàn tạm trong 10 phút." }}</li>
          <li>{{ isEn ? "Fixed deposit is 200,000đ per table reservation." : "Tiền cọc giữ bàn cố định 200.000đ / đơn đặt bàn." }}</li>
        </ul>
      </section>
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
.pol-grid {
  display: grid;
  gap: 16px;
}
.pol-grid h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.pol-list {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 8px;
}
</style>
