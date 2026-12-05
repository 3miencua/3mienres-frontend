<template>
  <div class="qn wrap-n" style="max-width: 1040px; padding-bottom: 64px">
    <nav class="crumb" aria-label="breadcrumb">
      <router-link to="/">{{ isEn ? "Home" : "Trang chủ" }}</router-link>
      <i class="fa-solid fa-chevron-right"></i>
      <b>{{ isEn ? "Takeaway & Delivery" : "Mang đi & Giao hàng" }}</b>
    </nav>

    <div class="page-h">
      <div>
        <span class="kick">{{ isEn ? "Channel B · Takeaway" : "Kênh B · Mang đi & Giao hàng" }}</span>
        <h1>{{ isEn ? "Your Takeaway Order" : "Giỏ hàng Mang đi" }}</h1>
      </div>
    </div>

    <!-- Đã đặt hàng thành công -->
    <div v-if="createdOrder" class="box tk-done">
      <div class="ei"><i class="fa-solid fa-circle-check" style="color: var(--la)"></i></div>
      <h2>{{ isEn ? "Order placed!" : "Đặt đơn thành công!" }}</h2>
      <p>
        {{ isEn ? "Order code:" : "Mã đơn hàng của bạn:" }}
        <strong style="color: var(--son)">{{ createdOrder.orderCode || createdOrder.code || createdOrder._id }}</strong>
      </p>
      <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 14px">
        <router-link to="/thuc-don" class="btn pri">{{ isEn ? "Order more" : "Tiếp tục chọn món" }}</router-link>
        <button type="button" class="btn ghost" @click="createdOrder = null">{{ isEn ? "Close" : "Đóng" }}</button>
      </div>
    </div>

    <!-- Giỏ trống -->
    <div v-else-if="!cartStore.items.length" class="box empty">
      <div class="ei"><i class="fa-solid fa-bag-shopping"></i></div>
      <h3>{{ isEn ? "Your takeaway cart is empty" : "Giỏ mang đi đang trống" }}</h3>
      <p>{{ isEn ? "Pick your favorite crab dishes or curated set menus." : "Chọn ngay món cua đặc sản hoặc mâm cơm để thưởng thức tại nhà." }}</p>
      <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap">
        <router-link to="/thuc-don" class="btn pri">{{ isEn ? "Explore Menu" : "Xem Thực đơn" }}</router-link>
        <router-link to="/mam-com" class="btn ghost">{{ isEn ? "View Set Menus" : "Xem Mâm cơm" }}</router-link>
      </div>
    </div>

    <!-- Giỏ có món + Form đặt -->
    <div v-else class="tk-grid">
      <section class="box">
        <div class="tk-head">
          <h3>{{ isEn ? "Selected items" : "Món đã chọn" }} ({{ cartStore.itemCount }})</h3>
          <button type="button" class="btn ghost sm" @click="cartStore.clearCart()">
            {{ isEn ? "Clear all" : "Xóa giỏ" }}
          </button>
        </div>

        <div class="tk-items">
          <div v-for="item in cartStore.items" :key="item.id" class="tk-row">
            <div class="tk-info">
              <strong>{{ item.name }}</strong>
              <span class="muted small">{{ Number(item.price).toLocaleString("vi-VN") }}đ</span>
            </div>
            <div class="tk-qty">
              <button type="button" aria-label="Giảm" @click="cartStore.updateQty(item.id, item.qty - 1)">-</button>
              <span>{{ item.qty }}</span>
              <button type="button" aria-label="Tăng" @click="cartStore.updateQty(item.id, item.qty + 1)">+</button>
            </div>
            <strong class="tk-line">{{ (item.price * item.qty).toLocaleString("vi-VN") }}đ</strong>
          </div>
        </div>

        <!-- Áp voucher -->
        <div class="tk-voucher">
          <input v-model="voucherCode" :placeholder="isEn ? 'Voucher code (optional)' : 'Nhập mã ưu đãi (nếu có)'" />
          <button type="button" class="btn dark sm" :disabled="!voucherCode.trim()" @click="applyVoucher">
            {{ isEn ? "Apply" : "Áp dụng" }}
          </button>
        </div>
        <p v-if="voucherMsg" class="small" :style="{ color: discount > 0 ? 'var(--la)' : 'var(--son)', marginTop: '6px' }">
          {{ voucherMsg }}
        </p>

        <div class="tk-sum">
          <div>
            <span>{{ isEn ? "Subtotal" : "Tạm tính" }}</span>
            <span>{{ cartStore.subtotal.toLocaleString("vi-VN") }}đ</span>
          </div>
          <div v-if="discount > 0">
            <span>{{ isEn ? "Voucher discount" : "Giảm giá voucher" }}</span>
            <span style="color: var(--la)">-{{ discount.toLocaleString("vi-VN") }}đ</span>
          </div>
          <div class="tk-total">
            <span>{{ isEn ? "Estimated total" : "Tổng tạm tính" }}</span>
            <span>{{ finalTotal.toLocaleString("vi-VN") }}đ</span>
          </div>
        </div>
      </section>

      <form class="box" @submit.prevent="submitOrder">
        <h3 style="margin-bottom: 14px">{{ isEn ? "Delivery & Payment" : "Thông tin nhận món" }}</h3>

        <div class="fld">
          <label for="tk-name">{{ isEn ? "Full name" : "Họ và tên" }}</label>
          <input id="tk-name" v-model="form.customerName" required />
        </div>

        <div class="row2">
          <div class="fld">
            <label for="tk-phone">{{ isEn ? "Phone" : "Số điện thoại" }}</label>
            <input id="tk-phone" v-model="form.phone" type="tel" required />
          </div>
          <div class="fld">
            <label for="tk-email">Email</label>
            <input id="tk-email" v-model="form.email" type="email" />
          </div>
        </div>

        <div class="fld">
          <label>{{ isEn ? "Fulfillment" : "Hình thức nhận" }}</label>
          <div class="tk-pills">
            <button type="button" :class="{ on: form.fulfillment === 'PICKUP' }" @click="form.fulfillment = 'PICKUP'">
              {{ isEn ? "Self pickup" : "Tự đến lấy tại quán" }}
            </button>
            <button type="button" :class="{ on: form.fulfillment === 'DELIVERY' }" @click="form.fulfillment = 'DELIVERY'">
              {{ isEn ? "Delivery" : "Giao tận nơi" }}
            </button>
          </div>
        </div>

        <template v-if="form.fulfillment === 'DELIVERY'">
          <div class="fld">
            <label for="tk-line">{{ isEn ? "Street address" : "Địa chỉ giao" }}</label>
            <input id="tk-line" v-model="form.address.line" :placeholder="isEn ? 'House no, street...' : 'Số nhà, tên đường...'" required />
          </div>
          <div class="row2">
            <div class="fld">
              <label for="tk-ward">{{ isEn ? "Ward" : "Phường / Xã" }}</label>
              <input id="tk-ward" v-model="form.address.ward" />
            </div>
            <div class="fld">
              <label for="tk-dist">{{ isEn ? "District" : "Quận / Huyện" }}</label>
              <input id="tk-dist" v-model="form.address.district" />
            </div>
          </div>
        </template>

        <div class="fld">
          <label for="tk-pay">{{ isEn ? "Payment method" : "Thanh toán" }}</label>
          <select id="tk-pay" v-model="form.payMethod">
            <option value="COD">{{ isEn ? "Cash on delivery / pickup (COD)" : "Tiền mặt khi nhận (COD)" }}</option>
            <option value="VIETQR">VietQR</option>
            <option value="MOMO">MoMo</option>
            <option value="VNPAY">VNPay</option>
          </select>
        </div>

        <div v-if="submitError" class="alert err" style="margin-bottom: 12px">
          <i class="fa-solid fa-circle-exclamation"></i>
          <span>{{ submitError }}</span>
        </div>

        <button type="submit" class="btn pri lg block" :disabled="submitting">
          <span v-if="submitting" class="spinner-border spinner-border-sm"></span>
          {{ isEn ? "Place order" : "Xác nhận đặt đơn" }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import { takeaway as takeawayApi, vouchers as voucherApi } from "@/api";
import { toast } from "@/composables/useToast";
import { useAuthStore } from "@/stores/authStore";
import { useLangStore } from "@/stores/langStore";
import { useTakeawayCartStore } from "@/stores/takeawayCartStore";

const cartStore = useTakeawayCartStore();
const authStore = useAuthStore();
const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

const form = reactive({
  customerName: authStore.user?.name || "",
  phone: authStore.user?.phone || "",
  email: authStore.user?.email || "",
  fulfillment: "PICKUP",
  payMethod: "COD",
  address: { line: "", ward: "", district: "", note: "" },
});

const voucherCode = ref("");
const discount = ref(0);
const voucherMsg = ref("");
const submitting = ref(false);
const submitError = ref("");
const createdOrder = ref(null);

const finalTotal = computed(() => Math.max(0, cartStore.subtotal - discount.value));

const applyVoucher = async () => {
  voucherMsg.value = "";
  discount.value = 0;
  try {
    const res = await voucherApi.validate(voucherCode.value.trim().toUpperCase(), cartStore.subtotal);
    discount.value = Number(res.data?.discount || 0);
    voucherMsg.value = discount.value > 0
      ? `Áp dụng thành công: giảm ${discount.value.toLocaleString("vi-VN")}đ`
      : "Mã hợp lệ nhưng đơn chưa đạt giá trị tối thiểu.";
  } catch (err) {
    voucherMsg.value = err.message || "Mã voucher không hợp lệ.";
  }
};

const submitOrder = async () => {
  submitError.value = "";
  submitting.value = true;
  try {
    const payload = {
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      fulfillment: form.fulfillment,
      payMethod: form.payMethod,
      items: cartStore.items.map((it) => ({ dish: it.id, qty: it.qty })),
      voucherCode: discount.value > 0 ? voucherCode.value.trim().toUpperCase() : undefined,
      address: form.fulfillment === "DELIVERY" ? form.address : undefined,
    };
    const res = await takeawayApi.create(payload);
    createdOrder.value = res.data || {};
    cartStore.clearCart();
    toast.success(res.message || "Đặt đơn mang đi thành công!");
  } catch (err) {
    submitError.value = err.message || "Không thể đặt đơn lúc này.";
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
.tk-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 20px;
  align-items: start;
}
.tk-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.tk-items {
  display: grid;
  gap: 10px;
}
.tk-row {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 12px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
}
.tk-info {
  display: flex;
  flex-direction: column;
}
.tk-qty {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 2px 8px;
}
.tk-qty button {
  border: 0;
  background: transparent;
  font-weight: 700;
  cursor: pointer;
}
.tk-line {
  min-width: 90px;
  text-align: right;
}
.tk-voucher {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}
.tk-voucher input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: var(--r-s);
}
.tk-sum {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  display: grid;
  gap: 6px;
}
.tk-sum > div {
  display: flex;
  justify-content: space-between;
}
.tk-total {
  font-size: 17px;
  font-weight: 800;
  color: var(--son);
  padding-top: 6px;
  border-top: 1px dashed var(--line);
}
.tk-pills {
  display: flex;
  gap: 8px;
}
.tk-pills button {
  flex: 1;
  padding: 8px 10px;
  border-radius: var(--r-s);
  border: 1px solid var(--line);
  background: #fff;
  font-weight: 600;
  cursor: pointer;
}
.tk-pills button.on {
  background: var(--muc);
  border-color: var(--muc);
  color: #fff;
}
.tk-done {
  text-align: center;
  padding: 36px 20px;
}
@media (max-width: 820px) {
  .tk-grid {
    grid-template-columns: 1fr;
  }
}
</style>
