<template>
  <div class="ciq">
    <span class="tag"><i class="fa-solid fa-qrcode"></i> {{ isEnglish ? "Check-in pass" : "Mã QR check-in" }}</span>
    <b class="cd">{{ reservationCode }}</b>
    <p v-if="showDescription" class="small muted">
      {{
        isEnglish
          ? "Show this code at the door and you are seated in seconds."
          : "Đưa mã này cho nhân viên đón để nhận bàn trong vài giây."
      }}
    </p>

    <div class="qr" :style="{ width: qrSize + 20 + 'px', height: qrSize + 20 + 'px' }">
      <img v-if="qrUrl" :src="qrUrl" :alt="(isEnglish ? 'QR code for ' : 'Mã QR của đơn ') + reservationCode" />
      <span v-else class="spinner-border spinner-border-sm" aria-hidden="true"></span>
    </div>

    <div class="acts">
      <button type="button" class="btn pri sm" :disabled="downloading" @click="handleDownloadCard">
        <span v-if="downloading" class="spinner-border spinner-border-sm"></span>
        <i v-else class="fa-solid fa-download"></i>
        {{ isEnglish ? "Save pass" : "Tải thẻ check-in" }}
      </button>
      <button type="button" class="btn ghost sm" @click="handleDownloadSimpleQR">
        <i class="fa-solid fa-image"></i> {{ isEnglish ? "QR only" : "Chỉ ảnh QR" }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { downloadCheckInCard, downloadSimpleQR, generateQRCodeDataUrl } from "../../../utils/qrHelper";
import { toast } from "../../../composables/useToast";

const props = defineProps({
  reservation: {
    type: Object,
    required: true,
  },
  isEnglish: {
    type: Boolean,
    default: false,
  },
  qrSize: {
    type: Number,
    default: 150,
  },
  showDescription: {
    type: Boolean,
    default: true,
  },
});

const reservationCode = ref("");
const qrUrl = ref("");
const downloading = ref(false);

// Tạo QR ngay trên máy khách: mã đặt bàn không đi qua dịch vụ bên ngoài
watch(
  () => props.reservation?.reservationCode,
  async (code) => {
    reservationCode.value = code || "";
    qrUrl.value = code ? await generateQRCodeDataUrl(code, { width: props.qrSize * 2, darkColor: "#2b1d14" }) : "";
  },
  { immediate: true },
);

const handleDownloadCard = async () => {
  if (!props.reservation) return;
  downloading.value = true;
  try {
    const ok = await downloadCheckInCard(props.reservation);
    if (ok) {
      toast.success(props.isEnglish ? "Check-in pass saved" : "Đã tải thẻ check-in");
    } else {
      toast.error(props.isEnglish ? "Could not create the image." : "Không tạo được ảnh thẻ check-in.");
    }
  } catch (err) {
    toast.error(err.message || (props.isEnglish ? "Download failed" : "Lỗi tải ảnh"));
  } finally {
    downloading.value = false;
  }
};

const handleDownloadSimpleQR = async () => {
  if (!reservationCode.value) return;
  const ok = await downloadSimpleQR(reservationCode.value);
  if (ok) toast.success(props.isEnglish ? "QR image saved" : "Đã tải ảnh mã QR");
};
</script>

<style scoped>
.ciq {
  text-align: center;
  padding: 18px 16px;
  border: 1.5px dashed var(--line);
  border-radius: var(--r-md);
  background: #fff;
}
.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--son-l);
  color: var(--son);
  font-size: 12px;
  font-weight: 700;
}
.cd {
  display: block;
  font-family: var(--fd);
  font-size: 22px;
  letter-spacing: 0.06em;
  margin: 8px 0 2px;
}
.small {
  margin: 0 0 4px;
}
.qr {
  display: grid;
  place-items: center;
  margin: 12px auto 14px;
  padding: 10px;
  border-radius: var(--r-sm);
  background: var(--gao);
}
.qr img {
  width: 100%;
  height: 100%;
  border-radius: 6px;
  background: #fff;
}
.acts {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
