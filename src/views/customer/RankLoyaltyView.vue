<template>
  <div class="qn wrap-n">
    <nav class="crumb">
      <router-link to="/">{{ isEn ? "Home" : "Trang chủ" }}</router-link>
      <span>/</span>
      <b>{{ isEn ? "Membership" : "Hạng thành viên" }}</b>
    </nav>

    <div class="page-h">
      <div>
        <span class="kick">{{ isEn ? "Loyalty programme" : "Hội viên thân thiết" }}</span>
        <h1>{{ isEn ? "Membership tiers" : "Hạng thành viên" }}</h1>
        <p class="muted">
          {{
            isEn
              ? "Spend more, rank up automatically and get a discount on every meal."
              : "Chi tiêu càng nhiều, tự động lên hạng và được giảm giá trực tiếp mỗi bữa ăn."
          }}
        </p>
      </div>
      <router-link v-if="authStore.isAuthenticated" class="btn ghost" to="/profile">
        <i class="fa-regular fa-user"></i> {{ isEn ? "My account" : "Tài khoản của tôi" }}
      </router-link>
    </div>

    <!-- Hạng của tôi -->
    <div v-if="authStore.isAuthenticated" class="mcard">
      <img class="drum" :src="asset('brand/trong-dong/trong-dong-trang.svg')" alt="" />
      <span class="small op">{{ isEn ? "Your tier" : "Hạng của bạn" }}</span>
      <h3>{{ myRankData?.currentRank?.name || (isEn ? "Member" : "Thành viên") }}</h3>
      <p>
        {{ isEn ? "Total spent" : "Tổng chi tiêu" }} <b>{{ money(myRankData?.totalSpent) }}</b> ·
        {{ isEn ? "discount" : "ưu đãi" }} {{ myRankData?.currentRank?.discountPercent || 0 }}%
      </p>
      <template v-if="myRankData?.nextRank">
        <div class="bar"><i :style="{ width: pct + '%' }"></i></div>
        <p class="small">
          {{ isEn ? "Spend" : "Còn" }} {{ money(myRankData.amountToNextRank) }} {{ isEn ? "more to reach" : "để lên" }}
          <b>{{ myRankData.nextRank.name }}</b> ({{ isEn ? "discount" : "giảm" }} {{ myRankData.nextRank.discountPercent }}%)
        </p>
      </template>
      <p v-else-if="myRankData" class="small top-r">
        <i class="fa-solid fa-trophy"></i> {{ isEn ? "You are at the highest tier" : "Bạn đang ở hạng cao nhất" }}
      </p>
    </div>

    <!-- Chưa đăng nhập -->
    <div v-else class="box tint guest">
      <i class="fa-solid fa-crown"></i>
      <div class="guest-t">
        <b>{{ isEn ? "Sign in to track your tier" : "Đăng nhập để theo dõi hạng của bạn" }}</b>
        <p class="small muted">
          {{
            isEn
              ? "Create an account and start earning discounts automatically."
              : "Tạo tài khoản để bắt đầu tích lũy và nhận ưu đãi tự động."
          }}
        </p>
      </div>
      <router-link class="btn pri" :to="{ path: '/login', query: { redirect: '/hang-thanh-vien' } }">
        {{ isEn ? "Sign in" : "Đăng nhập" }}
      </router-link>
      <router-link class="btn ghost" to="/register">{{ isEn ? "Register" : "Đăng ký" }}</router-link>
    </div>

    <!-- Các hạng -->
    <div class="tiers-g">
      <div
        v-for="(rank, i) in sortedRanks"
        :key="rank.id"
        :class="[
          'box',
          'tier-c',
          { cur: rank.id === myRankData?.currentRank?.id || rank.name === myRankData?.currentRank?.name },
        ]"
        :style="{ '--tc': tierColor(i) }"
      >
        <span class="kick">
          {{
            rank.name === myRankData?.currentRank?.name
              ? isEn
                ? "Your tier"
                : "Hạng của bạn"
              : rank.minSpent
                ? (isEn ? "From " : "Từ ") + money(rank.minSpent)
                : isEn
                  ? "Starting tier"
                  : "Hạng khởi đầu"
          }}
        </span>
        <h3>{{ rank.name }}</h3>
        <p class="disc">
          {{ isEn ? `${rank.discountPercent}% off every meal` : `Giảm ${rank.discountPercent}% mỗi bữa` }}
        </p>
        <p v-if="rank.description" class="small muted">{{ rank.description }}</p>
      </div>
    </div>

    <p v-if="!loading && !ranks.length" class="muted">
      {{ isEn ? "No membership tiers configured yet." : "Chưa có hạng thành viên nào." }}
    </p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useAuthStore } from "@/stores/authStore";
import { useLangStore } from "@/stores/langStore";
import { ranks as ranksApi } from "@/api";
import { asset } from "@/utils/imageHelper";

const authStore = useAuthStore();
const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

const ranks = ref([]);
const myRankData = ref(null);
const loading = ref(true);

const sortedRanks = computed(() => [...ranks.value].sort((a, b) => (a.minSpent || 0) - (b.minSpent || 0)));
const pct = computed(() => {
  const next = myRankData.value?.nextRank?.minSpent;
  return next ? Math.min(100, Math.round(((myRankData.value.totalSpent || 0) / next) * 100)) : 100;
});

// Màu theo thứ tự hạng: gốm → lá → nghệ → son
const TIER_COLORS = ["var(--gom)", "var(--la)", "var(--nghe)", "var(--son)"];
const tierColor = (i) => TIER_COLORS[Math.min(i, TIER_COLORS.length - 1)];
const money = (v) => (Number(v) || 0).toLocaleString("vi-VN") + "đ";

onMounted(async () => {
  try {
    const [list, mine] = await Promise.all([
      ranksApi.list(),
      authStore.isAuthenticated ? ranksApi.mine().catch(() => null) : Promise.resolve(null),
    ]);
    ranks.value = list || [];
    myRankData.value = mine;
  } catch (err) {
    console.error("Lỗi lấy thông tin hạng thành viên:", err);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.mcard {
  margin-bottom: 24px;
}
.op {
  opacity: 0.85;
}
.top-r {
  margin-top: 12px;
}
.guest {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.guest > i {
  font-size: 28px;
  color: var(--nghe);
}
.guest-t {
  flex: 1;
  min-width: 220px;
}
.guest-t p {
  margin: 2px 0 0;
}
.tiers-g {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  padding-bottom: 60px;
}
.tier-c {
  margin: 0;
  border-top: 5px solid var(--tc);
}
.tier-c.cur {
  box-shadow: 0 0 0 2px var(--tc);
}
.tier-c .kick {
  color: var(--tc);
}
.tier-c h3 {
  font-family: var(--fd);
  font-size: 26px;
  margin: 2px 0 6px;
}
.disc {
  font-weight: 700;
  color: var(--son);
  margin-bottom: 6px;
}
</style>
