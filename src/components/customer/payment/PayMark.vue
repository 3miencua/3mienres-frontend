<template>
  <!-- Dấu nhận diện nhỏ cho từng cách trả. Vẽ bằng chữ và hình khối, không dùng logo thật của hãng. -->
  <span class="pm" :class="`pm-${kind.toLowerCase()}`" aria-hidden="true">
    <template v-if="kind === 'MASTERCARD'"> <i class="mc mc-a"></i><i class="mc mc-b"></i> </template>
    <template v-else-if="kind === 'QR'">
      <i class="fa-solid fa-qrcode"></i>
    </template>
    <template v-else-if="kind === 'ATM'">
      <span class="pm-atm">{{ bank || "ATM" }}</span>
    </template>
    <template v-else-if="kind === 'CARD'">
      <i class="fa-regular fa-credit-card"></i>
    </template>
    <template v-else-if="kind === 'CARDS'">
      <span class="pm-word">Visa</span>
    </template>
    <template v-else>
      <span class="pm-word">{{ words[kind] || kind }}</span>
    </template>
  </span>
</template>

<script setup>
defineProps({
  kind: { type: String, required: true }, // VISA | MASTERCARD | JCB | AMEX | ATM | CARD | CARDS | QR | MOMO
  bank: { type: String, default: "" },
});
const words = { VISA: "Visa", JCB: "JCB", AMEX: "Amex", MOMO: "MoMo" };
</script>

<style scoped>
.pm {
  width: 46px;
  height: 32px;
  border-radius: 6px;
  flex: none;
  display: inline-grid;
  place-items: center;
  position: relative;
  overflow: hidden;
  background: #fff;
  border: 1px solid var(--line);
  color: var(--muc);
  font-family: var(--f);
  font-weight: 800;
  font-size: 0.72rem;
}
.pm-word {
  letter-spacing: 0.01em;
}
.pm-visa {
  background: #1a1f71;
  border-color: #1a1f71;
  color: #fff;
  font-style: italic;
  font-size: 0.8rem;
}
.pm-cards {
  background: #1a1f71;
  border-color: #1a1f71;
  color: #fff;
  font-style: italic;
  font-size: 0.8rem;
}
.pm-jcb {
  background: #0b5f3a;
  border-color: #0b5f3a;
  color: #fff;
}
.pm-amex {
  background: #2e77bb;
  border-color: #2e77bb;
  color: #fff;
}
.pm-momo {
  background: #a50064;
  border-color: #a50064;
  color: #fff;
}
.pm-qr {
  background: var(--muc);
  border-color: var(--muc);
  color: var(--gao);
  font-size: 1rem;
}
.pm-atm {
  color: var(--la);
  font-size: 0.66rem;
}
.pm-card {
  color: var(--mut);
  font-size: 0.95rem;
}
.pm-mastercard {
  background: #fff;
}
.mc {
  position: absolute;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  top: 7px;
}
.mc-a {
  left: 9px;
  background: #eb001b;
}
.mc-b {
  left: 19px;
  background: #f79e1b;
  mix-blend-mode: multiply;
}
</style>
