<template>
  <div class="step-panel">
    <h2 class="panel-title">{{ isEnglish ? "What is the occasion?" : "Bạn đặt bàn cho dịp gì?" }}</h2>

    <div class="type-grid" role="radiogroup" :aria-label="isEnglish ? 'Booking type' : 'Loại đặt bàn'">
      <button
        type="button"
        role="radio"
        :aria-checked="form.type === 'NORMAL'"
        :class="['type-opt', { on: form.type === 'NORMAL' }]"
        @click="selectBookingType('NORMAL')"
      >
        <span class="type-name">{{ isEnglish ? "A regular meal" : "Bữa ăn thường" }}</span>
        <span class="type-desc">{{
          isEnglish
            ? "Family, friends, lunch or dinner. Table held for 2 hours."
            : "Gia đình, bạn bè, bữa trưa hay tối. Giữ bàn 2 tiếng."
        }}</span>
      </button>
      <button
        type="button"
        role="radio"
        :aria-checked="form.type === 'EVENT'"
        :class="['type-opt', { on: form.type === 'EVENT' }]"
        @click="selectBookingType('EVENT')"
      >
        <span class="type-name">{{ isEnglish ? "A party or event" : "Tiệc, sự kiện" }}</span>
        <span class="type-desc">{{
          isEnglish
            ? "Birthdays, company dinners, year-end parties. 3 to 8 hours."
            : "Sinh nhật, thôi nôi, liên hoan công ty, tất niên. Từ 3 đến 8 tiếng."
        }}</span>
      </button>
    </div>

    <div v-if="form.type === 'EVENT'" class="duration">
      <p class="field-label" id="dur-label">{{ isEnglish ? "How long will the party run?" : "Tiệc kéo dài bao lâu?" }}</p>
      <div class="chip-row" role="radiogroup" aria-labelledby="dur-label">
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

    <h2 class="panel-title mt-4">{{ isEnglish ? "Who is booking?" : "Ai là người đặt?" }}</h2>
    <div class="row g-3 mb-4">
      <div class="col-md-6">
        <label class="field-label" for="rv-name">{{ isEnglish ? "Full name" : "Họ và tên" }}</label>
        <input id="rv-name" v-model="form.customerName" type="text" class="form-control" autocomplete="name" required />
      </div>
      <div class="col-md-6">
        <label class="field-label" for="rv-phone">{{ isEnglish ? "Phone number" : "Số điện thoại" }}</label>
        <input
          id="rv-phone"
          v-model="form.customerPhone"
          type="tel"
          class="form-control"
          autocomplete="tel"
          inputmode="tel"
          required
        />
      </div>
      <div class="col-md-6">
        <label class="field-label" for="rv-guests">{{ isEnglish ? "Number of guests" : "Số khách" }}</label>
        <div class="stepper">
          <button
            type="button"
            class="stepper-btn"
            :disabled="form.guestsCount <= 1"
            :aria-label="isEnglish ? 'One fewer guest' : 'Bớt một khách'"
            @click="form.guestsCount > 1 ? form.guestsCount-- : null"
          >
            <i class="fa-solid fa-minus"></i>
          </button>
          <input
            id="rv-guests"
            v-model.number="form.guestsCount"
            type="number"
            min="1"
            max="100"
            class="form-control stepper-input"
            required
          />
          <button
            type="button"
            class="stepper-btn"
            :aria-label="isEnglish ? 'One more guest' : 'Thêm một khách'"
            @click="form.guestsCount++"
          >
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
      </div>
      <div class="col-md-6">
        <label class="field-label" for="rv-email">
          {{ isEnglish ? "Email" : "Email" }} <span class="optional">{{ isEnglish ? "(optional)" : "(không bắt buộc)" }}</span>
        </label>
        <input
          id="rv-email"
          v-model="form.customerEmail"
          type="email"
          class="form-control"
          autocomplete="email"
          aria-describedby="rv-email-hint"
        />
        <small id="rv-email-hint" class="field-hint">{{
          isEnglish ? "We send your check-in code here." : "Quán gửi mã check-in vào email này."
        }}</small>
      </div>
    </div>

    <div v-if="error" class="alert alert-danger py-2 px-3 small mb-4" role="alert">{{ error }}</div>

    <div class="panel-actions">
      <span></span>
      <button type="button" @click="$emit('next')" class="btn btn-danger btn-lg px-4">
        {{ isEnglish ? "Choose time and table" : "Chọn giờ và bàn" }}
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
.type-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}
.type-opt {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  text-align: left;
  padding: 1rem 1.1rem;
  border: 1.5px solid var(--line);
  border-radius: var(--r-md);
  background: var(--vo-so);
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}
.type-opt:hover {
  border-color: var(--cham);
}
.type-opt.on {
  border-color: var(--cua);
  background: var(--cua-soft);
  box-shadow: inset 4px 0 0 var(--cua);
}
.type-name {
  font-weight: 700;
  color: var(--cham);
}
.type-desc {
  font-size: 0.875rem;
  color: var(--muted);
}
.duration {
  margin-top: 1rem;
}
.optional {
  font-weight: 400;
  color: var(--muted);
}
.stepper {
  display: flex;
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  overflow: hidden;
  background: var(--vo-so);
}
.stepper-btn {
  width: 48px;
  border: 0;
  background: var(--suong);
  color: var(--cham);
}
.stepper-btn:hover:not(:disabled) {
  background: #e2e7e3;
}
.stepper-btn:disabled {
  opacity: 0.4;
}
.stepper-input {
  border: 0;
  border-radius: 0;
  text-align: center;
  font-weight: 700;
  font-size: 1.125rem;
}
@media (max-width: 575.98px) {
  .type-grid {
    grid-template-columns: 1fr;
  }
}
</style>
