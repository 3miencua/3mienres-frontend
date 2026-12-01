<template>
  <div
    class="modal d-block pos-backdrop"
    tabindex="-1"
    role="dialog"
    aria-modal="true"
    aria-labelledby="qr-title"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-dialog-centered" style="max-width: 420px">
      <div class="modal-content pos-modal">
        <header class="pos-modal-head">
          <div>
            <h2 id="qr-title" class="sign pos-modal-title">Mã gọi món tại bàn</h2>
            <p class="pos-modal-sub">Khách quét bằng điện thoại để tự gọi món, không cần đăng nhập.</p>
          </div>
          <button type="button" class="btn-close" aria-label="Đóng" @click="$emit('close')"></button>
        </header>

        <div class="pos-modal-body text-center">
          <div class="qr-frame">
            <img v-if="qrUrl" :src="qrUrl" alt="Mã QR gọi món cho bàn này" />
            <div v-else class="qr-wait">
              <span class="spinner-border text-secondary" aria-hidden="true"></span>
              <span class="visually-hidden">Đang tạo mã</span>
            </div>
          </div>

          <div v-if="targetUrl" class="qr-link">
            <span class="qr-url">{{ targetUrl }}</span>
            <button type="button" class="btn btn-sm btn-outline-dark" @click="copyLink">
              <i :class="copied ? 'fa-solid fa-check' : 'fa-regular fa-copy'" class="me-1" aria-hidden="true"></i>
              {{ copied ? "Đã chép" : "Chép link" }}
            </button>
          </div>
        </div>

        <footer class="pos-modal-foot single">
          <button type="button" class="btn btn-outline-dark" @click="$emit('close')">Đóng</button>
        </footer>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

const props = defineProps({
  qrUrl: {
    type: String,
    default: "",
  },
  targetUrl: {
    type: String,
    default: "",
  },
});

defineEmits(["close"]);

const copied = ref(false);

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(props.targetUrl);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
  } catch {
    copied.value = false;
  }
};
</script>

<style scoped>
.qr-frame {
  display: grid;
  place-items: center;
  width: min(100%, 260px);
  aspect-ratio: 1;
  margin: 0 auto 1rem;
  padding: 0.75rem;
  background: #fff;
  border: 2px solid var(--cham);
  border-radius: var(--r-md);
}
.qr-frame img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.qr-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.5rem 0.5rem 0.75rem;
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  text-align: left;
}
.qr-url {
  flex: 1;
  min-width: 0;
  font-size: 0.8125rem;
  color: var(--muted);
  overflow-wrap: anywhere;
}
.qr-link .btn {
  white-space: nowrap;
}
</style>
