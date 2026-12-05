<template>
  <div
    ref="rootRef"
    class="bsel"
    :class="[`bsel--${size}`, `bsel--${variant}`, { open: isOpen, disabled }]"
  >
    <button
      ref="triggerRef"
      type="button"
      class="bsel-btn"
      :aria-expanded="isOpen"
      :aria-label="ariaLabel"
      :disabled="disabled"
      aria-haspopup="listbox"
      @click="toggle"
      @keydown="onKeydown"
    >
      <span class="bsel-val">{{ selectedLabel }}</span>
      <i class="fa-solid fa-chevron-down bsel-ico" aria-hidden="true"></i>
    </button>

    <Transition name="bsel-pop">
      <ul
        v-if="isOpen"
        class="bsel-menu"
        role="listbox"
        :aria-label="ariaLabel"
        tabindex="-1"
      >
        <li
          v-for="(opt, idx) in normalizedOptions"
          :key="String(opt.value)"
          role="option"
          :aria-selected="opt.value === modelValue"
          :aria-disabled="opt.disabled || undefined"
          class="bsel-opt"
          :class="{
            on: opt.value === modelValue,
            hi: idx === highlightIdx,
            dis: opt.disabled,
          }"
          @click="select(opt)"
          @mouseenter="highlightIdx = idx"
        >
          <span>{{ opt.label }}</span>
          <i v-if="opt.value === modelValue" class="fa-solid fa-check bsel-chk" aria-hidden="true"></i>
        </li>
      </ul>
    </Transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps({
  modelValue: { type: [String, Number, Boolean], default: "" },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: "Chọn…" },
  ariaLabel: { type: String, default: "" },
  size: { type: String, default: "md" }, // 'sm' | 'md'
  variant: { type: String, default: "default" }, // 'default' | 'bare'
  disabled: { type: Boolean, default: false },
});

const emit = defineEmits(["update:modelValue", "change"]);

const rootRef = ref(null);
const triggerRef = ref(null);
const isOpen = ref(false);
const highlightIdx = ref(-1);

const normalizedOptions = computed(() =>
  (props.options || []).map((o) =>
    typeof o === "object" && o !== null
      ? { value: o.value, label: o.label ?? String(o.value), disabled: !!o.disabled }
      : { value: o, label: String(o), disabled: false },
  ),
);

const selectedLabel = computed(() => {
  const found = normalizedOptions.value.find((o) => o.value === props.modelValue);
  return found ? found.label : props.placeholder;
});

const open = () => {
  if (props.disabled) return;
  isOpen.value = true;
  const idx = normalizedOptions.value.findIndex((o) => o.value === props.modelValue);
  highlightIdx.value = idx >= 0 ? idx : 0;
};

const close = () => {
  isOpen.value = false;
};

const toggle = () => {
  if (isOpen.value) close();
  else open();
};

const select = (opt) => {
  if (opt.disabled) return;
  const changed = opt.value !== props.modelValue;
  emit("update:modelValue", opt.value);
  if (changed) emit("change", opt.value);
  close();
  triggerRef.value?.focus();
};

const moveHighlight = (step) => {
  const list = normalizedOptions.value;
  if (!list.length) return;
  let next = highlightIdx.value;
  for (let i = 0; i < list.length; i++) {
    next = (next + step + list.length) % list.length;
    if (!list[next].disabled) {
      highlightIdx.value = next;
      break;
    }
  }
};

const onKeydown = (e) => {
  if (props.disabled) return;
  if (e.key === "ArrowDown") {
    e.preventDefault();
    if (!isOpen.value) open();
    else moveHighlight(1);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    if (!isOpen.value) open();
    else moveHighlight(-1);
  } else if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    if (!isOpen.value) open();
    else if (highlightIdx.value >= 0 && normalizedOptions.value[highlightIdx.value]) {
      select(normalizedOptions.value[highlightIdx.value]);
    }
  } else if (e.key === "Escape" && isOpen.value) {
    e.preventDefault();
    close();
  }
};

const onDocClick = (e) => {
  if (isOpen.value && !rootRef.value?.contains(e.target)) close();
};

onMounted(() => document.addEventListener("click", onDocClick));
onBeforeUnmount(() => document.removeEventListener("click", onDocClick));
</script>

<style scoped>
.bsel {
  position: relative;
  display: inline-block;
  min-width: 140px;
}
.bsel-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border: 1.5px solid var(--line, #e4dac9);
  border-radius: var(--r-sm, 10px);
  background: #fff;
  color: var(--muc, #2b1d14);
  font-weight: 600;
  font-size: 14px;
  height: 40px;
  padding: 0 12px;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
}
.bsel--sm .bsel-btn {
  height: 34px;
  padding: 0 10px;
  font-size: 13.5px;
}
.bsel--bare {
  min-width: 0;
  width: 100%;
}
.bsel--bare .bsel-btn {
  border: 0;
  border-radius: 6px;
  background: transparent;
  height: auto;
  padding: 2px 0;
  font-weight: 700;
  font-size: 15.5px;
}
.bsel-btn:hover:not(:disabled) {
  border-color: var(--muc-2, #6f5a4b);
}
.bsel--bare .bsel-btn:hover:not(:disabled) {
  border-color: transparent;
  color: var(--son, #b3261e);
}
.bsel.open .bsel-btn,
.bsel-btn:focus-visible {
  outline: none;
  border-color: var(--son, #b3261e);
  box-shadow: 0 0 0 3px rgba(179, 38, 30, 0.12);
}
.bsel--bare.open .bsel-btn,
.bsel--bare .bsel-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--nghe, #e3a72f);
}
.bsel.disabled .bsel-btn {
  opacity: 0.6;
  cursor: not-allowed;
}
.bsel-val {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bsel-ico {
  font-size: 11px;
  color: var(--mut, #7a685b);
  flex-shrink: 0;
  transition: transform 0.18s ease;
}
.bsel.open .bsel-ico {
  transform: rotate(180deg);
  color: var(--son, #b3261e);
}
.bsel-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  min-width: 100%;
  width: max-content;
  max-width: 300px;
  max-height: 260px;
  overflow-y: auto;
  z-index: 1060;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: #fff;
  border: 1.5px solid var(--line, #e4dac9);
  border-radius: var(--r-sm, 12px);
  box-shadow: var(--shadow-2, 0 12px 32px rgba(43, 29, 20, 0.14));
}
.bsel-opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--muc, #2b1d14);
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease;
}
.bsel-opt:hover,
.bsel-opt.hi {
  background: var(--gao, #fbf6ec);
}
.bsel-opt.on {
  background: #fef2f2;
  color: var(--son, #b3261e);
  font-weight: 700;
}
.bsel-opt.dis {
  opacity: 0.45;
  cursor: not-allowed;
}
.bsel-chk {
  font-size: 12px;
  color: var(--son, #b3261e);
  flex-shrink: 0;
}
.bsel-pop-enter-active,
.bsel-pop-leave-active {
  transition: opacity 0.14s ease, transform 0.14s ease;
}
.bsel-pop-enter-from,
.bsel-pop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
