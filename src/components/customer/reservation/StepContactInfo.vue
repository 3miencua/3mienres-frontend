<template>
  <div>
    <div class="box">
      <h4><i class="fa-solid fa-champagne-glasses"></i> {{ isEnglish ? "Occasion" : "Dịp đặt bàn" }}</h4>
      <label class="opt">
        <input type="radio" name="bk-type" :checked="form.type === 'NORMAL'" @change="selectBookingType('NORMAL')" />
        <span class="grow">
          <b>{{ isEnglish ? "A regular meal" : "Bữa ăn thường" }}</b>
          <small>{{
            isEnglish
              ? "Family, friends, lunch or dinner. Table held for 2 hours."
              : "Gia đình, bạn bè, bữa trưa hay tối. Giữ bàn 2 tiếng."
          }}</small>
        </span>
      </label>
      <label class="opt">
        <input type="radio" name="bk-type" :checked="form.type === 'EVENT'" @change="selectBookingType('EVENT')" />
        <span class="grow">
          <b>{{ isEnglish ? "A party or event" : "Tiệc, sự kiện" }}</b>
          <small>{{
            isEnglish
              ? "Birthdays, company dinners, year-end parties. 3 to 8 hours."
              : "Sinh nhật, thôi nôi, liên hoan công ty, tất niên. Từ 3 đến 8 tiếng."
          }}</small>
        </span>
      </label>
      <div v-if="form.type === 'EVENT'" class="fld dur">
        <label id="dur-label">{{ isEnglish ? "How long will the party run?" : "Tiệc kéo dài bao lâu?" }}</label>
        <div class="chips" role="radiogroup" aria-labelledby="dur-label">
          <button
            v-for="d in durationOptions"
            :key="d.minutes"
            type="button"
            role="radio"
            :aria-checked="form.durationMinutes === d.minutes"
            :class="['chip', { on: form.durationMinutes === d.minutes }]"
            @click="form.durationMinutes = d.minutes"
          >
            {{ isEnglish ? d.en : d.label }}
          </button>
        </div>
      </div>
    </div>

    <div class="box">
      <h4><i class="fa-solid fa-users"></i> {{ isEnglish ? "Guests" : "Số khách" }}</h4>
      <div class="pax" role="group" :aria-label="isEnglish ? 'Number of guests' : 'Số khách'">
        <button
          type="button"
          :disabled="form.guestsCount <= MIN_GUESTS"
          :aria-label="isEnglish ? 'One fewer guest' : 'Bớt một khách'"
          @click="setGuests(form.guestsCount - 1)"
        >
          <i class="fa-solid fa-minus"></i>
        </button>
        <input
          type="number"
          inputmode="numeric"
          :min="MIN_GUESTS"
          :max="MAX_GUESTS"
          :value="form.guestsCount"
          :aria-label="isEnglish ? 'Number of guests' : 'Số khách'"
          @change="setGuests($event.target.valueAsNumber, $event.target)"
        />
        <button
          type="button"
          :disabled="form.guestsCount >= MAX_GUESTS"
          :aria-label="isEnglish ? 'One more guest' : 'Thêm một khách'"
          @click="setGuests(form.guestsCount + 1)"
        >
          <i class="fa-solid fa-plus"></i>
        </button>
      </div>
      <div v-if="form.guestsCount > 12" class="alert info big">
        <i class="fa-solid fa-circle-info"></i>
        <span>{{
          isEnglish
            ? "For large groups we join tables together before you arrive. Call 1900 1234 if you need a set menu."
            : "Nhóm đông quán sẽ ghép bàn trước khi bạn đến. Cần sắp mâm riêng, gọi 1900 1234."
        }}</span>
      </div>
    </div>

    <div class="box">
      <h4><i class="fa-regular fa-id-card"></i> {{ isEnglish ? "Contact details" : "Thông tin liên hệ" }}</h4>
      <div class="row2">
        <div class="fld">
          <label for="rv-name">{{ isEnglish ? "Full name" : "Họ và tên" }}</label>
          <input id="rv-name" v-model="form.customerName" type="text" autocomplete="name" required />
        </div>
        <div class="fld">
          <label for="rv-phone">{{ isEnglish ? "Phone number" : "Số điện thoại" }}</label>
          <input
            id="rv-phone"
            v-model="form.customerPhone"
            type="tel"
            autocomplete="tel"
            inputmode="tel"
            placeholder="09xx xxx xxx"
            required
          />
        </div>
      </div>
      <div class="fld">
        <label for="rv-email">
          Email <span class="muted">{{ isEnglish ? "(optional)" : "(không bắt buộc)" }}</span>
        </label>
        <input id="rv-email" v-model="form.customerEmail" type="email" autocomplete="email" aria-describedby="rv-email-hint" />
        <span id="rv-email-hint" class="hint">{{
          isEnglish ? "We send your check-in code here." : "Quán gửi mã check-in vào email này."
        }}</span>
      </div>
    </div>

    <div v-if="error" class="alert err" role="alert">
      <i class="fa-solid fa-circle-exclamation"></i><span>{{ error }}</span>
    </div>

    <div class="bk-act">
      <span></span>
      <button type="button" class="btn pri lg" @click="$emit('next')">
        {{ isEnglish ? "Choose time and table" : "Chọn giờ và bàn" }} <i class="fa-solid fa-arrow-right"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
// Form đặt bàn dùng chung giữa các bước: cha truyền bằng v-model:form
const form = defineModel("form", { type: Object, required: true });

defineProps({
  error: {
    type: String,
    default: "",
  },
  isEnglish: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["next"]);

// Đặt online nhận 1–30 khách; nhóm lớn hơn gọi hotline
const MIN_GUESTS = 1;
const MAX_GUESTS = 30;
const setGuests = (n, input) => {
  const v = Number.isFinite(n) ? Math.min(MAX_GUESTS, Math.max(MIN_GUESTS, Math.round(n))) : form.value.guestsCount;
  form.value.guestsCount = v;
  if (input) input.value = v; // gõ ngoài khoảng thì trả ô nhập về số hợp lệ
};

const durationOptions = [
  { label: "3 tiếng", en: "3 hours", minutes: 180 },
  { label: "4 tiếng", en: "4 hours", minutes: 240 },
  { label: "5 tiếng", en: "5 hours", minutes: 300 },
  { label: "Cả ngày (8 tiếng)", en: "All day (8 hours)", minutes: 480 },
];

const selectBookingType = (type) => {
  form.value.type = type;
  if (type === "EVENT" && (!form.value.durationMinutes || form.value.durationMinutes === 120)) {
    form.value.durationMinutes = 240; // Default 4 hours for events
  } else if (type === "NORMAL") {
    form.value.durationMinutes = 120; // Default 2 hours for normal dining
  }
};
</script>

<style scoped>
.dur {
  margin: 14px 0 0;
}
/* Thanh tăng giảm liền khối: [ − | số | + ] */
.pax {
  display: flex;
  max-width: 420px;
  height: 48px;
  border: 1.5px solid var(--line);
  border-radius: var(--r-sm);
  background: #fff;
  overflow: hidden;
}
.pax button {
  flex: 0 0 52px;
  display: grid;
  place-items: center;
  border: 0;
  background: var(--gao);
  color: var(--muc-2);
  transition: background 0.15s;
}
.pax button:first-child {
  border-right: 1.5px solid var(--line);
}
.pax button:last-child {
  border-left: 1.5px solid var(--line);
}
.pax button:hover:not(:disabled) {
  background: var(--do);
  color: var(--muc);
}
.pax button:disabled {
  color: var(--line);
  cursor: not-allowed;
}
.pax button:focus-visible {
  outline: 2px solid var(--son);
  outline-offset: -2px;
}
.pax input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: none;
  text-align: center;
  font-size: 17px;
  font-weight: 700;
  color: var(--muc);
  -moz-appearance: textfield;
  appearance: textfield;
}
.pax input::-webkit-outer-spin-button,
.pax input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.pax input:focus-visible {
  outline: 2px solid var(--son);
  outline-offset: -2px;
}
.big {
  margin: 14px 0 0;
}
</style>
