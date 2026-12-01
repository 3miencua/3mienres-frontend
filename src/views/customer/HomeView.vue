<template>
  <div class="home">
    <HomeHero />

    <HomeQuickBook />

    <!-- LỢI ÍCH -->
    <div class="container">
      <ul class="usp">
        <li v-for="u in usps" :key="u.icon">
          <span class="ib"><i :class="u.icon"></i></span>
          <span
            ><b>{{ isEn ? u.tEn : u.t }}</b
            ><small>{{ isEn ? u.sEn : u.s }}</small></span
          >
        </li>
      </ul>
    </div>

    <!-- CHỌN MIỀN -->
    <section class="sec">
      <div class="container">
        <div class="sec-h">
          <div>
            <h2>{{ isEn ? "Pick the region you miss" : "Chọn miền bạn nhớ" }}</h2>
            <p>
              {{
                isEn
                  ? "Each region has its own kitchen and its own glaze: Bat Trang indigo, Hue purple, coconut-leaf green."
                  : "Mỗi miền một gian bếp riêng, một màu gốm riêng: chàm Bát Tràng, tím Huế, xanh lá dừa."
              }}
            </p>
          </div>
          <router-link to="/thuc-don">{{ isEn ? "Full menu" : "Toàn bộ thực đơn" }}</router-link>
        </div>
        <div class="regions">
          <router-link
            v-for="s in slides"
            :key="s.k"
            :to="{ path: '/thuc-don', query: { region: s.region } }"
            :class="['rg', s.k]"
          >
            <img class="rg-pat" :src="asset('brand/trong-dong/trong-dong-trang.svg')" alt="" aria-hidden="true" />
            <img class="rg-art" :src="asset(`dishes/${s.k}/${s.dish}/dish.svg`)" alt="" aria-hidden="true" />
            <span class="kick">{{ isEn ? s.kickEn : s.kick }}</span>
            <h3>{{ isEn ? s.nameEn : `Miền ${s.region}` }}</h3>
            <p>{{ isEn ? s.tasteEn : s.taste }}</p>
            <ul>
              <li v-for="d in regionDishes(s.region)" :key="d.id || d.name">{{ d.name }}</li>
            </ul>
            <span class="btn btn-light btn-sm">{{ isEn ? "See dishes" : "Xem món" }}</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- MÓN NỔI TIẾNG -->
    <section class="sec alt tile-bg">
      <div class="container">
        <div class="sec-h">
          <h2>{{ isEn ? "House favourites" : "Món ngon nổi tiếng" }}</h2>
          <div class="chips" role="tablist" :aria-label="isEn ? 'Filter by region' : 'Lọc theo miền'">
            <button
              v-for="c in chips"
              :key="c.k"
              type="button"
              role="tab"
              :aria-selected="bestFilter === c.v"
              :class="['chip', c.k, { on: bestFilter === c.v }]"
              @click="bestFilter = c.v"
            >
              {{ isEn ? c.en : c.vi }}
            </button>
          </div>
        </div>

        <DishSkeletonCard v-if="menuStore.loading" :count="4" col-class="col-6 col-lg-3" />

        <div v-else-if="bestDishes.length" class="row g-3 g-lg-4">
          <div v-for="dish in bestDishes" :key="dish.id" class="col-6 col-lg-3">
            <MenuDishCard :dish="dish" />
          </div>
        </div>

        <div v-else-if="menuStore.dishes.length" class="empty">
          <p>{{ isEn ? "No dishes from this region yet." : "Miền này chưa có món nào trên thực đơn." }}</p>
          <button type="button" class="btn btn-outline-dark btn-sm" @click="bestFilter = ''">
            {{ isEn ? "Show all regions" : "Xem cả ba miền" }}
          </button>
        </div>

        <div v-else class="empty">
          <p class="fw-semibold">{{ isEn ? "The menu could not be loaded." : "Chưa tải được thực đơn." }}</p>
          <p class="text-muted">{{ isEn ? "Check your connection, then try again." : "Kiểm tra kết nối mạng rồi tải lại." }}</p>
          <button type="button" class="btn btn-outline-dark btn-sm" @click="menuStore.fetchDishes()">
            {{ isEn ? "Reload menu" : "Tải lại thực đơn" }}
          </button>
        </div>
      </div>
    </section>

    <!-- MÂM CƠM -->
    <section class="sec">
      <div class="container">
        <div class="sec-h">
          <div>
            <h2>{{ isEn ? "Family trays from three regions" : "Mâm cơm ba miền" }}</h2>
            <p>
              {{
                isEn
                  ? "Add a tray when you book. The kitchen starts it before you arrive, so it is on the table as you sit down."
                  : "Đặt kèm khi đặt bàn. Bếp chuẩn bị trước, khách vừa ngồi xuống là dọn mâm."
              }}
            </p>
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
              <ul>
                <li v-for="x in m.list" :key="x">{{ x }}</li>
              </ul>
              <router-link to="/dat-ban" class="btn btn-danger btn-sm">{{
                isEn ? "Book with this tray" : "Đặt bàn kèm mâm"
              }}</router-link>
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
          <h2>{{ isEn ? "Mum's home cooking, in the middle of Saigon" : "Mâm cơm của mẹ, ở giữa Sài Gòn" }}</h2>
          <blockquote>
            {{
              isEn
                ? "“Three siblings from three regions met in one kitchen, each bringing a dish from home.”"
                : "“Ba anh em từ ba miền gặp nhau ở một căn bếp, mỗi người mang theo một món của quê mình.”"
            }}
          </blockquote>
          <p class="muted">
            {{
              isEn
                ? "We opened in 2019 with 12 dishes. The menu and dining room have grown since, but the broth is still simmered from the night before."
                : "3 Miền Cua mở cửa năm 2019 với 12 món. Thực đơn và phòng ăn đã lớn hơn nhiều, nhưng nước dùng vẫn ninh từ tối hôm trước."
            }}
          </p>
          <div class="stats3">
            <div>
              <b>{{ menuStore.dishes.length || 26 }}</b
              ><span>{{ isEn ? "dishes on the menu" : "món trên thực đơn" }}</span>
            </div>
            <div>
              <b>3</b><span>{{ isEn ? "regional kitchens" : "gian bếp vùng miền" }}</span>
            </div>
            <div>
              <b>10–23h</b><span>{{ isEn ? "open every day" : "mở cửa mỗi ngày" }}</span>
            </div>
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
            <span class="kick">{{ isEn ? "Members eat for less" : "Ăn càng nhiều, hóa đơn càng nhẹ" }}</span>
            <h2>
              {{ isEn ? "Silver, Gold and Diamond members save up to 15%" : "Hạng Bạc, Vàng, Kim Cương giảm đến 15% mỗi bữa" }}
            </h2>
            <p>
              {{
                isEn
                  ? "Every bill counts toward your tier, whether you dine in or order delivery."
                  : "Mỗi hóa đơn đều được cộng vào hạng, ăn tại quán hay gọi giao tận nơi đều tính."
              }}
            </p>
          </div>
          <div class="band-cta">
            <router-link to="/register" class="btn btn-gold btn-lg">{{
              isEn ? "Become a member" : "Đăng ký hội viên"
            }}</router-link>
            <router-link to="/hang-thanh-vien" class="band-link">{{
              isEn ? "How tiers work" : "Xem quyền lợi từng hạng"
            }}</router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useMenuStore } from "@/stores/menuStore";
import { useLangStore } from "@/stores/langStore";
import { asset, onImgError } from "@/utils/imageHelper";
import MenuDishCard from "@/components/customer/MenuDishCard.vue";
import DishSkeletonCard from "@/components/common/DishSkeletonCard.vue";
import HomeHero from "@/components/customer/home/HomeHero.vue";
import HomeQuickBook from "@/components/customer/home/HomeQuickBook.vue";
import { SLIDES as slides, USPS as usps, CHIPS as chips, MAMS as mams } from "@/components/customer/home/homeData";

const menuStore = useMenuStore();
const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

/* ---------- Món ---------- */
const bestFilter = ref("");
const available = computed(() => (menuStore.dishes || []).filter((d) => d.availability !== false && d.status !== "HIDDEN"));
const bestDishes = computed(() => {
  const pool = available.value.filter((d) => !bestFilter.value || d.region === bestFilter.value);
  return [...pool].sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured)).slice(0, 8);
});
const regionDishes = (region) => available.value.filter((d) => d.region === region).slice(0, 4);

onMounted(() => {
  if (!menuStore.dishes.length) menuStore.fetchDishes();
});
</script>

<style scoped>
/* ---------- Lợi ích ---------- */
.usp {
  list-style: none;
  margin: 0;
  padding: 42px 0 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.usp li {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 16px;
  border-radius: var(--r-md);
  background: #fff;
  border: 1px solid var(--line);
}
.usp .ib {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--son-l);
  color: var(--son);
  display: grid;
  place-items: center;
  flex: none;
}
.usp b {
  display: block;
}
.usp small {
  font-size: 13px;
  color: var(--mut);
}

/* ---------- Khung section ---------- */
.sec {
  padding: 64px 0;
}
.sec.alt {
  background-color: var(--do);
}
.sec-h {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin-bottom: 26px;
  flex-wrap: wrap;
}
.sec-h h2 {
  font-size: clamp(28px, 3vw, 34px);
  margin: 0;
}
.sec-h p {
  color: var(--muc-2);
  margin: 6px 0 0;
  max-width: 560px;
}
.sec-h > a {
  color: var(--son);
  font-weight: 700;
  white-space: nowrap;
  text-decoration: none;
}
.sec-h > a:hover {
  text-decoration: underline;
}
.empty {
  text-align: center;
  padding: 32px 0;
}

/* ---------- Thẻ miền ---------- */
.regions {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}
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
.rg.trung {
  --rc: var(--trung);
}
.rg.nam {
  --rc: var(--nam);
}
.rg::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(to top, var(--rc) 38%, transparent 78%);
  pointer-events: none;
}
.rg .rg-art {
  position: absolute;
  right: -46px;
  top: -46px;
  width: 250px;
  z-index: -1;
  transition: transform 0.5s;
}
.rg:hover .rg-art {
  transform: rotate(25deg) scale(1.05);
}
.rg .rg-pat {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: -2;
  opacity: 0.18;
}
.rg h3 {
  color: #fff;
  font-size: 34px;
  margin: 0;
}
.rg .kick {
  color: var(--nghe);
}
.rg p {
  opacity: 0.9;
  font-size: 14px;
  margin: 8px 0 14px;
  max-width: 300px;
}
.rg ul {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0 0 16px;
  padding: 0;
}
.rg li {
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.16);
}
.rg .btn {
  align-self: flex-start;
}
.rg:focus-visible {
  outline: 3px solid var(--nghe);
  outline-offset: 3px;
}

/* ---------- Chip lọc miền ---------- */
.chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.chip {
  height: 36px;
  padding: 0 16px;
  border-radius: 30px;
  border: 1.5px solid var(--line);
  background: #fff;
  font-weight: 600;
  font-size: 13.5px;
  color: var(--muc);
}
.chip:hover {
  border-color: var(--muc);
}
.chip.on {
  background: var(--muc);
  border-color: var(--muc);
  color: #fff;
}
.chip.bac.on {
  background: var(--bac);
  border-color: var(--bac);
}
.chip.trung.on {
  background: var(--trung);
  border-color: var(--trung);
}
.chip.nam.on {
  background: var(--nam);
  border-color: var(--nam);
}

/* ---------- Mâm cơm ---------- */
.mam {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}
.mm {
  background: #fff;
  border-radius: var(--r-lg);
  border: 1px solid var(--line);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.mm .tray {
  aspect-ratio: 16 / 10;
  background: var(--do);
}
.mm .tray.bac {
  background: var(--bac-l);
}
.mm .tray.trung {
  background: var(--trung-l);
}
.mm .tray.nam {
  background: var(--nam-l);
}
.mm .tray img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.mm .bd {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}
.mm .reg {
  font-size: 13px;
  font-weight: 700;
}
.mm h3 {
  font-size: 22px;
  margin: 0;
}
.mm ul {
  list-style: none;
  font-size: 13px;
  color: var(--muc-2);
  columns: 2;
  padding: 0;
  margin: 0 0 8px;
}
.mm li::before {
  content: "• ";
  color: var(--son);
}
.mm .btn {
  margin-top: auto;
  align-self: flex-start;
}

/* ---------- Câu chuyện ---------- */
.story {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 50px;
  align-items: center;
}
.story .art {
  border-radius: var(--r-lg);
  overflow: hidden;
  aspect-ratio: 1.1 / 1;
  position: relative;
  display: grid;
  place-items: center;
}
.story .drum {
  width: 72%;
  opacity: 0.9;
}
.story .dish {
  position: absolute;
  width: 44%;
  left: 28%;
  top: 28%;
  filter: drop-shadow(0 18px 22px rgba(43, 29, 20, 0.25));
}
.story h2 {
  font-size: clamp(28px, 3vw, 36px);
}
.story blockquote {
  font-family: var(--fd);
  font-size: clamp(20px, 2.2vw, 26px);
  line-height: 1.4;
  font-style: italic;
  margin: 16px 0;
  color: var(--muc);
}
.story .muted {
  color: var(--muc-2);
  max-width: 60ch;
}
.stats3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 24px;
}
.stats3 b {
  font-family: var(--fd);
  font-size: 34px;
  color: var(--son);
  display: block;
  line-height: 1;
}
.stats3 span {
  font-size: 13px;
  color: var(--mut);
}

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
.band-drum {
  position: absolute;
  right: -80px;
  top: -80px;
  width: 320px;
  opacity: 0.08;
  pointer-events: none;
}
.band .kick {
  color: var(--nghe);
}
.band h2 {
  color: #fff;
  font-size: clamp(24px, 2.6vw, 32px);
  margin: 4px 0 8px;
  max-width: 24ch;
}
.band p {
  margin: 0;
  opacity: 0.85;
  max-width: 52ch;
}
.band-cta {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}
.band-link {
  color: #fff;
  font-weight: 600;
  text-underline-offset: 3px;
}
.band-link:hover {
  color: var(--nghe);
}

@media (max-width: 860px) {
  .usp {
    grid-template-columns: 1fr 1fr;
  }
  .regions,
  .mam,
  .story {
    grid-template-columns: 1fr;
  }
  .rg {
    min-height: 320px;
  }
  .band {
    grid-template-columns: 1fr;
    padding: 30px 24px;
  }
  .sec {
    padding: 48px 0;
  }
}
@media (max-width: 600px) {
  .usp {
    grid-template-columns: 1fr;
  }
}
@media (prefers-reduced-motion: reduce) {
  .rg .rg-art {
    transition: none;
  }
}
</style>
