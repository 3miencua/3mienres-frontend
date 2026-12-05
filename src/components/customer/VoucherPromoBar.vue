<template>
  <div v-if="vouchersList.length" class="vp-wrap">
    <div class="vp-strip">
      <div class="vp-strip-in">
        <span class="vp-pill">
          <i class="fa-solid fa-ticket"></i>
          {{ isEn ? "Hot Deal" : "Ưu đãi" }}
        </span>
        <span class="vp-text">
          <strong>{{ featured.code }}</strong> — {{ featured.title }}
        </span>
        <button type="button" class="vp-open" @click="openDrawer = true">
          {{ isEn ? `View all (${vouchersList.length})` : `Kho ưu đãi (${vouchersList.length} mã)` }}
          <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
    </div>

    <div v-if="openDrawer" class="vp-backdrop" @click.self="openDrawer = false">
      <aside class="vp-drawer" role="dialog" aria-label="Kho ưu đãi">
        <header class="vp-head">
          <div>
            <span class="kick">{{ isEn ? "3 Mien Cua Vouchers" : "Kho ưu đãi 3 Miền Cua" }}</span>
            <h3>{{ isEn ? "Pick a voucher" : "Chọn mã giảm giá" }}</h3>
          </div>
          <button type="button" class="vp-close" aria-label="Đóng" @click="openDrawer = false">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </header>

        <div class="vp-scopes">
          <button
            v-for="s in scopeTabs"
            :key="s.key"
            type="button"
            :class="['vp-scope-btn', { on: activeScope === s.key }]"
            @click="activeScope = s.key"
          >
            {{ s.label }}
          </button>
        </div>

        <div class="vp-list">
          <article v-for="v in filteredVouchers" :key="v._id || v.code" class="vp-ticket">
            <div class="vp-ticket-main">
              <div class="vp-ticket-top">
                <span class="vp-code">{{ v.code }}</span>
                <span class="vp-badge">{{ scopeLabel(v.scope) }}</span>
              </div>
              <p class="vp-title">{{ v.title }}</p>
              <p class="vp-meta">
                {{ formatDiscount(v) }}
                <template v-if="v.minOrderValue > 0">
                  · {{ isEn ? "Min" : "Đơn từ" }} {{ Number(v.minOrderValue).toLocaleString("vi-VN") }}đ
                </template>
              </p>
            </div>

            <div class="vp-ticket-side">
              <span v-if="copiedCode === v.code" class="vp-stamp">
                {{ isEn ? "COPIED" : "ĐÃ CHÉP" }}
              </span>
              <button type="button" class="btn pri sm" @click="copyVoucher(v.code)">
                {{ copiedCode === v.code ? (isEn ? "Copied!" : "Đã lưu") : (isEn ? "Copy" : "Chép mã") }}
              </button>
            </div>
          </article>
        </div>

        <footer class="vp-foot">
          <router-link to="/dat-ban" class="btn pri block" @click="openDrawer = false">
            <i class="fa-solid fa-calendar-check"></i>
            {{ isEn ? "Book a table now" : "Đặt bàn & dùng mã ngay" }}
          </router-link>
        </footer>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { vouchers as voucherApi } from "@/api";
import { toast } from "@/composables/useToast";
import { useLangStore } from "@/stores/langStore";

const langStore = useLangStore();
const isEn = computed(() => langStore.isEnglish);

const vouchersList = ref([]);
const openDrawer = ref(false);
const activeScope = ref("ALL");
const copiedCode = ref("");

const featured = computed(() => vouchersList.value[0] || {});

const scopeTabs = computed(() => [
  { key: "ALL", label: isEn.value ? "All" : "Tất cả" },
  { key: "DINE_IN", label: isEn.value ? "Dine-in" : "Tại quán" },
  { key: "TAKEAWAY", label: isEn.value ? "Takeaway" : "Mang đi" },
]);

const filteredVouchers = computed(() => {
  if (activeScope.value === "ALL") return vouchersList.value;
  return vouchersList.value.filter((v) => !v.scope || v.scope === "ALL" || v.scope === activeScope.value);
});

const scopeLabel = (scope) => {
  if (scope === "DINE_IN") return isEn.value ? "Dine-in" : "Tại quán";
  if (scope === "TAKEAWAY") return isEn.value ? "Takeaway" : "Mang đi";
  return isEn.value ? "All channels" : "Mọi kênh";
};

const formatDiscount = (v) => {
  if (v.type === "FREESHIP") return isEn.value ? "Free delivery" : "Miễn phí giao hàng";
  if (v.type === "FIXED") return `${isEn.value ? "Save" : "Giảm"} ${Number(v.value).toLocaleString("vi-VN")}đ`;
  return `${isEn.value ? "Save" : "Giảm"} ${v.value}%`;
};

const copyVoucher = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    // Bỏ qua nếu trình duyệt chặn clipboard API
  }
  copiedCode.value = code;
  toast.success(isEn.value ? `Copied code ${code}` : `Đã sao chép mã ${code}`);
  setTimeout(() => {
    if (copiedCode.value === code) copiedCode.value = "";
  }, 2200);
};

const onKeydown = (e) => {
  if (e.key === "Escape") openDrawer.value = false;
};

onMounted(async () => {
  window.addEventListener("keydown", onKeydown);
  try {
    const res = await voucherApi.listPublic();
    vouchersList.value = Array.isArray(res) ? res : [];
  } catch {
    vouchersList.value = [];
  }
});

onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
});
</script>

<style scoped>
.vp-strip {
  background: linear-gradient(90deg, #f3eadb 0%, #fbf6ec 55%, #f3eadb 100%);
  border-bottom: 1px solid #e3c898;
  padding: 8px 16px;
}
.vp-strip-in {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 13px;
}
.vp-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: var(--son);
  color: #fff;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}
.vp-text strong {
  color: var(--son);
}
.vp-open {
  border: 1px solid var(--nghe-d);
  background: #fff;
  color: var(--nghe-d);
  font-weight: 700;
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 999px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.vp-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1060;
  background: rgba(43, 29, 20, 0.45);
  display: flex;
  justify-content: flex-end;
}
.vp-drawer {
  width: min(420px, 100%);
  height: 100%;
  background: var(--gao);
  display: flex;
  flex-direction: column;
  padding: 20px;
  box-shadow: -8px 0 30px rgba(43, 29, 20, 0.18);
  animation: slideLeft 0.22s ease-out;
}
.vp-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 14px;
}
.vp-head h3 {
  margin: 2px 0 0;
}
.vp-close {
  border: 1px solid var(--line);
  background: #fff;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  cursor: pointer;
}
.vp-scopes {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}
.vp-scope-btn {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.vp-scope-btn.on {
  background: var(--muc);
  border-color: var(--muc);
  color: #fff;
}
.vp-list {
  flex: 1;
  overflow-y: auto;
  display: grid;
  gap: 12px;
  align-content: start;
}
.vp-ticket {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #fff;
  border: 1.5px dashed #d6b683;
  border-radius: var(--r-md);
  padding: 12px 14px;
}
.vp-ticket-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.vp-code {
  font-weight: 800;
  color: var(--son);
  letter-spacing: 0.4px;
}
.vp-badge {
  font-size: 11px;
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--do);
  color: var(--muc-2);
}
.vp-title {
  margin: 0 0 2px;
  font-weight: 600;
  font-size: 14px;
}
.vp-meta {
  margin: 0;
  font-size: 12px;
  color: var(--gom);
}
.vp-ticket-side {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}
.vp-stamp {
  font-size: 10px;
  font-weight: 800;
  color: var(--son);
  border: 1.5px solid var(--son);
  padding: 1px 6px;
  border-radius: 4px;
  transform: rotate(-6deg);
  animation: stampPop 0.2s ease-out;
}
.vp-foot {
  padding-top: 14px;
  border-top: 1px solid var(--line);
}
@keyframes slideLeft {
  from {
    transform: translateX(24px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
@keyframes stampPop {
  from {
    transform: scale(1.35) rotate(-10deg);
    opacity: 0;
  }
  to {
    transform: scale(1) rotate(-6deg);
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .vp-drawer,
  .vp-stamp {
    animation: none;
  }
}
</style>
