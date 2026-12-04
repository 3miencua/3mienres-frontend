<template>
  <div class="auth qn">
    <div class="side">
      <router-link to="/" class="logo">
        <img src="/logo-3mien-cua.svg" alt="" />
        <span>3 Miền Cua</span>
      </router-link>
      <div style="position: relative; z-index: 1">
        <span class="kick">{{ kick }}</span>
        <h2>{{ title }}</h2>
        <p style="opacity: 0.85; margin-top: 12px; max-width: 380px">{{ desc }}</p>
      </div>
      <img class="deco" :src="asset('brand/trong-dong/trong-dong-nghe.svg')" alt="" />
      <p class="small" style="opacity: 0.7; position: relative; margin: 0">© 2026 3 Miền Cua · 68 Lê Lợi, Q.1</p>
    </div>
    <div class="main">
      <div class="frm"><slot /></div>
    </div>
  </div>
</template>

<script setup>
import { asset } from "@/utils/imageHelper";

defineProps({
  kick: { type: String, default: "" },
  title: { type: String, default: "" },
  desc: { type: String, default: "" },
});
</script>
