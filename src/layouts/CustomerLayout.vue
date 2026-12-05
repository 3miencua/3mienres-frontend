<template>
  <div class="d-flex flex-column min-vh-100 position-relative">
    <Navbar />
    <VoucherPromoBar />
    <main class="flex-grow-1">
      <router-view></router-view>
    </main>
    <Footer />
  </div>
</template>

<script setup>
import Navbar from "../components/Navbar.vue";
import Footer from "../components/Footer.vue";
import VoucherPromoBar from "../components/customer/VoucherPromoBar.vue";
</script>
