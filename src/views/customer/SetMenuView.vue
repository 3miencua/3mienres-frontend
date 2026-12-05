<template>
  <div class="qn wrap-n" style="padding-bottom: 64px">
    <nav class="crumb" aria-label="breadcrumb">
      <router-link to="/">{{ isEn ? "Home" : "Trang chủ" }}</router-link>
      <i class="fa-solid fa-chevron-right"></i>
      <b>{{ isEn ? "Set Menus" : "Mâm cơm" }}</b>
    </nav>

    <div class="page-h">
      <div>
        <span class="kick">{{ isEn ? "Curated Combos" : "Mâm cơm chuẩn vị" }}</span>
        <h1>{{ isEn ? "Three-Region Crab Feasts" : "Mâm cơm Ba Miền" }}</h1>
        <p class="muted">
          {{
            isEn
              ? "Designed for groups of 2–6 guests. Order for dine-in or add straight to your takeaway cart."
              : "Thiết kế sẵn cho nhóm 2–6 người. Đặt kèm bàn hoặc thêm nhanh vào giỏ mang đi."
          }}
        </p>
      </div>
    </div>

    <div v-if="loading" class="empty">
      <div class="spinner-border text-danger" role="status"></div>
    </div>

    <div v-else-if="error" class="alert err">
      <i class="fa-solid fa-circle-exclamation"></i>
      <span>{{ error }}</span>
    </div>

    <div v-else-if="!sets.length" class="box empty">
      <div class="ei"><i class="fa-solid fa-bowl-rice"></i></div>
      <h3>{{ isEn ? "No set menus available yet" : "Chưa có mâm cơm nào đang mở bán" }}</h3>
      <p>{{ isEn ? "Explore our a-la-carte menu instead." : "Mời bạn khám phá thực đơn gọi món ba miền nhé." }}</p>
      <router-link to="/thuc-don" class="btn pri">{{ isEn ? "View menu" : "Xem thực đơn" }}</router-link>
    </div>

    <div v-else class="sm-grid">
      <article v-for="s in sets" :key="s._id || s.id" class="box sm-card">
        <div class="sm-top">
          <span v-if="s.region" class="sm-reg">{{ regionLabel(s.region) }}</span>
          <span class="sm-pax">
            <i class="fa-solid fa-users"></i>
            {{ s.servings || 4 }} {{ isEn ? "guests" : "người" }}
          </span>
        </div>

        <h3 class="sm-name">{{ s.name }}</h3>
        <p v-if="s.description" class="sm-desc">{{ s.description }}</p>

        <ul v-if="s.items?.length" class="sm-items">
          <li v-for="(it, idx) in s.items" :key="idx">
            <i class="fa-solid fa-check"></i>
            <span>{{ it.dish?.name || it.name || "Món đặc sản" }} × {{ it.qty || 1 }}</span>
          </li>
        </ul>

        <div class="sm-foot">
          <div class="sm-price">
            <span class="sm-cur">{{ Number(s.price || 0).toLocaleString("vi-VN") }}đ</span>
            <span v-if="s.originalPrice > s.price" class="sm-old">
              {{ Number(s.originalPrice).toLocaleString("vi-VN") }}đ
            </span>
          </div>

          <div class="sm-acts">
            <router-link to="/dat-ban" class="btn ghost sm">
              {{ isEn ? "Book with set" : "Đặt bàn kèm mâm" }}
            </router-link>
            <button type="button" class="btn pri sm" @click="addToTakeaway(s)">
              <i class="fa-solid fa-bag-shopping"></i>
              {{ isEn ? "Add takeaway" : "Thêm mang đi" }}
            </button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { setMenus as setMenusApi } from "@/api";
import { toast } from "@/composables/useToast";
import { useLangStore } from "@/stores/langStore";
import { useTakeawayCartStore } from "@/stores/takeawayCartStore";

const langStore = useLangStore();
const cartStore = useTakeawayCartStore();
const isEn = computed(() => langStore.isEnglish);

const sets = ref([]);
const loading = ref(true);
const error = ref("");

const regionLabel = (r) => {
  const map = { bac: "Miền Bắc", trung: "Miền Trung", nam: "Miền Nam" };
  return map[String(r).toLowerCase()] || "3 Miền";
};

const addToTakeaway = (s) => {
  cartStore.addItem({
    _id: s._id || s.id,
    name: s.name,
    price: s.price,
    image: s.image || "",
  });
  toast.success(isEn.value ? `Added ${s.name} to takeaway cart` : `Đã thêm "${s.name}" vào giỏ mang đi`);
};

onMounted(async () => {
  loading.value = true;
  error.value = "";
  try {
    const res = await setMenusApi.list({ status: "ACTIVE" });
    sets.value = res.items || [];
  } catch (err) {
    error.value = err.message || "Không tải được danh sách mâm cơm.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.sm-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 18px;
}
.sm-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sm-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}
.sm-reg {
  background: var(--do);
  color: var(--son);
  font-weight: 700;
  padding: 2px 10px;
  border-radius: 999px;
}
.sm-pax {
  color: var(--gom);
  font-weight: 600;
}
.sm-name {
  margin: 0;
  font-size: 20px;
}
.sm-desc {
  margin: 0;
  font-size: 14px;
  color: var(--muc-2);
}
.sm-items {
  list-style: none;
  padding: 10px 12px;
  margin: 0;
  background: var(--gao);
  border-radius: var(--r-s);
  display: grid;
  gap: 6px;
  font-size: 13px;
}
.sm-items li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sm-items i {
  color: var(--la);
  font-size: 11px;
}
.sm-foot {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sm-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.sm-cur {
  font-size: 20px;
  font-weight: 800;
  color: var(--son);
}
.sm-old {
  font-size: 13px;
  text-decoration: line-through;
  color: var(--gom);
}
.sm-acts {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
