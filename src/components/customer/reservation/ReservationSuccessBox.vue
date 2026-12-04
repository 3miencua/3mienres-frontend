<template>
  <div class="ok-l">
    <div class="ticket">
      <div class="th">
        <span class="small"
          ><i class="fa-solid fa-circle-check"></i> {{ isEnglish ? "Booking confirmed" : "Đặt bàn thành công" }}</span
        >
        <h1>{{ isEnglish ? "See you soon," : "Hẹn gặp" }} {{ successData.reservation.customerName }}!</h1>
      </div>
      <div class="tb">
        <span class="kick">{{ isEnglish ? "Booking code" : "Mã đặt bàn" }}</span>
        <div class="code">{{ successData.reservation.reservationCode }}</div>

        <div v-if="successData.isCombinedTable" class="alert info">
          <i class="fa-solid fa-puzzle-piece"></i>
          <span>
            {{
              isEnglish
                ? `For ${successData.reservation.guestsCount} guests we joined neighbouring tables for you.`
                : `Đoàn ${successData.reservation.guestsCount} người nên hệ thống đã ghép các bàn kề nhau cho bạn.`
            }}
          </span>
        </div>

        <div class="qr-w">
          <CheckInQRCard :reservation="successData.reservation" :is-english="isEnglish" :qr-size="160" />
        </div>

        <div v-if="successData.deposit && successData.deposit.amount > 0" class="box tint dep">
          <h4><i class="fa-solid fa-money-bill-transfer"></i> {{ isEnglish ? "Pay the deposit" : "Thanh toán cọc" }}</h4>
          <p class="small muted">
            {{
              isEnglish
                ? `Scan the VietQR code with your banking app to pay ${successData.deposit.amount.toLocaleString("vi-VN")}đ.`
                : `Quét mã VietQR bằng ứng dụng ngân hàng để chuyển ${successData.deposit.amount.toLocaleString("vi-VN")}đ.`
            }}
          </p>
          <img
            v-if="successData.deposit.qrCodeUrl"
            :src="successData.deposit.qrCodeUrl"
            :alt="isEnglish ? 'VietQR deposit code' : 'Mã VietQR đặt cọc'"
            class="vqr"
          />
          <dl class="kv">
            <dt>{{ isEnglish ? "Bank" : "Ngân hàng" }}</dt>
            <dd>{{ successData.deposit.bankInfo.bankId }} · {{ successData.deposit.bankInfo.accountName }}</dd>
            <dt>{{ isEnglish ? "Account no." : "Số tài khoản" }}</dt>
            <dd>{{ successData.deposit.bankInfo.accountNo }}</dd>
            <dt>{{ isEnglish ? "Transfer note" : "Nội dung" }}</dt>
            <dd class="memo">COC {{ successData.reservation.reservationCode }}</dd>
          </dl>
          <router-link
            :to="`/thanh-toan/coc/${successData.reservation.reservationCode}`"
            class="btn pri block"
            @click="rememberPhone"
          >
            <i class="fa-solid fa-credit-card"></i>
            {{ isEnglish ? "Pay online with VNPay or MoMo" : "Trả cọc online qua VNPay hoặc MoMo" }}
          </router-link>
          <button v-if="demoPayment" type="button" class="btn dark block demo" @click="$emit('demo-deposit')">
            <i class="fa-solid fa-bolt"></i> [DEMO] Giả lập nộp cọc thành công
          </button>
        </div>

        <div class="acts">
          <router-link :to="`/tra-cuu?code=${successData.reservation.reservationCode}`" class="btn ghost">
            {{ isEnglish ? "View status" : "Xem trạng thái" }}
          </router-link>
          <button type="button" class="btn ghost" @click="$emit('reset')">
            {{ isEnglish ? "Book another table" : "Đặt thêm bàn" }}
          </button>
          <router-link to="/" class="btn dark">
            <i class="fa-solid fa-house"></i> {{ isEnglish ? "Home" : "Trang chủ" }}
          </router-link>
        </div>
      </div>
    </div>

    <aside class="box side">
      <h4>{{ isEnglish ? "What happens next" : "Tiếp theo" }}</h4>
      <ol class="timeline">
        <li class="d">
          <b>{{ isEnglish ? "Booking received" : "Đã nhận đặt bàn" }}</b>
          <small>{{ isEnglish ? "Your table is held." : "Bàn đã được giữ cho bạn." }}</small>
        </li>
        <li v-if="successData.deposit && successData.deposit.amount > 0">
          <b>{{ isEnglish ? "Pay the deposit" : "Chuyển cọc" }}</b>
          <small>{{ isEnglish ? "Confirms the booking." : "Để xác nhận đặt bàn." }}</small>
        </li>
        <li>
          <b>{{ isEnglish ? "Arrive and check in" : "Đến và check-in" }}</b>
          <small>{{ isEnglish ? "Show the QR at the door." : "Đưa mã QR cho nhân viên đón." }}</small>
        </li>
        <li>
          <b>{{ isEnglish ? "Enjoy your meal" : "Thưởng thức bữa ăn" }}</b>
          <small>{{ isEnglish ? "The deposit is deducted from the bill." : "Tiền cọc được trừ vào hóa đơn." }}</small>
        </li>
      </ol>
      <p class="small muted">{{ isEnglish ? "Need to change something? Call" : "Cần đổi lịch? Gọi" }} <b>1900 1234</b>.</p>
    </aside>
  </div>
</template>

<script setup>
import CheckInQRCard from "./CheckInQRCard.vue";

const props = defineProps({
  successData: {
    type: Object,
    required: true,
  },
  isEnglish: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["demo-deposit", "reset"]);

const demoPayment = import.meta.env.VITE_DEMO_PAYMENT === "true";

// Trang thanh toán cần số điện thoại để xác minh khách vãng lai; giữ trong tab hiện tại, không đưa lên URL
function rememberPhone() {
  const r = props.successData.reservation;
  if (r.customerPhone) sessionStorage.setItem(`pay:phone:${r.reservationCode}`, r.customerPhone);
}
</script>

<style scoped>
.ok-l {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 24px;
  align-items: start;
  padding-bottom: 60px;
}
.th .small {
  opacity: 0.9;
}
.code {
  color: var(--son);
  margin-bottom: 16px;
}
.qr-w {
  margin: 16px 0;
}
.dep h4 i {
  color: var(--son);
}
.vqr {
  display: block;
  max-width: 240px;
  width: 100%;
  margin: 0 auto 14px;
  border-radius: var(--r-sm);
  border: 1px solid var(--line);
}
.memo {
  color: var(--son);
  font-weight: 700;
}
.demo {
  margin-top: 8px;
}
.acts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}
.side {
  margin: 0;
}
@media (max-width: 860px) {
  .ok-l {
    grid-template-columns: 1fr;
  }
}
</style>
