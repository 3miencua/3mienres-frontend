<template>
  <div>
    <header class="adm-h">
      <div>
        <h1>Hạn mức hạng thành viên</h1>
        <p>Điều chỉnh ngưỡng chi tiêu, mức giảm giá (%) và quyền lợi từng hạng hội viên.</p>
      </div>
      <div class="acts">
        <button type="button" class="btn pri sm" @click="showNewForm = !showNewForm">
          <i class="fa-solid fa-plus"></i> {{ showNewForm ? "Đóng form" : "Thêm hạng mới" }}
        </button>
      </div>
    </header>

    <form v-if="showNewForm" class="box mb-3" @submit.prevent="createRank">
      <h4 class="mb-3">Tạo hạng thành viên mới</h4>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label small fw-semibold">Tên hạng</label>
          <input v-model="newForm.name" class="form-control" placeholder="Vd: Bạch Kim" required />
        </div>
        <div class="col-md-4">
          <label class="form-label small fw-semibold">Chi tiêu tối thiểu (đ)</label>
          <input v-model.number="newForm.minSpent" type="number" min="0" class="form-control" required />
        </div>
        <div class="col-md-4">
          <label class="form-label small fw-semibold">Ưu đãi giảm (%)</label>
          <input v-model.number="newForm.discountPercent" type="number" min="0" max="50" class="form-control" required />
        </div>
        <div class="col-12">
          <label class="form-label small fw-semibold">Quyền lợi nổi bật</label>
          <input v-model="newForm.description" class="form-control" placeholder="Vd: Tặng món tráng miệng sinh nhật..." />
        </div>
      </div>
      <div class="mt-3 text-end">
        <button type="submit" class="btn pri sm" :disabled="savingId === 'new'">Lưu hạng mới</button>
      </div>
    </form>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-danger" role="status"></div>
    </div>

    <div v-else class="row g-3">
      <div v-for="r in ranks" :key="r.id || r._id" class="col-lg-4 col-md-6">
        <div class="box h-100" :style="{ borderTop: `4px solid ${r.color || '#b3261e'}` }">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h4 class="mb-0">{{ r.name }}</h4>
            <span class="badge bg-light text-dark border">{{ r.discountPercent || 0 }}%</span>
          </div>

          <div class="mb-2">
            <label class="form-label small fw-semibold">Tên hạng</label>
            <input v-model="r.name" type="text" class="form-control form-control-sm" />
          </div>
          <div class="row g-2 mb-2">
            <div class="col-7">
              <label class="form-label small fw-semibold">Chi tiêu từ (đ)</label>
              <input v-model.number="r.minSpent" type="number" min="0" class="form-control form-control-sm" />
            </div>
            <div class="col-5">
              <label class="form-label small fw-semibold">Giảm (%)</label>
              <input v-model.number="r.discountPercent" type="number" min="0" max="50" class="form-control form-control-sm" />
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label small fw-semibold">Quyền lợi</label>
            <textarea v-model="r.description" rows="2" class="form-control form-control-sm"></textarea>
          </div>

          <button
            type="button"
            class="btn pri sm w-100"
            :disabled="savingId === (r.id || r._id)"
            @click="saveRank(r)"
          >
            <i class="fa-solid fa-floppy-disk"></i> Lưu hạng này
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { errorMessage, ranks as ranksApi } from "@/api";
import { toast } from "../../composables/useToast";

const ranks = ref([]);
const loading = ref(false);
const savingId = ref("");
const showNewForm = ref(false);

const newForm = reactive({ name: "", minSpent: 0, discountPercent: 0, description: "", color: "#b3261e" });

const loadRanks = async () => {
  loading.value = true;
  try {
    const res = await ranksApi.list();
    ranks.value = Array.isArray(res) ? res : [];
  } catch {
    toast.error("Không tải được danh sách hạng thành viên");
  } finally {
    loading.value = false;
  }
};

const saveRank = async (r) => {
  const id = r.id || r._id;
  savingId.value = id;
  try {
    await ranksApi.update(id, {
      name: r.name,
      minSpent: r.minSpent,
      discountPercent: r.discountPercent,
      description: r.description,
    });
    toast.success(`Đã cập nhật hạng ${r.name}`);
  } catch (err) {
    toast.error(errorMessage(err) || "Cập nhật hạng thất bại");
  } finally {
    savingId.value = "";
  }
};

const createRank = async () => {
  savingId.value = "new";
  try {
    await ranksApi.create({ ...newForm });
    toast.success("Đã tạo hạng thành viên mới");
    showNewForm.value = false;
    newForm.name = "";
    newForm.minSpent = 0;
    newForm.discountPercent = 0;
    newForm.description = "";
    await loadRanks();
  } catch (err) {
    toast.error(errorMessage(err) || "Tạo hạng thất bại");
  } finally {
    savingId.value = "";
  }
};

onMounted(loadRanks);
</script>
