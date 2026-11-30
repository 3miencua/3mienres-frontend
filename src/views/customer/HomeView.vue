<template>
  <div class="home">
    <!-- HERO: tuyến Bắc – Nam, mỗi slide là một "ga" -->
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
                  <i class="fa-regular fa-calendar"></i> {{ isEn ? 'Book a table' : 'Đặt bàn' }}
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
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.75 6.1 6.65.62-5.03 4.42 1.5 6.52L12 16.9l-5.87 3.36 1.5-6.52L2.6 9.32l6.65-.62z" /></svg>
              </i>
              <i v-else></i>
              <span>
                <b>{{ s.st }}</b>
                <small>{{ s.k === 'bac' ? (isEn ? 'Capital, ' : 'Thủ đô, ') : '' }}{{ s.km }}</small>
              </span>
            </button>
          </div>
          <div class="vnm-ft">
            <button type="button" class="vnm-pp" :aria-label="playing ? (isEn ? 'Pause slideshow' : 'Dừng tự chuyển') : (isEn ? 'Play slideshow' : 'Chạy tự chuyển')" @click="togglePlay">
              <i :class="playing ? 'fa-solid fa-pause' : 'fa-solid fa-play'"></i>
            </button>
            <span class="vnm-nx">{{ isEn ? 'Next stop:' : 'Ga kế tiếp:' }} <b>{{ slides[(idx + 1) % slides.length].st }}</b></span>
            <span class="vnm-n">{{ idx + 1 }}/{{ slides.length }}</span>
            <span class="vnm-bar" aria-hidden="true"><span :key="`${idx}-${playing}`" :class="{ run: playing && !hover }"></span></span>
          </div>
        </aside>
      </div>
    </section>

    <!-- ĐẶT BÀN NHANH -->
    <div class="container qb">
      <form :aria-label="isEn ? 'Quick booking' : 'Đặt bàn nhanh'" @submit.prevent="quickBook">
        <label>
          <span><i class="fa-regular fa-calendar"></i> {{ isEn ? 'Day' : 'Ngày' }}</span>
          <select v-model="qb.day">
            <option v-for="d in days" :key="d.value" :value="d.value">{{ d.label }}</option>
          </select>
        </label>
        <label>
          <span><i class="fa-regular fa-clock"></i> {{ isEn ? 'Time' : 'Giờ' }}</span>
          <select v-model="qb.time">
            <option v-for="t in times" :key="t" :value="t">{{ t }}</option>
          </select>
        </label>
        <label>
          <span><i class="fa-solid fa-user-group"></i> {{ isEn ? 'Guests' : 'Số khách' }}</span>
          <select v-model.number="qb.guests">
            <option v-for="n in 12" :key="n" :value="n">{{ n }} {{ isEn ? (n > 1 ? 'guests' : 'guest') : 'người' }}</option>
          </select>
        </label>
        <button type="submit" class="btn btn-danger">{{ isEn ? 'Find a table' : 'Tìm bàn trống' }}</button>
        <p class="hint">
          <i class="fa-solid fa-circle-info"></i>
          {{ isEn
            ? 'Parties larger than 12, please call 1900 1234 so we can join tables for you.'
            : 'Nhóm trên 12 khách xin gọi 1900 1234 để nhà hàng ghép bàn sẵn.' }}
        </p>
      </form>
    </div>

    <!-- LỢI ÍCH -->
    <div class="container">
      <ul class="usp">
        <li v-for="u in usps" :key="u.icon">
          <span class="ib"><i :class="u.icon"></i></span>
          <span><b>{{ isEn ? u.tEn : u.t }}</b><small>{{ isEn ? u.sEn : u.s }}</small></span>
        </li>
      </ul>
    </div>

    <!-- CHỌN MIỀN -->
    <section class="sec">
      <div class="container">
        <div class="sec-h">
          <div>
            <h2>{{ isEn ? 'Pick the region you miss' : 'Chọn miền bạn nhớ' }}</h2>
            <p>{{ isEn
              ? 'Each region has its own kitchen and its own glaze: Bat Trang indigo, Hue purple, coconut-leaf green.'
              : 'Mỗi miền một gian bếp riêng, một màu gốm riêng: chàm Bát Tràng, tím Huế, xanh lá dừa.' }}</p>
          </div>
          <router-link to="/thuc-don">{{ isEn ? 'Full menu' : 'Toàn bộ thực đơn' }}</router-link>
        </div>
        <div class="regions">
          <router-link v-for="s in slides" :key="s.k" :to="{ path: '/thuc-don', query: { region: s.region } }" :class="['rg', s.k]">
            <img class="rg-pat" :src="asset('brand/trong-dong/trong-dong-trang.svg')" alt="" aria-hidden="true" />
            <img class="rg-art" :src="asset(`dishes/${s.k}/${s.dish}/dish.svg`)" alt="" aria-hidden="true" />
            <span class="kick">{{ isEn ? s.kickEn : s.kick }}</span>
            <h3>{{ isEn ? s.nameEn : `Miền ${s.region}` }}</h3>
            <p>{{ isEn ? s.tasteEn : s.taste }}</p>
            <ul>
              <li v-for="d in regionDishes(s.region)" :key="d._id || d.name">{{ d.name }}</li>
            </ul>
            <span class="btn btn-light btn-sm">{{ isEn ? 'See dishes' : 'Xem món' }}</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- MÓN NỔI TIẾNG -->
    <section class="sec alt tile-bg">
      <div class="container">
        <div class="sec-h">
          <h2>{{ isEn ? 'House favourites' : 'Món ngon nổi tiếng' }}</h2>
          <div class="chips" role="tablist" :aria-label="isEn ? 'Filter by region' : 'Lọc theo miền'">
            <button
              v-for="c in chips"
              :key="c.k"
              type="button"
              role="tab"
              :aria-selected="bestFilter === c.v"
              :class="['chip', c.k, { on: bestFilter === c.v }]"
              @click="bestFilter = c.v"
            >{{ isEn ? c.en : c.vi }}</button>
          </div>
        </div>

        <DishSkeletonCard v-if="menuStore.loading" :count="4" col-class="col-6 col-lg-3" />

        <div v-else-if="bestDishes.length" class="row g-3 g-lg-4">
          <div v-for="dish in bestDishes" :key="dish._id" class="col-6 col-lg-3">
            <MenuDishCard :dish="dish" />
          </div>
        </div>

        <div v-else-if="menuStore.dishes.length" class="empty">
          <p>{{ isEn ? 'No dishes from this region yet.' : 'Miền này chưa có món nào trên thực đơn.' }}</p>
          <button type="button" class="btn btn-outline-dark btn-sm" @click="bestFilter = ''">{{ isEn ? 'Show all regions' : 'Xem cả ba miền' }}</button>
        </div>

        <div v-else class="empty">
          <p class="fw-semibold">{{ isEn ? 'The menu could not be loaded.' : 'Chưa tải được thực đơn.' }}</p>
          <p class="text-muted">{{ isEn ? 'Check your connection, then try again.' : 'Kiểm tra kết nối mạng rồi tải lại.' }}</p>
          <button type="button" class="btn btn-outline-dark btn-sm" @click="menuStore.fetchDishes()">{{ isEn ? 'Reload menu' : 'Tải lại thực đơn' }}</button>
        </div>
      </div>
    </section>

    <!-- MÂM CƠM -->
    <section class="sec">
      <div class="container">
        <div class="sec-h">
          <div>
            <h2>{{ isEn ? 'Family trays from three regions' : 'Mâm cơm ba miền' }}</h2>
            <p>{{ isEn
              ? 'Add a tray when you book. The kitchen starts it before you arrive, so it is on the table as you sit down.'
              : 'Đặt kèm khi đặt bàn. Bếp chuẩn bị trước, khách vừa ngồi xuống là dọn mâm.' }}</p>
          </div>
        </div>
        <div class="mam">
          <article v-for="m in mams" :key="m.k" class="mm">
            <div :class="['tray', m.k]">
              <img :src="asset(`sets/mam-${m.k}/card.webp`)" :alt="isEn ? m.nameEn : m.name" loading="lazy" @error="onImgError" />
            </div>
            <div class="bd">
              <span class="reg" :style="{ color: `var(--${m.k})` }">{{ isEn ? m.paxEn : m.pax }}</span>
              <h3>{{ isEn ? m.nameEn : m.name }}</h3>
              <ul><li v-for="x in m.list" :key="x">{{ x }}</li></ul>
              <router-link to="/dat-ban" class="btn btn-danger btn-sm">{{ isEn ? 'Book with this tray' : 'Đặt bàn kèm mâm' }}</router-link>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- CÂU CHUYỆN -->
    <section class="sec alt">
      <div class="container story">
        <div class="art tile-bg">
          <img class="drum" :src="asset('brand/trong-dong/trong-dong-son.svg')" alt="" aria-hidden="true" />
          <img class="dish" :src="asset('dishes/nam/canh-chua/dish.svg')" alt="" aria-hidden="true" />
        </div>
        <div>
          <h2>{{ isEn ? "Mum's home cooking, in the middle of Saigon" : 'Mâm cơm của mẹ, ở giữa Sài Gòn' }}</h2>
          <blockquote>
            {{ isEn
              ? '“Three siblings from three regions met in one kitchen, each bringing a dish from home.”'
              : '“Ba anh em từ ba miền gặp nhau ở một căn bếp, mỗi người mang theo một món của quê mình.”' }}
          </blockquote>
          <p class="muted">{{ isEn
            ? 'We opened in 2019 with 12 dishes. The menu and dining room have grown since, but the broth is still simmered from the night before.'
            : '3 Miền Cua mở cửa năm 2019 với 12 món. Thực đơn và phòng ăn đã lớn hơn nhiều, nhưng nước dùng vẫn ninh từ tối hôm trước.' }}</p>
          <div class="stats3">
            <div><b>{{ menuStore.dishes.length || 26 }}</b><span>{{ isEn ? 'dishes on the menu' : 'món trên thực đơn' }}</span></div>
            <div><b>3</b><span>{{ isEn ? 'regional kitchens' : 'gian bếp vùng miền' }}</span></div>
            <div><b>10–23h</b><span>{{ isEn ? 'open every day' : 'mở cửa mỗi ngày' }}</span></div>
          </div>
        </div>
      </div>
    </section>

    <!-- HỘI VIÊN -->
    <section class="sec">
      <div class="container">
        <div class="band">
          <img class="band-drum" :src="asset('brand/trong-dong/trong-dong-trang.svg')" alt="" aria-hidden="true" />
          <div>
            <span class="kick">{{ isEn ? 'Members eat for less' : 'Ăn càng nhiều, hóa đơn càng nhẹ' }}</span>
            <h2>{{ isEn ? 'Silver, Gold and Diamond members save up to 15%' : 'Hạng Bạc, Vàng, Kim Cương giảm đến 15% mỗi bữa' }}</h2>
            <p>{{ isEn ? 'Every bill counts toward your tier, whether you dine in or order delivery.' : 'Mỗi hóa đơn đều được cộng vào hạng, ăn tại quán hay gọi giao tận nơi đều tính.' }}</p>
          </div>
          <div class="band-cta">
            <router-link to="/register" class="btn btn-gold btn-lg">{{ isEn ? 'Become a member' : 'Đăng ký hội viên' }}</router-link>
            <router-link to="/hang-thanh-vien" class="band-link">{{ isEn ? 'How tiers work' : 'Xem quyền lợi từng hạng' }}</router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useMenuStore } from "../../stores/menuStore";
import { useLangStore } from "../../stores/langStore";
import { asset, onImgError } from "../../utils/imageHelper";
import MenuDishCard from "../../components/customer/MenuDishCard.vue";
import DishSkeletonCard from "../../components/common/DishSkeletonCard.vue";

const router = useRouter();
const menuStore = useMenuStore();
const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

/* ---------- Hero ---------- */
const slides = [
  {
    k: "bac", region: "Bắc", nameEn: "Northern", st: "Hà Nội", km: "Km 0", pos: [29.88, 15.98],
    dish: "pho-bo", dishName: "Phở bò tái lăn", dishNameEn: "Hanoi beef pho",
    h: "Phở Hà Nội, nước trong ninh từ đêm", hEn: "Hanoi pho, clear broth simmered overnight",
    p: "Xương bò ninh 12 tiếng với quế, hồi và gừng nướng. Bánh phở tráng mỏng, rau thơm hái trong ngày.",
    pEn: "Beef bones simmered for 12 hours with cinnamon, star anise and charred ginger. Thin rice noodles, herbs picked the same day.",
    kick: "Thanh tao", kickEn: "Delicate",
    taste: "Hà Nội, vị thanh, nước trong, rau thơm tinh tế.", tasteEn: "Hanoi: light flavours, clear broths, fragrant herbs.",
  },
  {
    k: "trung", region: "Trung", nameEn: "Central", st: "Huế", km: "Km 688", pos: [42.97, 44.4],
    dish: "bun-bo-hue", dishName: "Bún bò Huế", dishNameEn: "Hue spicy beef noodles",
    h: "Bún bò Huế, cay nồng sả và mắm ruốc", hEn: "Bun bo Hue, fiery with lemongrass and shrimp paste",
    p: "Nước lèo nấu với mắm ruốc Huế, sa tế làm tại bếp. Ngồi ăn dưới đèn lồng ở sân vườn.",
    pEn: "Broth cooked with Hue shrimp paste and house-made chilli oil. Eat it under the lanterns in the garden.",
    kick: "Đậm đà", kickEn: "Bold",
    taste: "Huế, Hội An, cay nồng, mắm ruốc, món nhỏ chén xinh.", tasteEn: "Hue and Hoi An: spicy, shrimp paste, small bowls.",
  },
  {
    k: "nam", region: "Nam", nameEn: "Southern", st: "Sài Gòn", km: "Km 1.726", pos: [36.15, 79.74],
    dish: "com-tam", dishName: "Cơm tấm sườn bì chả", dishNameEn: "Broken rice with grilled pork",
    h: "Cơm tấm Sài Gòn, sườn nướng than hoa", hEn: "Saigon broken rice, pork chop grilled over charcoal",
    p: "Sườn ướp mật ong nướng than, mỡ hành, nước mắm kẹo. Đi nhóm đông thì gọi thêm lẩu mắm miền Tây.",
    pEn: "Honey-marinated pork grilled over charcoal, scallion oil, caramelised fish sauce. Bigger group? Add a Mekong fish-sauce hotpot.",
    kick: "Phóng khoáng", kickEn: "Generous",
    taste: "Sài Gòn, miền Tây, ngọt béo, rau nhiều, sông nước.", tasteEn: "Saigon and the Mekong: sweet, rich, plenty of greens.",
  },
];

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
const tick = () => { if (!hover.value) go(idx.value + 1, 1); };
const restart = () => {
  clearInterval(timer);
  if (playing.value) timer = setInterval(tick, DUR);
};
const togglePlay = () => { playing.value = !playing.value; restart(); };

let x0 = null;
const onTouchStart = (e) => { x0 = e.touches[0].clientX; };
const onTouchEnd = (e) => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0;
  if (Math.abs(dx) > 50) go(idx.value + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  x0 = null;
};

/* ---------- Đặt bàn nhanh ---------- */
const DOW = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const DOW_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n) => String(n).padStart(2, "0");
const days = computed(() =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const head = i === 0 ? (isEn.value ? "Today" : "Hôm nay") : i === 1 ? (isEn.value ? "Tomorrow" : "Ngày mai") : (isEn.value ? DOW_EN : DOW)[d.getDay()];
    return { value: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, label: `${head}, ${d.getDate()}/${d.getMonth() + 1}` };
  })
);
const times = [];
for (let t = 10 * 60; t <= 13 * 60 + 30; t += 30) times.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
for (let t = 17 * 60; t <= 20 * 60 + 30; t += 30) times.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);

const qb = reactive({ day: days.value[0].value, time: "18:30", guests: 2 });
const quickBook = () => router.push({ path: "/dat-ban", query: { ngay: qb.day, gio: qb.time, khach: qb.guests } });

const usps = [
  { icon: "fa-regular fa-calendar-check", t: "Đặt bàn trong một phút", s: "Chọn giờ, số khách, khu vực", tEn: "Book in a minute", sEn: "Pick a time, party size and area" },
  { icon: "fa-solid fa-bowl-food", t: "Đặt món trước", s: "Vừa ngồi xuống là món lên bàn", tEn: "Pre-order dishes", sEn: "Food arrives as you sit down" },
  { icon: "fa-solid fa-motorcycle", t: "Mang đi, giao tận nơi", s: "Gọi món ăn ở nhà, không cần đặt bàn", tEn: "Takeaway and delivery", sEn: "Eat at home, no table needed" },
  { icon: "fa-solid fa-shield-halved", t: "Hủy bàn rõ ràng", s: "Chính sách hoàn cọc ghi sẵn khi đặt", tEn: "Clear cancellation", sEn: "Refund rules shown when you book" },
];

/* ---------- Món ---------- */
const chips = [
  { k: "all", v: "", vi: "Tất cả", en: "All" },
  { k: "bac", v: "Bắc", vi: "Bắc", en: "North" },
  { k: "trung", v: "Trung", vi: "Trung", en: "Central" },
  { k: "nam", v: "Nam", vi: "Nam", en: "South" },
];
const bestFilter = ref("");
const available = computed(() => (menuStore.dishes || []).filter((d) => d.availability !== false && d.status !== "HIDDEN"));
const bestDishes = computed(() => {
  const pool = available.value.filter((d) => !bestFilter.value || d.region === bestFilter.value);
  return [...pool].sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured)).slice(0, 8);
});
const regionDishes = (region) => available.value.filter((d) => d.region === region).slice(0, 4);

const mams = [
  { k: "bac", name: "Mâm cơm Bắc", nameEn: "Northern tray", pax: "Cho 4 người", paxEn: "Serves 4", list: ["Phở bò tái lăn", "Chả cá Lã Vọng", "Nem rán Hà Nội", "Bún chả", "Trà sen Tây Hồ"] },
  { k: "trung", name: "Mâm cơm Trung", nameEn: "Central tray", pax: "Cho 4 người", paxEn: "Serves 4", list: ["Bún bò Huế", "Mì Quảng", "Bánh bèo chén", "Cơm hến", "Chè Huế"] },
  { k: "nam", name: "Mâm cơm Nam", nameEn: "Southern tray", pax: "Cho 4 đến 6 người", paxEn: "Serves 4 to 6", list: ["Cơm tấm sườn", "Canh chua cá lóc", "Cá kho tộ", "Gỏi cuốn", "Chè ba màu"] },
];

onMounted(() => {
  if (!menuStore.dishes.length) menuStore.fetchDishes();
  restart();
});
onBeforeUnmount(() => clearInterval(timer));
watch(hover, (h) => { if (!h) restart(); });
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
.hero2.trung { --hc: var(--trung); }
.hero2.nam { --hc: var(--nam); }
.hero2::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(160deg, rgba(20, 10, 5, 0.28), transparent 55%, rgba(255, 255, 255, 0.05));
  pointer-events: none;
}
.h2-scenes { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
.h2-scene { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.6s; }
.h2-scene.on { opacity: 1; }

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
.h2-stage { display: grid; touch-action: pan-y; }
.h2-panel {
  grid-area: 1 / 1;
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 26px;
  align-items: center;
  visibility: hidden;
}
.h2-panel.on { visibility: visible; }
.h2-panel.on .h2-tx { animation: slin 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.hero2.back { --dx: -48px; }
@keyframes slin { from { opacity: 0; transform: translateX(var(--dx, 48px)); } }
.h2-tx { max-width: 540px; }
.h2-tx h1,
.h2-tx h2 {
  color: #fff;
  font-size: clamp(38px, 4.6vw, 60px);
  line-height: 1.06;
  font-weight: 800;
  text-wrap: balance;
  margin: 0;
}
.h2-tx p { font-size: 16.5px; margin: 18px 0 26px; opacity: 0.92; max-width: 470px; }
.h2-cta { display: flex; flex-wrap: wrap; gap: 12px; }
.btn-line-light {
  color: #fff;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  background: transparent;
}
.btn-line-light:hover { background: #fff; color: var(--muc); border-color: #fff; }

.h2-art { position: relative; display: grid; place-items: center; min-height: 380px; }
.h2-art .plate { width: min(370px, 92%); filter: drop-shadow(0 26px 30px rgba(0, 0, 0, 0.35)); }
.h2-panel.on .plate { animation: plin 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes plin { from { transform: rotate(-50deg) scale(0.88); opacity: 0; } }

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
.tkt::before { content: ""; position: absolute; left: 14px; top: 10px; bottom: 10px; border-left: 2px dashed var(--do-2); }
.tkt:hover { transform: rotate(0) translateY(-2px); color: var(--muc); }
.tkt small { display: block; font-size: 12px; color: var(--gom); }
.tkt b { display: block; font-family: var(--fd); font-size: 21px; line-height: 1.2; }

/* Bản đồ */
.vnm {
  background: var(--gao);
  color: var(--muc);
  border-radius: 22px;
  padding: 14px 14px 10px;
  box-shadow: 0 24px 44px rgba(20, 10, 5, 0.3);
  animation: vnin 0.7s 0.1s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
@keyframes vnin { from { opacity: 0; transform: translateY(16px); } }
.vnm-map { position: relative; }
.vnm-img { display: block; width: 100%; height: auto; }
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
.vst.trung { --rc: var(--trung); }
.vst.nam { --rc: var(--nam); }
.vst i { width: 13px; height: 13px; border-radius: 50%; background: #fff; border: 3px solid var(--rc); transition: transform 0.25s, background-color 0.25s; }
.vst.on i { background: var(--nghe); border-color: var(--muc); transform: scale(1.35); }
.vst i.star, .vst.on i.star { width: 22px; height: 22px; border: 0; border-radius: 0; background: none; }
.vst i.star svg { display: block; width: 100%; height: 100%; fill: var(--son); stroke: #fff; stroke-width: 1.6; stroke-linejoin: round; filter: drop-shadow(0 1px 1.5px rgba(40, 20, 10, 0.35)); transition: fill 0.25s; }
.vst.on i.star { transform: scale(1.2); }
.vst.on i.star svg { fill: var(--nghe); stroke: var(--muc); }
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
.vst span::before { content: ""; position: absolute; border-color: rgba(60, 35, 15, 0.4); border-style: solid; border-width: 0; }
.vst.bac span { left: calc(100% + 30px); }
.vst.bac span::before { right: 100%; top: 50%; width: 32px; border-top-width: 1px; }
.vst.trung span { right: calc(100% + 12px); text-align: right; }
.vst.trung span::before { left: 100%; top: 50%; width: 14px; border-top-width: 1px; }
.vst.nam span { left: calc(50% + 30px); top: calc(50% + 24px); transform: none; }
.vst.nam span::before { left: -30px; top: -24px; width: 34px; border-top-width: 1px; transform-origin: 0 0; transform: rotate(38.7deg); }
.vst b { display: block; font-family: var(--fd); font-size: 15.5px; }
.vst.on b { color: var(--rc); }
.vst small { font-size: 11px; color: var(--gom); }
.vst:hover span { background: #fff; }
.vst:focus-visible { outline: 2px solid var(--muc); outline-offset: 2px; }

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
.vnm-pp { flex: none; width: 32px; height: 32px; border-radius: 50%; border: 0; background: var(--muc); color: #fff; display: grid; place-items: center; font-size: 12px; }
.vnm-pp:hover { background: var(--son); }
.vnm-n { margin-left: auto; color: var(--gom); font-variant-numeric: tabular-nums; }
.hero2.paused .vnm-nx { opacity: 0.6; }
/* tiến trình slide: vạch đường ray chạy dọc mép trên chân thẻ */
.vnm-bar { position: absolute; left: 0; right: 0; top: -1px; height: 2px; overflow: hidden; }
.vnm-bar span { display: block; height: 100%; width: 0; background: var(--hc, var(--son)); }
.vnm-bar span.run { animation: prog 7s linear forwards; }
@keyframes prog { to { width: 100%; } }

/* ---------- Đặt bàn nhanh ---------- */
.qb { position: relative; z-index: 6; margin-top: -34px; }
.qb form {
  background: #fff;
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-2);
  display: grid;
  grid-template-columns: 1.2fr 1fr 1fr auto;
  align-items: stretch;
  border: 1px solid var(--line);
  overflow: hidden;
  margin: 0;
}
.qb label { display: flex; flex-direction: column; justify-content: center; padding: 12px 20px; border-right: 1px solid var(--line); gap: 2px; margin: 0; }
.qb label span { font-size: 13px; font-weight: 600; color: var(--mut); display: flex; align-items: center; gap: 6px; }
.qb select { border: 0; outline: 0; font-weight: 700; font-size: 15.5px; background: transparent; padding: 2px 0; color: var(--muc); cursor: pointer; }
.qb select:focus-visible { outline: 2px solid var(--nghe); outline-offset: 2px; border-radius: 4px; }
.qb .btn { border-radius: 0; padding: 0 30px; font-weight: 700; }
.qb .hint { grid-column: 1 / -1; background: var(--nghe-l); font-size: 13px; padding: 8px 20px; margin: 0; display: flex; gap: 10px; align-items: center; color: var(--muc-2); }

/* ---------- Lợi ích ---------- */
.usp { list-style: none; margin: 0; padding: 42px 0 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.usp li { display: flex; gap: 14px; align-items: flex-start; padding: 16px; border-radius: var(--r-md); background: #fff; border: 1px solid var(--line); }
.usp .ib { width: 44px; height: 44px; border-radius: 50%; background: var(--son-l); color: var(--son); display: grid; place-items: center; flex: none; }
.usp b { display: block; }
.usp small { font-size: 13px; color: var(--mut); }

/* ---------- Khung section ---------- */
.sec { padding: 64px 0; }
.sec.alt { background-color: var(--do); }
.sec-h { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin-bottom: 26px; flex-wrap: wrap; }
.sec-h h2 { font-size: clamp(28px, 3vw, 34px); margin: 0; }
.sec-h p { color: var(--muc-2); margin: 6px 0 0; max-width: 560px; }
.sec-h > a { color: var(--son); font-weight: 700; white-space: nowrap; text-decoration: none; }
.sec-h > a:hover { text-decoration: underline; }
.empty { text-align: center; padding: 32px 0; }

/* ---------- Thẻ miền ---------- */
.regions { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.rg {
  --rc: var(--bac);
  position: relative;
  border-radius: var(--r-lg);
  overflow: hidden;
  color: #fff;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 26px;
  isolation: isolate;
  background: var(--rc);
  text-decoration: none;
}
.rg.trung { --rc: var(--trung); }
.rg.nam { --rc: var(--nam); }
.rg::after { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(to top, var(--rc) 38%, transparent 78%); pointer-events: none; }
.rg .rg-art { position: absolute; right: -46px; top: -46px; width: 250px; z-index: -1; transition: transform 0.5s; }
.rg:hover .rg-art { transform: rotate(25deg) scale(1.05); }
.rg .rg-pat { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -2; opacity: 0.18; }
.rg h3 { color: #fff; font-size: 34px; margin: 0; }
.rg .kick { color: var(--nghe); }
.rg p { opacity: 0.9; font-size: 14px; margin: 8px 0 14px; max-width: 300px; }
.rg ul { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 16px; padding: 0; }
.rg li { font-size: 12px; padding: 4px 10px; border-radius: 20px; background: rgba(255, 255, 255, 0.16); }
.rg .btn { align-self: flex-start; }
.rg:focus-visible { outline: 3px solid var(--nghe); outline-offset: 3px; }

/* ---------- Chip lọc miền ---------- */
.chips { display: flex; gap: 8px; flex-wrap: wrap; }
.chip { height: 36px; padding: 0 16px; border-radius: 30px; border: 1.5px solid var(--line); background: #fff; font-weight: 600; font-size: 13.5px; color: var(--muc); }
.chip:hover { border-color: var(--muc); }
.chip.on { background: var(--muc); border-color: var(--muc); color: #fff; }
.chip.bac.on { background: var(--bac); border-color: var(--bac); }
.chip.trung.on { background: var(--trung); border-color: var(--trung); }
.chip.nam.on { background: var(--nam); border-color: var(--nam); }

/* ---------- Mâm cơm ---------- */
.mam { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.mm { background: #fff; border-radius: var(--r-lg); border: 1px solid var(--line); overflow: hidden; display: flex; flex-direction: column; }
.mm .tray { aspect-ratio: 16 / 10; background: var(--do); }
.mm .tray.bac { background: var(--bac-l); }
.mm .tray.trung { background: var(--trung-l); }
.mm .tray.nam { background: var(--nam-l); }
.mm .tray img { width: 100%; height: 100%; object-fit: cover; display: block; }
.mm .bd { padding: 18px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.mm .reg { font-size: 13px; font-weight: 700; }
.mm h3 { font-size: 22px; margin: 0; }
.mm ul { list-style: none; font-size: 13px; color: var(--muc-2); columns: 2; padding: 0; margin: 0 0 8px; }
.mm li::before { content: "• "; color: var(--son); }
.mm .btn { margin-top: auto; align-self: flex-start; }

/* ---------- Câu chuyện ---------- */
.story { display: grid; grid-template-columns: 1fr 1fr; gap: 50px; align-items: center; }
.story .art { border-radius: var(--r-lg); overflow: hidden; aspect-ratio: 1.1 / 1; position: relative; display: grid; place-items: center; }
.story .drum { width: 72%; opacity: 0.9; }
.story .dish { position: absolute; width: 44%; left: 28%; top: 28%; filter: drop-shadow(0 18px 22px rgba(43, 29, 20, 0.25)); }
.story h2 { font-size: clamp(28px, 3vw, 36px); }
.story blockquote { font-family: var(--fd); font-size: clamp(20px, 2.2vw, 26px); line-height: 1.4; font-style: italic; margin: 16px 0; color: var(--muc); }
.story .muted { color: var(--muc-2); max-width: 60ch; }
.stats3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 24px; }
.stats3 b { font-family: var(--fd); font-size: 34px; color: var(--son); display: block; line-height: 1; }
.stats3 span { font-size: 13px; color: var(--mut); }

/* ---------- Dải hội viên ---------- */
.band {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 30px;
  align-items: center;
  background: var(--muc);
  color: #fff;
  border-radius: var(--r-lg);
  padding: 40px 44px;
}
.band-drum { position: absolute; right: -80px; top: -80px; width: 320px; opacity: 0.08; pointer-events: none; }
.band .kick { color: var(--nghe); }
.band h2 { color: #fff; font-size: clamp(24px, 2.6vw, 32px); margin: 4px 0 8px; max-width: 24ch; }
.band p { margin: 0; opacity: 0.85; max-width: 52ch; }
.band-cta { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 10px; }
.band-link { color: #fff; font-weight: 600; text-underline-offset: 3px; }
.band-link:hover { color: var(--nghe); }

/* ---------- Responsive ---------- */
@media (max-width: 1100px) {
  .h2-in { grid-template-columns: minmax(0, 1fr) 260px; }
  .h2-panel { grid-template-columns: 1fr; }
  .h2-art { min-height: 260px; }
  .h2-art .plate { width: min(280px, 70%); }
}
@media (max-width: 860px) {
  .h2-in { grid-template-columns: 1fr; padding-bottom: 72px; min-height: auto; }
  .h2-panel { grid-template-columns: 1fr; }
  .h2-art { min-height: 220px; }
  .h2-art .plate { width: min(240px, 64%); }
  .vnm { max-width: 340px; width: 100%; justify-self: center; }
  .qb form { grid-template-columns: 1fr 1fr; }
  .qb label { border-bottom: 1px solid var(--line); }
  .qb label:nth-child(2) { border-right: 0; }
  .qb .btn { grid-column: 1 / -1; height: 50px; }
  .usp { grid-template-columns: 1fr 1fr; }
  .regions, .mam, .story { grid-template-columns: 1fr; }
  .rg { min-height: 320px; }
  .band { grid-template-columns: 1fr; padding: 30px 24px; }
  .sec { padding: 48px 0; }
}
/* Mobile: đĩa món lên trên, bản đồ thu nhỏ nằm góc phải, chỉ hiện nhãn ga đang chọn */
@media (max-width: 600px) {
  .h2-in { gap: 0; padding-top: 16px; padding-bottom: 66px; }
  .h2-panel { gap: 4px; }
  .h2-art { order: -1; min-height: 0; height: 240px; justify-items: start; }
  .h2-art .plate { width: 172px; }
  .tkt { right: auto; left: 0; bottom: 2px; padding: 8px 14px 9px 22px; }
  .tkt b { font-size: 17px; }
  .vnm { position: absolute; top: 14px; right: 12px; width: 152px; max-width: none; padding: 8px 8px 6px; border-radius: 16px; }
  .vst { width: 22px; height: 22px; margin: -11px 0 0 -11px; }
  .vst i { width: 10px; height: 10px; border-width: 2px; }
  .vst i.star, .vst.on i.star { width: 17px; height: 17px; }
  .vst span { display: none; padding: 2px 6px 3px; border-radius: 6px; }
  .vst.on span { display: block; }
  .vst b { font-size: 12.5px; }
  .vst small, .vnm-nx { display: none; }
  .vst.bac span { left: calc(100% + 12px); }
  .vst.bac span::before { width: 14px; }
  .vst.trung span { right: calc(100% + 4px); }
  .vst.trung span::before { width: 6px; }
  .vst.nam span { left: calc(50% + 14px); top: calc(50% + 12px); }
  .vst.nam span::before { left: -14px; top: -12px; width: 18px; transform: rotate(40.6deg); }
  .vnm-ft { margin-top: 2px; padding-top: 5px; font-size: 12px; }
  .vnm-pp { width: 28px; height: 28px; }
  .h2-tx h1, .h2-tx h2 { font-size: 33px; }
  .h2-tx p { font-size: 15px; margin: 12px 0 18px; }
  .usp { grid-template-columns: 1fr; }
  .qb label:nth-child(3) { grid-column: 1 / -1; border-right: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .h2-panel.on .h2-tx, .h2-panel.on .plate, .vnm, .vnm-bar span.run { animation: none; }
  .rg .rg-art, .h2-scene, .hero2 { transition: none; }
}
</style>
