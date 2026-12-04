<template>
  <div class="qn wrap-n">
    <nav class="crumb">
      <router-link to="/">{{ isEn ? "Home" : "Trang chủ" }}</router-link>
      <span>/</span>
      <router-link to="/tra-cuu">{{ isEn ? "My bookings" : "Tra cứu đặt bàn" }}</router-link>
      <span>/</span>
      <b>{{ isEn ? "Order at table" : "Gọi món tại bàn" }}</b>
    </nav>

    <div class="page-h">
      <div>
        <span class="kick">{{ isEn ? "Dine-in self order" : "Gọi món tại bàn" }}</span>
        <h1>{{ isEn ? "Order to your table" : "Gọi món về bàn" }}</h1>
      </div>
      <span v-if="sessionCode" class="sess">
        <i class="fa-solid fa-qrcode"></i> {{ isEn ? "Session" : "Phiên" }} <b>{{ sessionCode }}</b>
      </span>
    </div>

    <!-- Chưa có mã phiên: cho nhập tay -->
    <div v-if="!sessionCode" class="box no-sess">
      <div class="alert warn">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <span>
          <b>{{ langStore.t("guestOrder.missingTable") }}</b><br />
          {{ langStore.t("guestOrder.missingTableHint") }}
        </span>
      </div>
      <form class="code-f" @submit.prevent="useCode">
        <div class="fld">
          <label for="sess-code">{{ isEn ? "Session or booking code" : "Mã phiên hoặc mã đặt bàn" }}</label>
          <input id="sess-code" v-model.trim="codeInput" type="text" autocomplete="off" required />
        </div>
        <button class="btn pri" type="submit">{{ isEn ? "Start ordering" : "Bắt đầu gọi món" }}</button>
      </form>
      <router-link class="lnk small" to="/tra-cuu">
        <i class="fa-solid fa-clock-rotate-left"></i> {{ isEn ? "Look up my booking" : "Tra cứu đặt bàn của tôi" }}
      </router-link>
    </div>

    <div v-else class="go">
      <!-- Thực đơn -->
      <div>
        <div class="alert ok">
          <i class="fa-solid fa-kitchen-set"></i>
          <span>
            {{
              isEn
                ? "Dishes go straight to the kitchen once sent. You can send several rounds — pay at the end of the meal."
                : "Món gửi đi sẽ vào bếp ngay. Bạn gọi thêm bao nhiêu lượt cũng được, tính tiền một lần cuối bữa."
            }}
          </span>
        </div>

        <div class="box menu-b">
          <div class="tools">
            <input
              v-model="keyword"
              class="srch"
              type="search"
              :aria-label="isEn ? 'Search dishes' : 'Tìm món'"
              :placeholder="isEn ? 'Search a dish…' : 'Tìm món…'"
            />
          </div>
          <div class="tabs" role="tablist">
            <button
              v-for="r in REGIONS"
              :key="r.value"
              type="button"
              role="tab"
              :aria-selected="region === r.value"
              :class="{ on: region === r.value }"
              @click="region = r.value"
            >
              {{ isEn ? r.en : r.vi }} <span class="c">{{ countIn(r.value) }}</span>
            </button>
          </div>

          <p v-if="menuStore.loading && !dishList.length" class="muted pad">
            {{ isEn ? "Loading menu…" : "Đang tải thực đơn…" }}
          </p>

          <div v-for="d in filtered" :key="d.id" :class="['line', { has: getQty(d.id) }]">
            <span :class="['thumb', 'pic', RK[d.region] || '']">
              <img :src="getImageUrl(d.image, 'thumb')" alt="" loading="lazy" @error="onImgError" />
            </span>
            <div class="nm">
              <b>{{ d.name }}</b>
              <span class="nt">{{ d.description ? shorten(d.description) : regionLabel(d.region, isEn) }}</span>
            </div>
            <b class="num">{{ formatPrice(d.price) }}</b>
            <span v-if="isSoldOut(d)" class="stat k">{{ isEn ? "Sold out" : "Tạm hết" }}</span>
            <div v-else-if="getQty(d.id)" class="qty" role="group" :aria-label="d.name">
              <button type="button" :aria-label="(isEn ? 'One less ' : 'Bớt một ') + d.name" @click="removeDish(d.id)">
                <i class="fa-solid fa-minus"></i>
              </button>
              <span aria-live="polite">{{ getQty(d.id) }}</span>
              <button type="button" :aria-label="(isEn ? 'One more ' : 'Thêm một ') + d.name" @click="addDish(d)">
                <i class="fa-solid fa-plus"></i>
              </button>
            </div>
            <button
              v-else
              type="button"
              class="btn ghost sm"
              :aria-label="(isEn ? 'Add ' : 'Thêm ') + d.name"
              @click="addDish(d)"
            >
              <i class="fa-solid fa-plus"></i> {{ isEn ? "Add" : "Thêm" }}
            </button>
          </div>

          <p v-if="!menuStore.loading && !filtered.length" class="muted pad">
            {{ isEn ? "No dish matches. Try another word or region." : "Không có món khớp. Thử từ khác hoặc miền khác." }}
          </p>
        </div>
      </div>

      <!-- Giỏ món -->
      <aside class="sticky">
        <div class="box sum">
          <h4>
            {{ isEn ? "Your order" : "Món đang chọn" }}
            <span v-if="itemCount" class="pill-n">{{ itemCount }}</span>
          </h4>

          <p v-if="!guestBasket.length" class="muted small empty-b">
            <i class="fa-solid fa-bowl-food"></i>
            {{ isEn ? "Tap “Add” on a dish to start." : "Bấm “Thêm” ở món bạn muốn gọi." }}
          </p>

          <div v-for="it in guestBasket" :key="it.dishId" class="b-row">
            <span class="b-nm">{{ it.name }}</span>
            <div class="qty sm-q" role="group" :aria-label="it.name">
              <button type="button" :aria-label="(isEn ? 'One less ' : 'Bớt một ') + it.name" @click="removeDish(it.dishId)">
                <i class="fa-solid fa-minus"></i>
              </button>
              <span>{{ it.quantity }}</span>
              <button
                type="button"
                :aria-label="(isEn ? 'One more ' : 'Thêm một ') + it.name"
                @click="addDish({ id: it.dishId, name: it.name, price: it.price })"
              >
                <i class="fa-solid fa-plus"></i>
              </button>
            </div>
            <b class="num">{{ formatPrice(it.price * it.quantity) }}</b>
          </div>

          <div class="r t">
            <span>{{ isEn ? "This round" : "Lượt gọi này" }}</span>
            <b>{{ formatPrice(totalAmount) }}</b>
          </div>
          <button type="button" class="btn pri lg block" :disabled="!guestBasket.length || submitting" @click="submitOrder">
            <span v-if="submitting" class="spinner-border spinner-border-sm"></span>
            <i v-else class="fa-solid fa-paper-plane"></i> {{ isEn ? "Send to kitchen" : "Gửi xuống bếp" }}
          </button>
          <button v-if="guestBasket.length" type="button" class="btn ghost block clr" @click="guestBasket = []">
            {{ isEn ? "Clear basket" : "Xóa giỏ" }}
          </button>
        </div>
      </aside>

      <!-- Thanh dưới trên mobile -->
      <div v-if="guestBasket.length" class="mbar">
        <span>
          <b>{{ itemCount }} {{ isEn ? "dishes" : "món" }}</b> · {{ formatPrice(totalAmount) }}
        </span>
        <button type="button" class="btn pri" :disabled="submitting" @click="submitOrder">
          <i class="fa-solid fa-paper-plane"></i> {{ isEn ? "Send" : "Gửi bếp" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { orders as ordersApi, errorMessage } from "@/api";
import { useMenuStore } from "@/stores/menuStore";
import { useLangStore } from "@/stores/langStore";
import { toast } from "@/composables/useToast";
import { getImageUrl, onImgError } from "@/utils/imageHelper";
import { formatPrice, regionLabel, removeVietnameseTones } from "@/utils/menu";

const route = useRoute();
const router = useRouter();
const menuStore = useMenuStore();
const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

const RK = { Bắc: "bac", Trung: "trung", Nam: "nam" };
const REGIONS = [
  { value: "", vi: "Tất cả", en: "All" },
  { value: "Bắc", vi: "Miền Bắc", en: "North" },
  { value: "Trung", vi: "Miền Trung", en: "Central" },
  { value: "Nam", vi: "Miền Nam", en: "South" },
];

// QR tại bàn (POS) gửi ?sessionCode=, link trong tài khoản gửi ?session=
const sessionCode = ref(route.query.session || route.query.sessionCode || route.query.reservation || route.query.code || "");
const codeInput = ref("");
const dishList = ref([]);
const guestBasket = ref([]);
const submitting = ref(false);
const keyword = ref("");
const region = ref("");

watch(
  () => menuStore.dishes,
  (dishes) => {
    dishList.value = dishes || [];
  },
  { immediate: true },
);

const isSoldOut = (d) => d.availability === false || (!!d.status && d.status !== "AVAILABLE");
const shorten = (s) => (s.length > 70 ? s.slice(0, 70).trimEnd() + "…" : s);
const matchKw = (d) => {
  const q = removeVietnameseTones(keyword.value.trim().toLowerCase());
  return !q || removeVietnameseTones(d.name.toLowerCase()).includes(q);
};
const countIn = (r) => dishList.value.filter((d) => (!r || d.region === r) && matchKw(d)).length;
const filtered = computed(() => dishList.value.filter((d) => (!region.value || d.region === region.value) && matchKw(d)));

const getQty = (dishId) => guestBasket.value.find((i) => i.dishId === dishId)?.quantity || 0;
const itemCount = computed(() => guestBasket.value.reduce((n, it) => n + it.quantity, 0));
const totalAmount = computed(() => guestBasket.value.reduce((sum, it) => sum + it.price * it.quantity, 0));

const addDish = (dish) => {
  const existing = guestBasket.value.find((i) => i.dishId === dish.id);
  if (existing) existing.quantity += 1;
  else guestBasket.value.push({ dishId: dish.id, name: dish.name, price: dish.price, quantity: 1 });
};

const removeDish = (dishId) => {
  const idx = guestBasket.value.findIndex((i) => i.dishId === dishId);
  if (idx === -1) return;
  if (guestBasket.value[idx].quantity > 1) guestBasket.value[idx].quantity -= 1;
  else guestBasket.value.splice(idx, 1);
};

const useCode = () => {
  const code = codeInput.value.toUpperCase();
  if (!code) return;
  sessionCode.value = code;
  router.replace({ query: { ...route.query, session: code } });
};

const submitOrder = async () => {
  submitting.value = true;
  try {
    const items = guestBasket.value.map((it) => ({ dish: it.dishId, quantity: it.quantity }));
    await ordersApi.createGuest({ sessionCode: sessionCode.value, items });
    toast.success(isEn.value ? "Sent! The kitchen is on it." : "Gửi món thành công! Nhà bếp sẽ chế biến ngay.");
    guestBasket.value = [];
  } catch (err) {
    toast.error(errorMessage(err) || (isEn.value ? "Could not send the order." : "Gửi món thất bại!"));
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  menuStore.fetchDishes();
});
</script>

<style scoped>
.sess {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  background: var(--son-l);
  color: var(--son-d);
  font-size: 14px;
}
.sess b {
  font-family: var(--fd);
  font-size: 16px;
}
.no-sess {
  max-width: 560px;
  display: grid;
  gap: 14px;
}
.no-sess .alert {
  margin: 0;
}
.code-f {
  display: flex;
  gap: 12px;
  align-items: flex-end;
  flex-wrap: wrap;
}
.code-f .fld {
  flex: 1;
  min-width: 200px;
  margin: 0;
}
.go {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 26px;
  align-items: start;
  padding-bottom: 60px;
}
.menu-b {
  padding: 0;
  overflow: hidden;
}
.tools {
  padding: 16px 18px 0;
}
.srch {
  width: 100%;
  padding: 10px 14px;
  border: 1.5px solid var(--line);
  border-radius: var(--r-sm);
  background: #fff;
  font: inherit;
}
.srch:focus {
  outline: none;
  border-color: var(--son);
}
.menu-b .tabs {
  padding: 0 18px;
  margin: 12px 0 0;
}
.pad {
  padding: 18px;
  margin: 0;
}
.line {
  display: grid;
  grid-template-columns: 56px 1fr auto auto;
  gap: 14px;
  align-items: center;
  padding: 12px 18px;
  border-top: 1px solid var(--line);
}
.line.has {
  background: var(--son-l);
}
.thumb {
  width: 56px;
  height: 56px;
  border-radius: 10px;
  overflow: hidden;
  background: var(--gao);
}
.thumb.bac {
  background: var(--bac-l);
}
.thumb.trung {
  background: var(--trung-l);
}
.thumb.nam {
  background: var(--nam-l);
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.nm {
  min-width: 0;
  display: grid;
  gap: 2px;
}
.nt {
  font-size: 13px;
  color: var(--mut);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.num {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.sticky {
  position: sticky;
  top: 96px;
}
.sum {
  margin: 0;
}
.sum h4 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--fd);
  font-size: 22px;
  margin-bottom: 12px;
}
.empty-b {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px 0 4px;
}
.b-row {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 10px;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px dashed var(--line);
  font-size: 14px;
}
.b-nm {
  min-width: 0;
}
.qn .qty.sm-q button {
  width: 26px;
  height: 26px;
}
.r {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 6px 0;
}
.r span {
  color: var(--muc-2);
}
.r.t {
  margin: 8px 0 14px;
  padding-top: 12px;
  border-top: 1.5px dashed var(--line);
}
.r.t b {
  font-family: var(--fd);
  font-size: 24px;
  color: var(--son);
}
.clr {
  margin-top: 8px;
}
.mbar {
  display: none;
}
@media (max-width: 960px) {
  .go {
    grid-template-columns: 1fr;
    padding-bottom: 90px;
  }
  .sticky {
    position: static;
  }
  .mbar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 30;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 12px 18px;
    background: #fff;
    border-top: 1px solid var(--line);
    box-shadow: var(--shadow-2);
  }
}
@media (max-width: 560px) {
  .line {
    grid-template-columns: 48px 1fr auto;
  }
  .line .num {
    display: none;
  }
}
</style>
